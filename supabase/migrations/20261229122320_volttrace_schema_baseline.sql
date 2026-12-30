-- VoltTrace: schema checkpoint after Lesson 08.
-- Matches the two application tables observed on 2026-12-29.
-- For a fresh database only. Do not rerun against the existing hosted project.

-- Lesson 01: tables, primary keys, defaults and row-level security.
CREATE TABLE public.charging_stations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    locality TEXT NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.charging_stations ENABLE ROW LEVEL SECURITY;

-- Lesson 06: composite unique constraint.
ALTER TABLE public.charging_stations
    ADD CONSTRAINT unique_station UNIQUE (name, locality);

-- Lesson 07: normalized unique index.
CREATE UNIQUE INDEX unique_station_normalized
    ON public.charging_stations (LOWER(TRIM(name)), LOWER(TRIM(locality)));

-- Lesson 08: foreign keys and relationships.
CREATE TABLE public.complaints (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    station_id UUID NOT NULL REFERENCES public.charging_stations(id) ON DELETE RESTRICT,
    subject TEXT NOT NULL,
    description TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'submitted',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.complaints ENABLE ROW LEVEL SECURITY;

-- No client-facing RLS policies are defined yet; access design is a later lesson.
