-- unique_accepted_booking filtered on status = 'accepted', a value the app
-- never writes — bookings only ever use 'pending' / 'confirmed' / 'cancelled'
-- (see the CHECK-free varchar column and bookingRoutes.js). The index was a
-- leftover from an earlier status vocabulary and never matched a single
-- real row, so it provided no protection: two pending requests confirmed at
-- the same instant for the same coach/date/heure could both end up
-- 'confirmed', which the application code alone does not prevent (the
-- SELECT-then-UPDATE in PUT /bookings/:id/status is not atomic).
--
-- Re-pointing it at 'confirmed' makes it do what it was meant to do: the
-- database now rejects a second confirmed booking on the same créneau
-- (unique violation, code 23505), closing the race window regardless of
-- request timing. bookingRoutes.js catches that violation and returns 409.

DROP INDEX IF EXISTS public.unique_accepted_booking;

CREATE UNIQUE INDEX unique_confirmed_booking ON public.bookings USING btree (id_coach, booking_date, start_time) WHERE ((status)::text = 'confirmed'::text);
