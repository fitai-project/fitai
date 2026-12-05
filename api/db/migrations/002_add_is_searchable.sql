-- Coaches only ever showed up in /search/coaches behind a blanket
-- completion_percentage >= 80 threshold, and gyms had NO completeness gate
-- at all in /search/gyms. Neither actually guaranteed the fields that make a
-- listing usable (price, availability, opening hours...) were present —
-- just that "enough" fields were filled in generically.
--
-- is_searchable replaces that: computed in updateCompletionPercentage()
-- alongside completion_percentage, true only when every REQUIRED field for
-- the role is filled and at most one OPTIONAL field is missing. Same rule
-- for coach and gym.

ALTER TABLE public.users
  ADD COLUMN is_searchable boolean NOT NULL DEFAULT false;
