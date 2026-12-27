-- Replace the previous 24-hour schedule only if the entire week still matches.
-- Leave already updated hours, closures and any admin customizations intact.
with previous_hours as (
  select id
  from public.business_hours
  where is_closed = false
    and opens_at = time '00:00'
    and closes_at = time '00:00'
    and periods = '[{"opens_at":"00:00","closes_at":"00:00","closes_next_day":true}]'::jsonb
  for update
)
update public.business_hours
set opens_at = time '10:00',
    closes_at = time '23:00',
    periods = '[{"opens_at":"10:00","closes_at":"23:00","closes_next_day":false}]'::jsonb
where id in (select id from previous_hours)
  and (select count(*) from previous_hours) = 7;
