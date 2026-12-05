-- Favorites currently only support gyms (id_gym NOT NULL, no id_coach column).
-- This migration lets a pratiquant favorite a coach too: a favorites row now
-- targets exactly one of id_gym / id_coach, enforced by a CHECK constraint.

ALTER TABLE public.favorites
  ALTER COLUMN id_gym DROP NOT NULL,
  ADD COLUMN id_coach integer;

ALTER TABLE public.favorites
  ADD CONSTRAINT favorites_id_coach_fkey
    FOREIGN KEY (id_coach) REFERENCES public.users(id_user) ON DELETE CASCADE;

-- Postgres treats NULLs as distinct in a UNIQUE constraint, so this only
-- blocks duplicate (id_user, id_coach) pairs and never interferes with the
-- existing favorites_id_user_id_gym_key constraint on gym rows.
ALTER TABLE public.favorites
  ADD CONSTRAINT favorites_id_user_id_coach_key UNIQUE (id_user, id_coach);

ALTER TABLE public.favorites
  ADD CONSTRAINT favorites_target_check CHECK (
    (id_gym IS NOT NULL AND id_coach IS NULL) OR
    (id_gym IS NULL AND id_coach IS NOT NULL)
  );