-- Owner confirmed on 5 December 2026: the shop is open 24 hours, every day.
-- The existing period model uses midnight-to-midnight with next-day closing.
-- Google schema converts that representation to 00:00–23:59 in application code.
update public.business_hours
set opens_at = '00:00'::time,
    closes_at = '00:00'::time,
    periods = '[{"opens_at":"00:00","closes_at":"00:00","closes_next_day":true}]'::jsonb,
    is_closed = false,
    updated_at = now()
where weekday between 0 and 6;

-- A destination-only link lets customers choose their own starting location.
update public.business_settings
set map_url = 'https://www.google.com/maps/dir/?api=1&destination=24.8384912%2C67.0733328&destination_place_id=ChIJwZuhuDI9sz4RbB_ZNpaIcgM',
    updated_at = now()
where id = true;
