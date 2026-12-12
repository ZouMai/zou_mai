-- Additive only. Existing site_events, tables_attempts and site_rewards remain unchanged.
create table public.site_quest_earned (
  account_id uuid not null references public.tables_accounts(id) on delete cascade,
  reward_id text not null check (reward_id ~ '^[a-z0-9:-]{1,100}$'),
  earned_at timestamptz not null default now(),
  primary key (account_id, reward_id)
);
create table public.site_quest_wardrobe (
  account_id uuid primary key references public.tables_accounts(id) on delete cascade,
  frame text not null default 'default' check (frame in ('default','cyan','violet','gold')),
  background text not null default 'default' check (background in ('default','atelier','nuit')),
  accent text not null default 'default' check (accent in ('default','etincelles','couronne'))
);
alter table public.site_quest_earned enable row level security;
alter table public.site_quest_wardrobe enable row level security;
revoke all on public.site_quest_earned, public.site_quest_wardrobe from public, anon, authenticated;
grant select,insert on public.site_quest_earned to service_role;
grant select,insert,update on public.site_quest_wardrobe to service_role;

create function public.site_quest_stats(pupil uuid) returns jsonb
language sql stable security invoker set search_path = '' as $$
  with results as (
    select activity, score, max_score, errors, perfect, occurred_at, id,
      bool_or(score * 5 < max_score * 4) over (
        partition by activity order by occurred_at, id rows between unbounded preceding and 1 preceding
      ) as tried_before
    from public.site_events
    where account_id = pupil and event_type = 'result' and activity is not null
      and score >= 0 and max_score > 0 and score <= max_score
  ), activity as (
    select activity, count(*) as attempts, sum(score) as scored, sum(max_score) as possible,
      count(*) filter (where perfect) as perfects, coalesce(sum(errors),0) as errors,
      count(*) filter (where score * 5 >= max_score * 4) as good,
      count(*) filter (where score * 10 >= max_score * 9) as great,
      count(*) filter (where score * 5 >= max_score * 4 and tried_before) as rebounded,
      round(100.0 * sum(score) / sum(max_score)) as "successRate"
    from results group by activity
  ), table_activity as (
    select a as "table", count(*) as attempts, count(*) filter (where correct) as correct,
      round(100.0 * count(*) filter (where correct) / count(*)) as "successRate"
    from public.tables_attempts where account_id = pupil group by a
  ), dates as (
    select (occurred_at at time zone 'Europe/Paris')::date as day from results
    where activity not like 'Musee oeuvre %' and activity not like 'Art Dojo expert %'
      and activity not like 'Art Dojo parfait %'

  )
  select jsonb_build_object(
    'byActivity', coalesce((select jsonb_agg(to_jsonb(a) order by a."successRate", a.attempts desc, a.activity) from activity a),'[]'::jsonb),
    'byTable', coalesce((select jsonb_agg(to_jsonb(table_activity) order by "table") from table_activity),'[]'::jsonb),
    'days', (select count(day) from dates)
  );
$$;
revoke all on function public.site_quest_stats(uuid) from public, anon, authenticated;
grant execute on function public.site_quest_stats(uuid) to service_role;
