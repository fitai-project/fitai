-- classesRoutes.js (gym class listing/booking, and /my-class-reservations
-- used by the "Mes séances" page) already queries gym_classes and
-- class_reservations, but — same gap as gym_subscriptions in migration 003 —
-- neither table was ever created. Booking a class, and even just loading
-- "Mes séances", has been failing with a "relation ... does not exist"
-- error since these routes were added.
--
-- UNIQUE (id_class, id_user) on class_reservations is required by the
-- ON CONFLICT-style duplicate handling in POST /classes/:classId/book (code
-- 23505 there means "already booked this class").

CREATE TABLE public.gym_classes (
    id_class integer NOT NULL,
    id_gym integer NOT NULL,
    id_coach integer,
    name character varying(100) NOT NULL,
    start_time timestamp without time zone NOT NULL,
    end_time timestamp without time zone NOT NULL,
    capacity_total integer NOT NULL,
    created_at timestamp without time zone DEFAULT now()
);

CREATE SEQUENCE public.gym_classes_id_class_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;

ALTER SEQUENCE public.gym_classes_id_class_seq
    OWNED BY public.gym_classes.id_class;

ALTER TABLE ONLY public.gym_classes
    ALTER COLUMN id_class SET DEFAULT nextval('public.gym_classes_id_class_seq'::regclass);

ALTER TABLE ONLY public.gym_classes
    ADD CONSTRAINT gym_classes_pkey PRIMARY KEY (id_class);

ALTER TABLE ONLY public.gym_classes
    ADD CONSTRAINT gym_classes_id_gym_fkey FOREIGN KEY (id_gym) REFERENCES public.gyms(id_gym) ON DELETE CASCADE;

ALTER TABLE ONLY public.gym_classes
    ADD CONSTRAINT gym_classes_id_coach_fkey FOREIGN KEY (id_coach) REFERENCES public.users(id_user) ON DELETE SET NULL;

CREATE TABLE public.class_reservations (
    id_reservation integer NOT NULL,
    id_class integer NOT NULL,
    id_user integer NOT NULL,
    status character varying(20) NOT NULL DEFAULT 'confirmed',
    created_at timestamp without time zone DEFAULT now()
);

CREATE SEQUENCE public.class_reservations_id_reservation_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;

ALTER SEQUENCE public.class_reservations_id_reservation_seq
    OWNED BY public.class_reservations.id_reservation;

ALTER TABLE ONLY public.class_reservations
    ALTER COLUMN id_reservation SET DEFAULT nextval('public.class_reservations_id_reservation_seq'::regclass);

ALTER TABLE ONLY public.class_reservations
    ADD CONSTRAINT class_reservations_pkey PRIMARY KEY (id_reservation);

ALTER TABLE ONLY public.class_reservations
    ADD CONSTRAINT class_reservations_id_class_id_user_key UNIQUE (id_class, id_user);

ALTER TABLE ONLY public.class_reservations
    ADD CONSTRAINT class_reservations_id_class_fkey FOREIGN KEY (id_class) REFERENCES public.gym_classes(id_class) ON DELETE CASCADE;

ALTER TABLE ONLY public.class_reservations
    ADD CONSTRAINT class_reservations_id_user_fkey FOREIGN KEY (id_user) REFERENCES public.users(id_user) ON DELETE CASCADE;
