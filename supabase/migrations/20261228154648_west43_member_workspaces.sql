-- V4.3: independently owned member workspaces; original private trip remains unchanged.
create table public.west43_members (
  user_id uuid primary key references auth.users(id) on delete cascade,
  joined_at timestamptz not null default now(),
  suspended boolean not null default false
);
create table public.west43_trips (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 120),
  body jsonb not null check (jsonb_typeof(body)='object' and octet_length(body::text)<=524288),
  revision bigint not null default 1,
  updated_at timestamptz not null default now()
);
create index west43_trips_owner on public.west43_trips(user_id);
alter table public.west43_members enable row level security;
alter table public.west43_trips enable row level security;
revoke all on public.west43_members,public.west43_trips from public,anon,authenticated;
create function west27_private.west43_admin(u uuid) returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from west27_private.seed s join auth.users a on a.id=u where s.owner_id=u and a.email_confirmed_at is not null and a.is_anonymous is not true)
$$;
create function west27_private.west43_verified(u uuid) returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from auth.users a where a.id=u and a.email_confirmed_at is not null and a.is_anonymous is not true)
$$;
create function west27_private.west43_allowed(u uuid) returns boolean language sql stable security definer set search_path='' as $$
 select west27_private.west43_verified(u) and (west27_private.west43_admin(u) or exists(select 1 from public.west43_members where user_id=u and not suspended))
$$;
revoke all on function west27_private.west43_admin(uuid),west27_private.west43_verified(uuid),west27_private.west43_allowed(uuid) from public,anon,authenticated;
create function public.west43_admit() returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); n integer; a boolean;
begin
 if not west27_private.west43_verified(u) then raise exception 'Verified email required' using errcode='42501';end if;
 perform pg_catalog.pg_advisory_xact_lock(43270201);
 a:=west27_private.west43_admin(u);
 select count(*) into n from public.west43_members where not suspended;
 if not a then
  if exists(select 1 from public.west43_members where user_id=u and suspended) then return jsonb_build_object('allowed',false,'reason','suspended','remaining',greatest(0,20-n));end if;
  if not exists(select 1 from public.west43_members where user_id=u) then
   if n>=20 then return jsonb_build_object('allowed',false,'reason','full','remaining',0); end if;
   insert into public.west43_members(user_id) values(u);n:=n+1;
  end if;
 end if;
 return jsonb_build_object('allowed',true,'admin',a,'remaining',greatest(0,20-n));
end $$;
create function public.west43_list() returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid();
begin
 if not west27_private.west43_allowed(u) then raise exception 'Membership required' using errcode='42501';end if;
 return coalesce((select jsonb_agg(jsonb_build_object('id',id,'title',title,'revision',revision,'updated_at',updated_at) order by updated_at desc) from public.west43_trips where user_id=u),'[]'::jsonb);
end $$;
create function public.west43_read(p_id uuid) returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); t jsonb;
begin
 if not west27_private.west43_allowed(u) then raise exception 'Membership required' using errcode='42501';end if;
 select to_jsonb(r)-'user_id' into t from public.west43_trips r where r.id=p_id and r.user_id=u;
 if t is null then raise exception 'Access denied' using errcode='42501';end if;return t;
end $$;
create function public.west43_write(p_id uuid,p_expected bigint,p_title text,p_body jsonb) returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); t public.west43_trips%rowtype; n integer;
begin
 if not west27_private.west43_allowed(u) then raise exception 'Membership required' using errcode='42501';end if;
 if p_title is null or length(trim(p_title)) not between 1 and 120 or p_body is null or jsonb_typeof(p_body)<>'object' or octet_length(p_body::text)>524288 or jsonb_typeof(p_body->'days') is distinct from 'array' then raise exception 'Invalid trip';end if;
 n:=jsonb_array_length(p_body->'days');if n not between 1 and 31 then raise exception 'Invalid trip length';end if;
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(u::text,43));
 if not west27_private.west43_allowed(u) then raise exception 'Membership required' using errcode='42501';end if;
 if p_id is null then
  if (select count(*) from public.west43_trips where user_id=u)>=5 then raise exception 'Maximum 5 trips';end if;
  insert into public.west43_trips(user_id,title,body) values(u,trim(p_title),p_body) returning * into t;
 else
  update public.west43_trips set title=trim(p_title),body=p_body,revision=revision+1,updated_at=now() where id=p_id and user_id=u and revision=p_expected returning * into t;
  if not found then raise exception 'Access denied or version conflict' using errcode='40001';end if;
 end if;
 return jsonb_build_object('id',t.id,'revision',t.revision,'title',t.title);
end $$;
create function public.west43_delete(p_id uuid,p_expected bigint) returns void language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid();
begin
 if not west27_private.west43_allowed(u) then raise exception 'Membership required' using errcode='42501';end if;
 delete from public.west43_trips where id=p_id and user_id=u and revision=p_expected;
 if not found then raise exception 'Access denied or version conflict' using errcode='40001';end if;
end $$;
create function public.west43_admin_list() returns jsonb language plpgsql security definer set search_path='' as $$
begin
 if not west27_private.west43_admin(auth.uid()) then raise exception 'Admin only' using errcode='42501';end if;
 return coalesce((select jsonb_agg(jsonb_build_object('id',m.user_id,'email',u.email,'joined_at',m.joined_at,'suspended',m.suspended) order by m.joined_at) from public.west43_members m join auth.users u on u.id=m.user_id),'[]'::jsonb);
end $$;
create function public.west43_admin_set(p_user uuid,p_suspended boolean) returns void language plpgsql security definer set search_path='' as $$
begin
 if not west27_private.west43_admin(auth.uid()) or p_suspended is null then raise exception 'Admin only' using errcode='42501';end if;
 perform pg_catalog.pg_advisory_xact_lock(43270201);
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(p_user::text,43));
 if not p_suspended and (select count(*) from public.west43_members where not suspended)>=20 then raise exception 'No available membership';end if;
 update public.west43_members set suspended=p_suspended where user_id=p_user;
end $$;
revoke all on function public.west43_admit(),public.west43_list(),public.west43_read(uuid),public.west43_write(uuid,bigint,text,jsonb),public.west43_delete(uuid,bigint),public.west43_admin_list(),public.west43_admin_set(uuid,boolean) from public,anon,authenticated;
grant execute on function public.west43_admit(),public.west43_list(),public.west43_read(uuid),public.west43_write(uuid,bigint,text,jsonb),public.west43_delete(uuid,bigint),public.west43_admin_list(),public.west43_admin_set(uuid,boolean) to authenticated;

-- Limit signup reservations to 20 general active or recent pending accounts. Expired
-- unverified registrations do not occupy a slot; later confirmation must still pass admission.
create function west27_private.west43_signup_limit() returns trigger language plpgsql security definer set search_path='' as $$
declare n integer;
begin
 if new.is_anonymous is true then raise exception 'Anonymous auth accounts are disabled';end if;
 perform pg_catalog.pg_advisory_xact_lock(43270201);
 if west27_private.west43_admin(new.id) then return new;end if;
 select count(*) into n from auth.users a
 left join public.west43_members m on m.user_id=a.id
 where a.id<>new.id and not exists(select 1 from west27_private.seed s where s.owner_id=a.id)
 and (m.suspended is false or (m.user_id is null and (a.email_confirmed_at is not null or a.created_at>now()-interval '24 hours')));
 if n>=20 then raise exception 'Membership capacity reached';end if;
 return new;
end $$;
revoke all on function west27_private.west43_signup_limit() from public,anon,authenticated;
create trigger west43_signup_limit after insert on auth.users for each row execute function west27_private.west43_signup_limit();
