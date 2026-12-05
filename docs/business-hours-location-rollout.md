# 24-hour opening and shop location

The owner confirmed on 5 December 2026 that the shop opens 24 hours every day.
The website's previous limited schedule was incorrect. Google Business Profile
lists the storefront at 24.8384912, 67.0733328 with postcode 75300.

## Changes

- The admin has an explicit **Open 24 hours** option for each day. Closed-day
  selection takes precedence. Timed and split schedules remain available.
- Public status labels, daily/grouped hours and structured data share the same
  tested hours module. Missing CMS hours remain unknown.
- The existing period model stores a full day as midnight-to-midnight with
  next-day closing. Google structured data uses 00:00–23:59; 00:00–00:00 would
  incorrectly tell Google the shop is closed.
- Public schemas share the verified coordinates/postcode. The directions URL
  targets the Google place without setting a customer's origin.

## Database rollout

Apply `20261205120522_confirm_24_hour_shop_schedule.sql` to the website's
Supabase project, `ienwbrrzsutbispaiymi`, using a connection verified to own or
administer that project. It updates only the seven weekly opening-hour records
and the business settings directions URL. It changes no schema, grants or RLS.
The disposable admin CI stack applies and verifies this migration automatically.

Apply the migration immediately before releasing the application: code changes
alone do not replace the CMS schedule. The new contact/catalogue cache versions
force the application release to load the updated records. Capture the existing
hours and map URL before applying the migration. Keep that private data snapshot
outside Git.

After rollout, verify:

1. All seven records have one midnight-to-midnight, next-day period and are open.
2. Home, contact and about show 24-hour opening after cache revalidation.
3. Their LocalBusiness JSON-LD uses 00:00–23:59 for every day, the shared pin and
   postcode, and the destination-only directions URL.
4. Admin saves still update the public schedule and retain closed-day priority.

If rollback is necessary, restore the captured content values and invalidate
the site-data cache through an authorized admin save. Do not reset or reseed
the production database.
