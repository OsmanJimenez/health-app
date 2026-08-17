create function public.get_daily_nutrition_history(p_start_date date, p_end_date date)
returns table (
  consumed_on date, entry_count bigint,
  energy_total numeric, energy_informed_entry_count bigint,
  protein_total numeric, protein_informed_entry_count bigint,
  carbohydrates_total numeric, carbohydrates_informed_entry_count bigint,
  fat_total numeric, fat_informed_entry_count bigint,
  fiber_total numeric, fiber_informed_entry_count bigint,
  sugar_total numeric, sugar_informed_entry_count bigint,
  sodium_total numeric, sodium_informed_entry_count bigint
) language plpgsql security invoker stable set search_path = '' as $$
declare v_user uuid := (select auth.uid());
begin
  if v_user is null then raise exception 'authentication_required' using errcode = '42501'; end if;
  if p_start_date is null or p_end_date is null or p_start_date > p_end_date then
    raise exception 'invalid_nutrition_history_range' using errcode = '22023';
  end if;
  if p_end_date > (now() at time zone 'America/Bogota')::date then
    raise exception 'future_nutrition_history_date' using errcode = '22023';
  end if;
  if p_end_date - p_start_date > 365 then
    raise exception 'nutrition_history_range_too_large' using errcode = '22023';
  end if;
  return query
  with entry_metrics as (
    select e.id, e.consumed_on,
      max(n.total_amount) filter (where n.nutrient_code = 'energyKcal') energy,
      max(n.total_amount) filter (where n.nutrient_code = 'protein') protein,
      max(n.total_amount) filter (where n.nutrient_code = 'carbohydrates') carbohydrates,
      max(n.total_amount) filter (where n.nutrient_code = 'fat') fat,
      max(n.total_amount) filter (where n.nutrient_code = 'fiber') fiber,
      max(n.total_amount) filter (where n.nutrient_code = 'sugar') sugar,
      max(n.total_amount) filter (where n.nutrient_code = 'sodium') sodium
    from public.food_diary_entries e
    left join public.food_diary_entry_nutrients n on n.entry_id = e.id
    where e.user_id = v_user and e.consumed_on between p_start_date and p_end_date
    group by e.id, e.consumed_on
  )
  select m.consumed_on, count(*),
    sum(m.energy), count(m.energy), sum(m.protein), count(m.protein),
    sum(m.carbohydrates), count(m.carbohydrates), sum(m.fat), count(m.fat),
    sum(m.fiber), count(m.fiber), sum(m.sugar), count(m.sugar),
    sum(m.sodium), count(m.sodium)
  from entry_metrics m group by m.consumed_on order by m.consumed_on;
end $$;

comment on function public.get_daily_nutrition_history(date,date) is
  'Returns compact per-day snapshot aggregates and nutrient coverage counts for the authenticated user.';
revoke all on function public.get_daily_nutrition_history(date,date) from public, anon;
grant execute on function public.get_daily_nutrition_history(date,date) to authenticated;
