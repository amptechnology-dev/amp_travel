import DestinationExplorer from "./components/DestinationExplorer";
import { getPackages, getDepartures, getSite } from "./lib/api";
import { buildDestinations, getZones, getPlaces } from "./lib/destinations";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [packages, departures, site] = await Promise.all([getPackages(), getDepartures(), getSite()]);
  const destinations = buildDestinations(packages, departures);
  const zones = getZones(destinations);

  return (
    <DestinationExplorer
      destinations={destinations}
      zones={zones}
      packages={packages}
      departures={departures}
      site={{ ...site, places: getPlaces(packages) }}
    />
  );
}