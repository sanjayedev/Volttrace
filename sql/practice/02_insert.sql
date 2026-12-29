-- Lesson 02: INSERT. Fictional examples only; run on a fresh practice database.
INSERT INTO public.charging_stations (name, locality)
VALUES ('VoltTrace Central', 'Gandhipuram');

INSERT INTO public.charging_stations (name, locality, is_active)
VALUES ('VoltTrace East', 'Peelamedu', true),
       ('VoltTrace West', 'RS Puram', false);

SELECT * FROM public.charging_stations;
