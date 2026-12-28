-- Private itinerary sync; approved for hosted migration.

create table public.west27_trips (
  id uuid primary key default gen_random_uuid(),
  title text not null check (length(title) between 1 and 120),
  owner_id uuid not null references auth.users(id),
  body jsonb not null check (jsonb_typeof(body) = 'object' and octet_length(body::text) <= 2000000),
  revision bigint not null default 1,
  changed_at timestamptz not null default now(),
  changed_by uuid not null references auth.users(id)
);
create table public.west27_members (
  trip_id uuid references public.west27_trips(id) on delete cascade,
  user_id uuid references auth.users(id) on delete cascade,
  role text not null check(role in ('owner','editor','viewer')),
  primary key(trip_id,user_id)
);
create table public.west27_invites (
  trip_id uuid references public.west27_trips(id) on delete cascade,
  email text not null check(length(email) <= 254),
  role text not null check(role in ('editor','viewer')),
  expires_at timestamptz not null default now() + interval '7 days',
  primary key(trip_id,email)
);
create table public.west27_revisions (
  trip_id uuid references public.west27_trips(id) on delete cascade,
  revision bigint not null,
  body jsonb not null,
  changed_at timestamptz not null default now(),
  changed_by uuid not null references auth.users(id),
  primary key(trip_id,revision)
);

alter table public.west27_trips enable row level security;
alter table public.west27_members enable row level security;
alter table public.west27_invites enable row level security;
alter table public.west27_revisions enable row level security;
revoke all on public.west27_trips,public.west27_members,public.west27_invites,public.west27_revisions from public,anon,authenticated;
grant select on public.west27_trips,public.west27_members,public.west27_revisions to authenticated;

create policy west27_member_read on public.west27_members for select to authenticated using(user_id=(select auth.uid()));
create policy west27_trip_read on public.west27_trips for select to authenticated using(
  exists(select 1 from public.west27_members m where m.trip_id=west27_trips.id and m.user_id=(select auth.uid()))
);
create policy west27_history_read on public.west27_revisions for select to authenticated using(
  exists(select 1 from public.west27_members m where m.trip_id=west27_revisions.trip_id and m.user_id=(select auth.uid()))
);

create function public.west27_create_trip(p_title text,p_body jsonb) returns uuid
language plpgsql security definer set search_path='' as $$
declare u uuid := auth.uid(); t uuid;
begin
 if u is null then raise exception 'authentication required'; end if;
 insert into public.west27_trips(title,owner_id,body,changed_by) values(p_title,u,p_body,u) returning id into t;
 insert into public.west27_members(trip_id,user_id,role) values(t,u,'owner');
 insert into public.west27_revisions(trip_id,revision,body,changed_by) values(t,1,p_body,u);
 return t;
end $$;

create function public.west27_save_trip(p_id uuid,p_expected bigint,p_body jsonb) returns bigint
language plpgsql security definer set search_path='' as $$
declare u uuid := auth.uid(); v bigint; current_body jsonb;
begin
 if u is null or not exists(select 1 from public.west27_members m where m.trip_id=p_id and m.user_id=u and m.role in ('owner','editor')) then
  raise exception 'write denied' using errcode='42501';
 end if;
 select revision,body into v,current_body from public.west27_trips where id=p_id for update;
 if v is distinct from p_expected then return null; end if;
 if current_body=p_body then return v; end if;
 update public.west27_trips set body=p_body,revision=revision+1,changed_at=now(),changed_by=u where id=p_id returning revision into v;
 insert into public.west27_revisions(trip_id,revision,body,changed_by) values(p_id,v,p_body,u);
 delete from public.west27_revisions where trip_id=p_id and revision<=v-100;
 return v;
end $$;

create function public.west27_invite(p_id uuid,p_email text,p_role text) returns void
language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null or not exists(select 1 from public.west27_members where trip_id=p_id and user_id=auth.uid() and role='owner') then
  raise exception 'owner permission required' using errcode='42501';
 end if;
 if p_role not in ('editor','viewer') or length(trim(p_email))>254 or position('@' in p_email)<2 then raise exception 'invalid invitation'; end if;
 insert into public.west27_invites(trip_id,email,role) values(p_id,lower(trim(p_email)),p_role)
 on conflict(trip_id,email) do update set role=excluded.role,expires_at=now()+interval '7 days';
end $$;

create function public.west27_claim_invites() returns integer
language plpgsql security definer set search_path='' as $$
declare u uuid := auth.uid(); e text; n integer;
begin
 select lower(email) into e from auth.users where id=u and email_confirmed_at is not null;
 if u is null or e is null then return 0; end if;
 insert into public.west27_members(trip_id,user_id,role)
 select trip_id,u,role from public.west27_invites where email=e and expires_at>now()
 on conflict(trip_id,user_id) do nothing;
 get diagnostics n=row_count;
 delete from public.west27_invites where email=e and expires_at>now();
 return n;
end $$;

revoke all on function public.west27_create_trip(text,jsonb),public.west27_save_trip(uuid,bigint,jsonb),public.west27_invite(uuid,text,text),public.west27_claim_invites() from public,anon;
grant execute on function public.west27_create_trip(text,jsonb),public.west27_save_trip(uuid,bigint,jsonb),public.west27_invite(uuid,text,text),public.west27_claim_invites() to authenticated;
-- No public table reads or writes. Enable Realtime only for the trip table.
alter publication supabase_realtime add table public.west27_trips;