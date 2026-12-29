-- Lesson 08: insert a fictional complaint linked to a station.
-- Run in a practice database with the schema and practice station data.
-- This replaces the original hosted UUID with a lookup by unique name/locality.
INSERT INTO public.complaints (station_id, subject, description)
SELECT id, 'Charger is not working', 'The charging session failed to initiate'
FROM public.charging_stations
WHERE name = 'VoltTrace Central Hub' AND locality = 'Gandhipuram';

SELECT * FROM public.complaints;
