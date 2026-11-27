import DestinationPage from "../../components/DestinationPage";
import { allDestinations } from "../../lib/destinations";

export function generateMetadata({ params }) {
  const dest = allDestinations.find((d) => d.id === params.id);
  return { title: dest ? `Foxico — ${dest.name}` : "Foxico — Destination details" };
}

export default function Page({ params }) {
  return <DestinationPage id={params.id} />;
}