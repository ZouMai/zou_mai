-- Read-only integration of genuine saved Arcade duels. No copy or insertion of any game result.
create or replace function public.site_quest_stats(pupil uuid) returns jsonb
language sql stable security invoker set search_path = '' as $$
  with duel as (
    select match_id, played_at,
      case when (result->>'correct') ~ '^[0-9]{1,3}$' then (result->>'correct')::integer end as good,
      case when (result->>'errors') ~ '^[0-9]{1,3}$' then (result->>'errors')::integer end as wrong,
      case result->>'mode' when 'flash' then 'Flash' when 'race' then 'Course'
        when 'survival' then 'Survie' when 'champion' then 'Champion' else 'Duel' end as mode_label
    from public.site_arcade_rounds
    where account_id = pupil and game = 'tables-battle-duo'
  ), actual as (
    select activity::text, score::integer, max_score::integer, errors::integer, perfect, occurred_at, id, ''::text as tie
    from public.site_events
    where account_id = pupil and event_type = 'result' and activity is not null
      and score >= 0 and max_score > 0 and score <= max_score
    union all
    select 'Tables Battle Duo ' || mode_label, good, good + wrong, wrong, wrong = 0, played_at, 0::bigint, match_id::text
    from duel where good + wrong between 1 and 500
  ), results as (
    select activity, score, max_score, errors, perfect, occurred_at,
      bool_or(score * 5 < max_score * 4) over (
        partition by activity order by occurred_at, id, tie rows between unbounded preceding and 1 preceding
      ) as tried_before
    from actual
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
