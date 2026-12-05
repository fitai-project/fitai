--
-- PostgreSQL database dump
--


-- Dumped from database version 16.14 (Ubuntu 16.14-0ubuntu0.24.04.1)
-- Dumped by pg_dump version 16.14 (Ubuntu 16.14-0ubuntu0.24.04.1)

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: availabilities; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.availabilities (
    id_availabity integer NOT NULL,
    id_user integer NOT NULL,
    day_of_week character varying(20) NOT NULL,
    time_slot character varying(20) NOT NULL,
    start_time time without time zone,
    end_time time without time zone,
    created_at timestamp without time zone DEFAULT now()
);


--
-- Name: availabilities_id_availabity_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.availabilities_id_availabity_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: availabilities_id_availabity_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.availabilities_id_availabity_seq OWNED BY public.availabilities.id_availabity;


--
-- Name: bookings; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.bookings (
    id_booking integer NOT NULL,
    id_user integer NOT NULL,
    id_coach integer NOT NULL,
    booking_date date NOT NULL,
    start_time time without time zone,
    end_time time without time zone,
    status character varying(20) DEFAULT 'pending'::character varying,
    created_at timestamp without time zone DEFAULT now()
);


--
-- Name: bookings_id_booking_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.bookings_id_booking_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: bookings_id_booking_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.bookings_id_booking_seq OWNED BY public.bookings.id_booking;


--
-- Name: certifications; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.certifications (
    id_certification integer NOT NULL,
    id_user integer NOT NULL,
    file_name character varying(255) NOT NULL,
    file_path text NOT NULL,
    uploaded_at timestamp without time zone DEFAULT now()
);


--
-- Name: certifications_id_certification_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.certifications_id_certification_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: certifications_id_certification_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.certifications_id_certification_seq OWNED BY public.certifications.id_certification;


--
-- Name: class_reservations; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.class_reservations (
    id_reservation integer NOT NULL,
    id_class integer NOT NULL,
    id_user integer NOT NULL,
    status character varying(20) DEFAULT 'confirmed'::character varying NOT NULL,
    created_at timestamp without time zone DEFAULT now()
);


--
-- Name: class_reservations_id_reservation_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.class_reservations_id_reservation_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: class_reservations_id_reservation_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.class_reservations_id_reservation_seq OWNED BY public.class_reservations.id_reservation;


--
-- Name: coach_profiles; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.coach_profiles (
    id_coach integer NOT NULL,
    id_user integer NOT NULL,
    specialite text[],
    status character varying(20) DEFAULT 'pending'::character varying,
    price_per_session numeric,
    session_duration integer
);


--
-- Name: coach_profiles_id_coach_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.coach_profiles_id_coach_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: coach_profiles_id_coach_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.coach_profiles_id_coach_seq OWNED BY public.coach_profiles.id_coach;


--
-- Name: favorites; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.favorites (
    id_favorite integer NOT NULL,
    id_user integer NOT NULL,
    id_gym integer,
    created_at timestamp without time zone DEFAULT now(),
    id_coach integer,
    CONSTRAINT favorites_target_check CHECK ((((id_gym IS NOT NULL) AND (id_coach IS NULL)) OR ((id_gym IS NULL) AND (id_coach IS NOT NULL))))
);


--
-- Name: favorites_id_favorite_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.favorites_id_favorite_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: favorites_id_favorite_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.favorites_id_favorite_seq OWNED BY public.favorites.id_favorite;


--
-- Name: gym_classes; Type: TABLE; Schema: public; Owner: -
--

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


--
-- Name: gym_classes_id_class_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.gym_classes_id_class_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: gym_classes_id_class_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.gym_classes_id_class_seq OWNED BY public.gym_classes.id_class;


--
-- Name: gym_opening_hours; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.gym_opening_hours (
    id_hour integer NOT NULL,
    id_user integer NOT NULL,
    day_of_week smallint NOT NULL,
    start_time time without time zone NOT NULL,
    end_time time without time zone NOT NULL
);


--
-- Name: gym_opening_hours_id_hour_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.gym_opening_hours_id_hour_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: gym_opening_hours_id_hour_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.gym_opening_hours_id_hour_seq OWNED BY public.gym_opening_hours.id_hour;


--
-- Name: gym_photos; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.gym_photos (
    id_photo integer NOT NULL,
    id_gym integer,
    photo_url character varying(255),
    display_order integer DEFAULT 0,
    created_at timestamp without time zone DEFAULT now()
);


--
-- Name: gym_photos_id_photo_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.gym_photos_id_photo_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: gym_photos_id_photo_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.gym_photos_id_photo_seq OWNED BY public.gym_photos.id_photo;


--
-- Name: gym_pricing; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.gym_pricing (
    id_pricing integer NOT NULL,
    id_gym integer NOT NULL,
    duration character varying(20) NOT NULL,
    price numeric(10,2) NOT NULL
);


--
-- Name: gym_pricing_id_pricing_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.gym_pricing_id_pricing_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: gym_pricing_id_pricing_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.gym_pricing_id_pricing_seq OWNED BY public.gym_pricing.id_pricing;


--
-- Name: gym_subscriptions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.gym_subscriptions (
    id_subscription integer NOT NULL,
    id_user integer NOT NULL,
    id_gym integer NOT NULL,
    duration character varying(20) NOT NULL,
    status character varying(20) DEFAULT 'active'::character varying NOT NULL,
    created_at timestamp without time zone DEFAULT now()
);


--
-- Name: gym_subscriptions_id_subscription_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.gym_subscriptions_id_subscription_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: gym_subscriptions_id_subscription_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.gym_subscriptions_id_subscription_seq OWNED BY public.gym_subscriptions.id_subscription;


--
-- Name: gyms; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.gyms (
    id_gym integer NOT NULL,
    id_user integer NOT NULL,
    adresse character varying(255),
    annual_subscription_price numeric,
    video_url character varying(300),
    opening_hours jsonb,
    description text,
    price_per_year numeric(10,2),
    equipment text[] DEFAULT '{}'::text[]
);


--
-- Name: gyms_id_gym_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.gyms_id_gym_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: gyms_id_gym_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.gyms_id_gym_seq OWNED BY public.gyms.id_gym;


--
-- Name: reviews; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.reviews (
    id_review integer NOT NULL,
    id_provider integer NOT NULL,
    id_reviewer integer NOT NULL,
    rating smallint NOT NULL,
    comment text,
    created_at timestamp without time zone DEFAULT now(),
    CONSTRAINT reviews_rating_check CHECK (((rating >= 1) AND (rating <= 5)))
);


--
-- Name: reviews_id_review_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.reviews_id_review_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: reviews_id_review_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.reviews_id_review_seq OWNED BY public.reviews.id_review;


--
-- Name: users; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.users (
    id_user integer NOT NULL,
    full_name character varying(100) NOT NULL,
    email character varying(150) NOT NULL,
    password_hash character varying(255),
    telephone character varying(20),
    city character varying(100),
    role character varying(20),
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    bio text,
    avatar_url text,
    completion_percentage integer DEFAULT 0,
    is_searchable boolean DEFAULT false NOT NULL,
    CONSTRAINT users_role_check CHECK (((role)::text = ANY ((ARRAY['pratiquant'::character varying, 'salle'::character varying, 'coach'::character varying])::text[])))
);


--
-- Name: users_id_user_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.users_id_user_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: users_id_user_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.users_id_user_seq OWNED BY public.users.id_user;


--
-- Name: availabilities id_availabity; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.availabilities ALTER COLUMN id_availabity SET DEFAULT nextval('public.availabilities_id_availabity_seq'::regclass);


--
-- Name: bookings id_booking; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.bookings ALTER COLUMN id_booking SET DEFAULT nextval('public.bookings_id_booking_seq'::regclass);


--
-- Name: certifications id_certification; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.certifications ALTER COLUMN id_certification SET DEFAULT nextval('public.certifications_id_certification_seq'::regclass);


--
-- Name: class_reservations id_reservation; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.class_reservations ALTER COLUMN id_reservation SET DEFAULT nextval('public.class_reservations_id_reservation_seq'::regclass);


--
-- Name: coach_profiles id_coach; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.coach_profiles ALTER COLUMN id_coach SET DEFAULT nextval('public.coach_profiles_id_coach_seq'::regclass);


--
-- Name: favorites id_favorite; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.favorites ALTER COLUMN id_favorite SET DEFAULT nextval('public.favorites_id_favorite_seq'::regclass);


--
-- Name: gym_classes id_class; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.gym_classes ALTER COLUMN id_class SET DEFAULT nextval('public.gym_classes_id_class_seq'::regclass);


--
-- Name: gym_opening_hours id_hour; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.gym_opening_hours ALTER COLUMN id_hour SET DEFAULT nextval('public.gym_opening_hours_id_hour_seq'::regclass);


--
-- Name: gym_photos id_photo; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.gym_photos ALTER COLUMN id_photo SET DEFAULT nextval('public.gym_photos_id_photo_seq'::regclass);


--
-- Name: gym_pricing id_pricing; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.gym_pricing ALTER COLUMN id_pricing SET DEFAULT nextval('public.gym_pricing_id_pricing_seq'::regclass);


--
-- Name: gym_subscriptions id_subscription; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.gym_subscriptions ALTER COLUMN id_subscription SET DEFAULT nextval('public.gym_subscriptions_id_subscription_seq'::regclass);


--
-- Name: gyms id_gym; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.gyms ALTER COLUMN id_gym SET DEFAULT nextval('public.gyms_id_gym_seq'::regclass);


--
-- Name: reviews id_review; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.reviews ALTER COLUMN id_review SET DEFAULT nextval('public.reviews_id_review_seq'::regclass);


--
-- Name: users id_user; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users ALTER COLUMN id_user SET DEFAULT nextval('public.users_id_user_seq'::regclass);


--
-- Name: availabilities availabilities_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.availabilities
    ADD CONSTRAINT availabilities_pkey PRIMARY KEY (id_availabity);


--
-- Name: bookings bookings_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.bookings
    ADD CONSTRAINT bookings_pkey PRIMARY KEY (id_booking);


--
-- Name: certifications certifications_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.certifications
    ADD CONSTRAINT certifications_pkey PRIMARY KEY (id_certification);


--
-- Name: class_reservations class_reservations_id_class_id_user_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.class_reservations
    ADD CONSTRAINT class_reservations_id_class_id_user_key UNIQUE (id_class, id_user);


--
-- Name: class_reservations class_reservations_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.class_reservations
    ADD CONSTRAINT class_reservations_pkey PRIMARY KEY (id_reservation);


--
-- Name: coach_profiles coach_profiles_id_user_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.coach_profiles
    ADD CONSTRAINT coach_profiles_id_user_key UNIQUE (id_user);


--
-- Name: coach_profiles coach_profiles_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.coach_profiles
    ADD CONSTRAINT coach_profiles_pkey PRIMARY KEY (id_coach);


--
-- Name: favorites favorites_id_user_id_coach_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.favorites
    ADD CONSTRAINT favorites_id_user_id_coach_key UNIQUE (id_user, id_coach);


--
-- Name: favorites favorites_id_user_id_gym_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.favorites
    ADD CONSTRAINT favorites_id_user_id_gym_key UNIQUE (id_user, id_gym);


--
-- Name: favorites favorites_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.favorites
    ADD CONSTRAINT favorites_pkey PRIMARY KEY (id_favorite);


--
-- Name: gym_classes gym_classes_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.gym_classes
    ADD CONSTRAINT gym_classes_pkey PRIMARY KEY (id_class);


--
-- Name: gym_opening_hours gym_opening_hours_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.gym_opening_hours
    ADD CONSTRAINT gym_opening_hours_pkey PRIMARY KEY (id_hour);


--
-- Name: gym_photos gym_photos_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.gym_photos
    ADD CONSTRAINT gym_photos_pkey PRIMARY KEY (id_photo);


--
-- Name: gym_pricing gym_pricing_id_gym_duration_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.gym_pricing
    ADD CONSTRAINT gym_pricing_id_gym_duration_key UNIQUE (id_gym, duration);


--
-- Name: gym_pricing gym_pricing_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.gym_pricing
    ADD CONSTRAINT gym_pricing_pkey PRIMARY KEY (id_pricing);


--
-- Name: gym_subscriptions gym_subscriptions_id_user_id_gym_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.gym_subscriptions
    ADD CONSTRAINT gym_subscriptions_id_user_id_gym_key UNIQUE (id_user, id_gym);


--
-- Name: gym_subscriptions gym_subscriptions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.gym_subscriptions
    ADD CONSTRAINT gym_subscriptions_pkey PRIMARY KEY (id_subscription);


--
-- Name: gyms gyms_id_user_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.gyms
    ADD CONSTRAINT gyms_id_user_key UNIQUE (id_user);


--
-- Name: gyms gyms_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.gyms
    ADD CONSTRAINT gyms_pkey PRIMARY KEY (id_gym);


--
-- Name: reviews reviews_id_provider_id_reviewer_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.reviews
    ADD CONSTRAINT reviews_id_provider_id_reviewer_key UNIQUE (id_provider, id_reviewer);


--
-- Name: reviews reviews_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.reviews
    ADD CONSTRAINT reviews_pkey PRIMARY KEY (id_review);


--
-- Name: users users_email_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key UNIQUE (email);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id_user);


--
-- Name: unique_confirmed_booking; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX unique_confirmed_booking ON public.bookings USING btree (id_coach, booking_date, start_time) WHERE ((status)::text = 'confirmed'::text);


--
-- Name: availabilities availabilities_id_user_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.availabilities
    ADD CONSTRAINT availabilities_id_user_fkey FOREIGN KEY (id_user) REFERENCES public.users(id_user) ON DELETE CASCADE;


--
-- Name: bookings bookings_id_coach_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.bookings
    ADD CONSTRAINT bookings_id_coach_fkey FOREIGN KEY (id_coach) REFERENCES public.users(id_user) ON DELETE CASCADE;


--
-- Name: bookings bookings_id_user_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.bookings
    ADD CONSTRAINT bookings_id_user_fkey FOREIGN KEY (id_user) REFERENCES public.users(id_user) ON DELETE CASCADE;


--
-- Name: certifications certifications_id_user_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.certifications
    ADD CONSTRAINT certifications_id_user_fkey FOREIGN KEY (id_user) REFERENCES public.users(id_user) ON DELETE CASCADE;


--
-- Name: class_reservations class_reservations_id_class_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.class_reservations
    ADD CONSTRAINT class_reservations_id_class_fkey FOREIGN KEY (id_class) REFERENCES public.gym_classes(id_class) ON DELETE CASCADE;


--
-- Name: class_reservations class_reservations_id_user_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.class_reservations
    ADD CONSTRAINT class_reservations_id_user_fkey FOREIGN KEY (id_user) REFERENCES public.users(id_user) ON DELETE CASCADE;


--
-- Name: coach_profiles coach_profiles_id_user_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.coach_profiles
    ADD CONSTRAINT coach_profiles_id_user_fkey FOREIGN KEY (id_user) REFERENCES public.users(id_user);


--
-- Name: favorites favorites_id_coach_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.favorites
    ADD CONSTRAINT favorites_id_coach_fkey FOREIGN KEY (id_coach) REFERENCES public.users(id_user) ON DELETE CASCADE;


--
-- Name: favorites favorites_id_gym_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.favorites
    ADD CONSTRAINT favorites_id_gym_fkey FOREIGN KEY (id_gym) REFERENCES public.gyms(id_gym) ON DELETE CASCADE;


--
-- Name: favorites favorites_id_user_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.favorites
    ADD CONSTRAINT favorites_id_user_fkey FOREIGN KEY (id_user) REFERENCES public.users(id_user) ON DELETE CASCADE;


--
-- Name: gym_classes gym_classes_id_coach_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.gym_classes
    ADD CONSTRAINT gym_classes_id_coach_fkey FOREIGN KEY (id_coach) REFERENCES public.users(id_user) ON DELETE SET NULL;


--
-- Name: gym_classes gym_classes_id_gym_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.gym_classes
    ADD CONSTRAINT gym_classes_id_gym_fkey FOREIGN KEY (id_gym) REFERENCES public.gyms(id_gym) ON DELETE CASCADE;


--
-- Name: gym_opening_hours gym_opening_hours_id_user_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.gym_opening_hours
    ADD CONSTRAINT gym_opening_hours_id_user_fkey FOREIGN KEY (id_user) REFERENCES public.users(id_user) ON DELETE CASCADE;


--
-- Name: gym_photos gym_photos_id_gym_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.gym_photos
    ADD CONSTRAINT gym_photos_id_gym_fkey FOREIGN KEY (id_gym) REFERENCES public.gyms(id_gym);


--
-- Name: gym_pricing gym_pricing_id_gym_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.gym_pricing
    ADD CONSTRAINT gym_pricing_id_gym_fkey FOREIGN KEY (id_gym) REFERENCES public.gyms(id_gym) ON DELETE CASCADE;


--
-- Name: gym_subscriptions gym_subscriptions_id_gym_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.gym_subscriptions
    ADD CONSTRAINT gym_subscriptions_id_gym_fkey FOREIGN KEY (id_gym) REFERENCES public.gyms(id_gym) ON DELETE CASCADE;


--
-- Name: gym_subscriptions gym_subscriptions_id_user_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.gym_subscriptions
    ADD CONSTRAINT gym_subscriptions_id_user_fkey FOREIGN KEY (id_user) REFERENCES public.users(id_user) ON DELETE CASCADE;


--
-- Name: gyms gyms_id_user_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.gyms
    ADD CONSTRAINT gyms_id_user_fkey FOREIGN KEY (id_user) REFERENCES public.users(id_user);


--
-- Name: reviews reviews_id_provider_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.reviews
    ADD CONSTRAINT reviews_id_provider_fkey FOREIGN KEY (id_provider) REFERENCES public.users(id_user) ON DELETE CASCADE;


--
-- Name: reviews reviews_id_reviewer_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.reviews
    ADD CONSTRAINT reviews_id_reviewer_fkey FOREIGN KEY (id_reviewer) REFERENCES public.users(id_user) ON DELETE CASCADE;


--
-- PostgreSQL database dump complete
--



