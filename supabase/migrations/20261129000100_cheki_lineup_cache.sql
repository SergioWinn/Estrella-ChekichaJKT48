create extension if not exists http with schema extensions;
create extension if not exists pg_cron with schema pg_catalog;

create table public.cheki_lineup_cache (
  singleton boolean primary key default true check (singleton),
  shows jsonb not null default '[]'::jsonb,
  synced_at timestamptz
);

alter table public.cheki_lineup_cache enable row level security;
revoke all on public.cheki_lineup_cache from public, anon, authenticated;
grant select on public.cheki_lineup_cache to service_role;
insert into public.cheki_lineup_cache (singleton) values (true);

create function public.filter_cheki_lineup_cache(entries jsonb)
returns jsonb
language sql stable
set search_path = ''
as $$
  with shows as (
    select *, count(*) over (partition by show_date, lower(btrim(title))) as same_day_count
    from jsonb_to_recordset(entries) as show(id text, show_date date, show_time text, title text, lineup jsonb)
  ),
  eligible as (
    select shows.id, shows.show_date, shows.show_time, shows.title, shows.lineup,
      case when count(distinct teams.name) = 1 then min(teams.name) end as team
    from shows
    join public.chekicha as cheki on
      cheki.start_time >= (shows.show_date::timestamp at time zone 'Asia/Jakarta')
      and cheki.start_time < ((shows.show_date + 1)::timestamp at time zone 'Asia/Jakarta')
      and coalesce(nullif(cheki.event_type::text, ''), 'Roulette') = 'Roulette'
      and lower(btrim(shows.title)) in (lower(btrim(cheki.event_name)), lower(btrim(cheki.event_series)))
    cross join lateral (
      select case when upper(cheki.event_team::text) in ('LOVE', 'DREAM', 'PASSION', 'TRAINEE')
        then upper(cheki.event_team::text) end as name
    ) as teams
    where shows.same_day_count = 1
    group by shows.id, shows.show_date, shows.show_time, shows.title, shows.lineup
    having bool_or(
      coalesce(cheki.end_time, cheki.start_time + interval '15 minutes') > statement_timestamp()
      and (
        nullif(btrim(cheki.member_id_a::text), '') is null
        or (cheki.slot_mode = 2 and nullif(btrim(cheki.member_id_b::text), '') is null)
      )
    )
  )
  select coalesce(jsonb_agg(to_jsonb(eligible) order by show_date, show_time, id), '[]'::jsonb)
  from eligible
$$;

create function public.read_cheki_lineup_cache()
returns jsonb
language sql stable
set search_path = ''
as $$
  select public.filter_cheki_lineup_cache(shows)
  from public.cheki_lineup_cache
  where singleton and synced_at is not null
$$;

create function public.sync_cheki_lineup_cache()
returns void
language plpgsql
set search_path = ''
as $$
declare
  upstream_status integer;
  body text;
  feed jsonb;
  incoming jsonb;
begin
  perform 1 from public.cheki_lineup_cache where singleton for update;

  begin
    select status, content into upstream_status, body
    from extensions.http_get('https://arsip.jeketoy.lol/data/mendatang.json');
    if upstream_status is distinct from 200 then
      raise exception 'Arsip Jeketoy returned HTTP %', upstream_status;
    end if;

    feed := body::jsonb -> 'list';
    if jsonb_typeof(feed) is distinct from 'array' then
      raise exception 'Invalid Arsip Jeketoy schedule';
    end if;
    if exists (
      select 1 from jsonb_array_elements(feed) as item(show)
      where jsonb_typeof(show -> 'k') is distinct from 'string'
        or btrim(show ->> 'k') = ''
        or jsonb_typeof(show -> 't') is distinct from 'string'
        or btrim(show ->> 't') = ''
        or coalesce(show ->> 'd', '') !~ '^\d{4}-\d{2}-\d{2}$'
        or jsonb_typeof(show -> 'm') is distinct from 'array'
        or exists (
          select 1 from jsonb_array_elements(
            case when jsonb_typeof(show -> 'm') = 'array' then show -> 'm' else '[]'::jsonb end
          ) as lineup(name)
          where jsonb_typeof(name) <> 'string' or btrim(name #>> '{}') = ''
        )
    ) then
      raise exception 'Invalid show in Arsip Jeketoy schedule';
    end if;

    select coalesce(jsonb_agg(jsonb_build_object(
      'id', show ->> 'k',
      'show_date', (show ->> 'd')::date,
      'show_time', case when show ->> 's' ~ '^([01]\d|2[0-3]):[0-5]\d$' then show ->> 's' end,
      'title', btrim(show ->> 't'),
      'lineup', (
        select coalesce(jsonb_agg(name order by first_position), '[]'::jsonb)
        from (
          select btrim(name) as name, min(position) as first_position
          from jsonb_array_elements_text(show -> 'm') with ordinality as member(name, position)
          group by btrim(name)
        ) as members
      )
    )), '[]'::jsonb) into incoming
    from (
      select distinct on (show ->> 'k') show
      from jsonb_array_elements(feed) with ordinality as item(show, position)
      order by show ->> 'k', position desc
    ) as latest;
  exception when others then
    raise warning 'Cheki lineup sync skipped: %', sqlerrm;
  end;

  update public.cheki_lineup_cache
  set shows = public.filter_cheki_lineup_cache(coalesce(incoming, shows)),
      synced_at = case when incoming is not null then statement_timestamp() else synced_at end
  where singleton;
end
$$;

revoke execute on function public.filter_cheki_lineup_cache(jsonb) from public, anon, authenticated;
revoke execute on function public.read_cheki_lineup_cache() from public, anon, authenticated;
revoke execute on function public.sync_cheki_lineup_cache() from public, anon, authenticated, service_role;
grant execute on function public.filter_cheki_lineup_cache(jsonb), public.read_cheki_lineup_cache() to service_role;

select cron.schedule('sync-cheki-lineup-cache', '*/2 * * * *', 'select public.sync_cheki_lineup_cache()');
select public.sync_cheki_lineup_cache();
notify pgrst, 'reload schema';
