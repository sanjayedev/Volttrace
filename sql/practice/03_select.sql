-- Lesson 03: SELECT and WHERE.
SELECT * FROM public.charging_stations WHERE is_active = true;

SELECT id, name, locality
FROM public.charging_stations
WHERE is_active = true;

SELECT * FROM public.charging_stations WHERE is_active = false;
SELECT * FROM public.charging_stations WHERE locality = 'Peelamedu';
SELECT name FROM public.charging_stations WHERE is_active = true;
