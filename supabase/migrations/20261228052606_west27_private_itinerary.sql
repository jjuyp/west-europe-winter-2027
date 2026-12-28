
-- Private data is provisioned separately by a project administrator; do not commit the seed or email.
create schema if not exists west27_private;
revoke all on schema west27_private from public,anon,authenticated;
create table west27_private.seed (
  singleton boolean primary key default true check(singleton),
  owner_email text not null check(owner_email=lower(owner_email)),
  owner_id uuid references auth.users(id),
  primary_trip uuid references public.west27_trips(id),
  guide jsonb not null check(jsonb_typeof(guide)='object'),
  initial_body jsonb not null check(jsonb_typeof(initial_body)='object')
);
alter table west27_private.seed enable row level security;
revoke all on west27_private.seed from public,anon,authenticated;

create or replace function public.west27_create_trip(p_title text,p_body jsonb) returns uuid
language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); t uuid;
begin
 if u is null or not exists (
   select 1 from west27_private.seed s join auth.users a on a.id=u
   where a.email_confirmed_at is not null and lower(a.email)=s.owner_email
     and (s.owner_id is null or s.owner_id=u)
 ) then raise exception 'owner permission required' using errcode='42501'; end if;
 insert into public.west27_trips(title,owner_id,body,changed_by) values(p_title,u,p_body,u) returning id into t;
 insert into public.west27_members(trip_id,user_id,role) values(t,u,'owner');
 insert into public.west27_revisions(trip_id,revision,body,changed_by) values(t,1,p_body,u);
 return t;
end $$;

create function public.west27_private_bootstrap() returns jsonb
language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); e text; s west27_private.seed%rowtype; t uuid; r text;
begin
 select lower(email) into e from auth.users where id=u and email_confirmed_at is not null;
 if u is null or e is null then raise exception 'verified email required' using errcode='42501'; end if;
 select * into s from west27_private.seed where singleton for update;
 if not found then raise exception 'private itinerary unavailable'; end if;
 if e=s.owner_email and (s.owner_id is null or s.owner_id=u) then
   if s.primary_trip is null then
     t:=public.west27_create_trip('冬行西歐｜原始行程',s.initial_body);
     update west27_private.seed set owner_id=u,primary_trip=t where singleton;
   else t:=s.primary_trip;
   end if;
 else
   perform public.west27_claim_invites();
   select m.trip_id into t from public.west27_members m join public.west27_trips p on p.id=m.trip_id
   where m.user_id=u and p.owner_id=s.owner_id order by (m.trip_id=s.primary_trip) desc,p.changed_at desc limit 1;
 end if;
 select role into r from public.west27_members where user_id=u and trip_id=t;
 if r is null then raise exception 'invitation required' using errcode='42501'; end if;
 return jsonb_build_object('guide',s.guide,'trip_id',t,'role',r);
end $$;

create function public.west27_list_access(p_id uuid) returns jsonb
language plpgsql security definer set search_path='' as $$
declare result jsonb;
begin
 if auth.uid() is null or not exists(select 1 from public.west27_members where trip_id=p_id and user_id=auth.uid() and role='owner') then raise exception 'owner permission required' using errcode='42501'; end if;
 select jsonb_build_object(
 'members',coalesce((select jsonb_agg(jsonb_build_object('email',a.email,'role',m.role,'user_id',m.user_id)) from public.west27_members m join auth.users a on a.id=m.user_id where m.trip_id=p_id),'[]'::jsonb),
 'invites',coalesce((select jsonb_agg(jsonb_build_object('email',i.email,'role',i.role,'expires_at',i.expires_at)) from public.west27_invites i where i.trip_id=p_id and i.expires_at>now()),'[]'::jsonb)) into result;
 return result;
end $$;

create function public.west27_change_access(p_id uuid,p_email text,p_role text) returns void
language plpgsql security definer set search_path='' as $$
declare e text:=lower(trim(p_email));
begin
 perform 1 from public.west27_trips where id=p_id for update;
 if auth.uid() is null or not exists(select 1 from public.west27_members where trip_id=p_id and user_id=auth.uid() and role='owner') then raise exception 'owner permission required' using errcode='42501'; end if;
 if p_role not in ('editor','viewer','remove') or e is null or length(e)>254 or position('@' in e)<2 then raise exception 'invalid access'; end if;
 if p_role='remove' then
   delete from public.west27_members m using auth.users a where m.user_id=a.id and m.trip_id=p_id and lower(a.email)=e and m.role<>'owner';
   delete from public.west27_invites where trip_id=p_id and email=e;
 else
   update public.west27_members m set role=p_role from auth.users a where m.user_id=a.id and m.trip_id=p_id and lower(a.email)=e and m.role<>'owner';
   if not found then perform public.west27_invite(p_id,e,p_role);
   else delete from public.west27_invites where trip_id=p_id and email=e;
   end if;
 end if;
end $$;

revoke all on function public.west27_private_bootstrap(),public.west27_list_access(uuid),public.west27_change_access(uuid,text,text) from public,anon;
grant execute on function public.west27_private_bootstrap(),public.west27_list_access(uuid),public.west27_change_access(uuid,text,text) to authenticated;

-- Serialize permission changes, invitation claims and saves by trip.
create or replace function public.west27_save_trip(p_id uuid,p_expected bigint,p_body jsonb) returns bigint
language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); v bigint; current_body jsonb;
begin
 select revision,body into v,current_body from public.west27_trips where id=p_id for update;
 if u is null or not exists(select 1 from public.west27_members m where m.trip_id=p_id and m.user_id=u and m.role in ('owner','editor')) then raise exception 'write denied' using errcode='42501'; end if;
 if v is distinct from p_expected then return null; end if;
 if current_body=p_body then return v; end if;
 update public.west27_trips set body=p_body,revision=revision+1,changed_at=now(),changed_by=u where id=p_id returning revision into v;
 insert into public.west27_revisions(trip_id,revision,body,changed_by) values(p_id,v,p_body,u);
 delete from public.west27_revisions where trip_id=p_id and revision<=v-100;
 return v;
end $$;
create or replace function public.west27_invite(p_id uuid,p_email text,p_role text) returns void
language plpgsql security definer set search_path='' as $$
begin
 perform 1 from public.west27_trips where id=p_id for update;
 if auth.uid() is null or not exists(select 1 from public.west27_members where trip_id=p_id and user_id=auth.uid() and role='owner') then raise exception 'owner permission required' using errcode='42501'; end if;
 if p_role not in ('editor','viewer') or length(trim(p_email))>254 or position('@' in p_email)<2 then raise exception 'invalid invitation'; end if;
 insert into public.west27_invites(trip_id,email,role) values(p_id,lower(trim(p_email)),p_role)
 on conflict(trip_id,email) do update set role=excluded.role,expires_at=now()+interval '7 days';
end $$;
create or replace function public.west27_claim_invites() returns integer
language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); e text; n integer:=0; added integer; tid uuid;
begin
 select lower(email) into e from auth.users where id=u and email_confirmed_at is not null;
 if u is null or e is null then return 0; end if;
 for tid in select trip_id from public.west27_invites where email=e and expires_at>now() order by trip_id loop
   perform 1 from public.west27_trips where id=tid for update;
   insert into public.west27_members(trip_id,user_id,role)
   select trip_id,u,role from public.west27_invites where trip_id=tid and email=e and expires_at>now()
   on conflict(trip_id,user_id) do nothing;
   get diagnostics added=row_count; n:=n+added;
   delete from public.west27_invites where trip_id=tid and email=e;
 end loop;
 return n;
end $$;
