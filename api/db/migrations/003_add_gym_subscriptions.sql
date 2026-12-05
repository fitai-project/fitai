-- subscriptionsRoutes.js (POST /gyms/:gymId/subscribe, GET
-- /gyms/:gymId/subscription-status) already queries this table, but it was
-- never created — subscribing to a gym has been failing with a "relation
-- gym_subscriptions does not exist" error since that route was added.
--
-- UNIQUE (id_user, id_gym) is required by the ON CONFLICT clause in the
-- subscribe route (re-subscribing after cancelling just flips status back
-- to 'active' instead of erroring on a duplicate row).

CREATE TABLE public.gym_subscriptions (
    id_subscription integer NOT NULL,
    id_user integer NOT NULL,
    id_gym integer NOT NULL,
    duration character varying(20) NOT NULL,
    status character varying(20) NOT NULL DEFAULT 'active',
    created_at timestamp without time zone DEFAULT now()
);

CREATE SEQUENCE public.gym_subscriptions_id_subscription_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;

ALTER SEQUENCE public.gym_subscriptions_id_subscription_seq
    OWNED BY public.gym_subscriptions.id_subscription;

ALTER TABLE ONLY public.gym_subscriptions
    ALTER COLUMN id_subscription SET DEFAULT nextval('public.gym_subscriptions_id_subscription_seq'::regclass);

ALTER TABLE ONLY public.gym_subscriptions
    ADD CONSTRAINT gym_subscriptions_pkey PRIMARY KEY (id_subscription);

ALTER TABLE ONLY public.gym_subscriptions
    ADD CONSTRAINT gym_subscriptions_id_user_id_gym_key UNIQUE (id_user, id_gym);

ALTER TABLE ONLY public.gym_subscriptions
    ADD CONSTRAINT gym_subscriptions_id_user_fkey FOREIGN KEY (id_user) REFERENCES public.users(id_user) ON DELETE CASCADE;

ALTER TABLE ONLY public.gym_subscriptions
    ADD CONSTRAINT gym_subscriptions_id_gym_fkey FOREIGN KEY (id_gym) REFERENCES public.gyms(id_gym) ON DELETE CASCADE;
