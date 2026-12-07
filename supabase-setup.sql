-- Hop Maths: groups with shared leaderboards.
-- Paste this whole file into Supabase > SQL Editor > New query, then press Run.
-- It is safe to run again: it only creates what is missing and replaces the functions.
--
-- How privacy works: the tables are locked (row level security on, no policies),
-- so nobody can list or read them directly with the public key. The page talks to
-- the database only through the functions below, and every function needs the
-- group's join code. Only people who know a code can see or add to that group.

create extension if not exists pgcrypto;

create table if not exists public.hm_groups (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null check (char_length(name) between 1 and 30),
  created_at timestamptz not null default now()
);

create table if not exists public.hm_members (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.hm_groups(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 20),
  color text not null default '#2952e3' check (color ~ '^#[0-9a-fA-F]{6}$'),
  level int not null default 0 check (level between 0 and 3),
  created_at timestamptz not null default now()
);
create unique index if not exists hm_members_name on public.hm_members (group_id, lower(name));

create table if not exists public.hm_rounds (
  id text primary key check (char_length(id) <= 40),
  group_id uuid not null references public.hm_groups(id) on delete cascade,
  member_id uuid not null references public.hm_members(id) on delete cascade,
  level int not null check (level between 0 and 3),
  topic text not null check (char_length(topic) <= 10),
  score int not null check (score between 0 and 100),
  max int not null check (max between 0 and 100),
  "right" int not null default 0 check ("right" between 0 and 50),
  wrong int not null default 0 check (wrong between 0 and 50),
  skip int not null default 0 check (skip between 0 and 50),
  secs int not null default 0 check (secs between 0 and 86400),
  at bigint not null,
  by_topic jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists hm_rounds_group on public.hm_rounds (group_id, at desc);

alter table public.hm_groups enable row level security;
alter table public.hm_members enable row level security;
alter table public.hm_rounds enable row level security;
revoke all on public.hm_groups, public.hm_members, public.hm_rounds from anon, authenticated;

-- Create a group and return its join code.
create or replace function public.hm_create_group(p_name text)
returns json language plpgsql security definer set search_path = public as $$
declare v_code text; v_id uuid; alphabet text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; i int;
begin
  if p_name is null or char_length(trim(p_name)) = 0 or char_length(trim(p_name)) > 30 then raise exception 'bad group name'; end if;
  loop
    v_code := '';
    for i in 1..6 loop v_code := v_code || substr(alphabet, 1 + floor(random() * length(alphabet))::int, 1); end loop;
    exit when not exists (select 1 from hm_groups where code = v_code);
  end loop;
  insert into hm_groups (code, name) values (v_code, trim(p_name)) returning id into v_id;
  return json_build_object('id', v_id, 'code', v_code, 'name', trim(p_name));
end $$;

-- Everything a page needs to show a group's leaderboard.
create or replace function public.hm_get_group(p_code text)
returns json language plpgsql security definer set search_path = public as $$
declare g hm_groups;
begin
  select * into g from hm_groups where code = upper(trim(p_code));
  if not found then return null; end if;
  return json_build_object(
    'id', g.id, 'code', g.code, 'name', g.name,
    'members', coalesce((select json_agg(json_build_object('id', m.id, 'name', m.name, 'color', m.color, 'level', m.level) order by m.created_at) from hm_members m where m.group_id = g.id), '[]'::json),
    'rounds', coalesce((select json_agg(json_build_object('id', r.id, 'pid', r.member_id, 'level', r.level, 'topic', r.topic, 'score', r.score, 'max', r.max, 'right', r."right", 'wrong', r.wrong, 'skip', r.skip, 'secs', r.secs, 'at', r.at, 'by', r.by_topic))
      from (select * from hm_rounds where group_id = g.id order by at desc limit 2000) r), '[]'::json));
end $$;

-- Join a group as a player. Joining again with the same name (any device) returns the same player.
create or replace function public.hm_join(p_code text, p_name text, p_color text, p_level int)
returns json language plpgsql security definer set search_path = public as $$
declare g hm_groups; m hm_members;
begin
  select * into g from hm_groups where code = upper(trim(p_code));
  if not found then raise exception 'no such group'; end if;
  if (select count(*) from hm_members where group_id = g.id) >= 50 then raise exception 'group is full'; end if;
  select * into m from hm_members where group_id = g.id and lower(name) = lower(trim(p_name));
  if not found then
    insert into hm_members (group_id, name, color, level) values (g.id, trim(p_name), coalesce(p_color, '#2952e3'), coalesce(p_level, 0)) returning * into m;
  end if;
  return json_build_object('id', m.id, 'name', m.name, 'color', m.color, 'level', m.level);
end $$;

-- Save one finished round for a player in the group.
create or replace function public.hm_add_round(p_code text, p_member uuid, p_round jsonb)
returns void language plpgsql security definer set search_path = public as $$
declare g hm_groups;
begin
  select * into g from hm_groups where code = upper(trim(p_code));
  if not found then raise exception 'no such group'; end if;
  if not exists (select 1 from hm_members where id = p_member and group_id = g.id) then raise exception 'not a member'; end if;
  insert into hm_rounds (id, group_id, member_id, level, topic, score, max, "right", wrong, skip, secs, at, by_topic)
  values (p_round->>'id', g.id, p_member, (p_round->>'level')::int, p_round->>'topic', (p_round->>'score')::int, (p_round->>'max')::int,
          coalesce((p_round->>'right')::int, 0), coalesce((p_round->>'wrong')::int, 0), coalesce((p_round->>'skip')::int, 0),
          coalesce((p_round->>'secs')::int, 0), (p_round->>'at')::bigint, coalesce(p_round->'by', '{}'::jsonb))
  on conflict (id) do nothing;
end $$;

-- Leave a group: removes that player and their scores from the group.
create or replace function public.hm_leave(p_code text, p_member uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  delete from hm_members m using hm_groups g where m.id = p_member and m.group_id = g.id and g.code = upper(trim(p_code));
end $$;

revoke all on function public.hm_create_group(text), public.hm_get_group(text), public.hm_join(text, text, text, int), public.hm_add_round(text, uuid, jsonb), public.hm_leave(text, uuid) from public;
grant execute on function public.hm_create_group(text), public.hm_get_group(text), public.hm_join(text, text, text, int), public.hm_add_round(text, uuid, jsonb), public.hm_leave(text, uuid) to anon, authenticated;
