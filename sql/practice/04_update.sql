-- Lesson 04: UPDATE. Practice database only.
-- Verify the rows before editing; prefer an ID for a single real record.
SELECT * FROM public.charging_stations WHERE locality = 'RS Puram';

UPDATE public.charging_stations
SET is_active = true
WHERE locality = 'RS Puram'
RETURNING id, name, is_active;

UPDATE public.charging_stations
SET name = 'VoltTrace Central Hub', is_active = true
WHERE locality = 'Gandhipuram'
RETURNING id, name, is_active;
