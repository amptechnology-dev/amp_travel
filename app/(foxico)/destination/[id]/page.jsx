import DestinationPage from "../../components/DestinationPage";
import { getPackages, getDepartures, getSite } from "../../lib/api";
import { toDestination, getPlaces } from "../../lib/destinations";

export const dynamic = "force-dynamic";

export default async function Page({ params }) {
  const { id } = await params; // Next 14 e await thakle o khoti nei
  const [packages, departures, site] = await Promise.all([getPackages(), getDepartures(), getSite()]);

  const pkg = packages.find((p) => p._id === id);
  const deps = departures.filter((d) => d.package?._id === id);

  return (
    <DestinationPage
      dest={pkg ? toDestination(pkg, deps) : null}
      site={{ ...site, places: getPlaces(packages) }}
    />
  );
}