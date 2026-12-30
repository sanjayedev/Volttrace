import type { RequestHandler } from './$types';
import { listActiveStations } from '../../../lib/server/stations.repository';
export const GET: RequestHandler = async () => {
  try {
    const stations = await listActiveStations();
    return Response.json(stations);
  } catch (error) {
    console.error(
      'Station request failed',
      error instanceof Error ? error.message : "Unknow error "
    );
    return Response.json(
      { message: 'Unable to retrieve chargig stations' },
      { status: 500 }
    );
  }
};
