const REGION = {
  "south-india": "South India",
  "north-india": "North India",
  "east-india": "East India",
  "west-india": "West India",
  international: "International",
};
const ORDER = [...Object.values(REGION), "Other"];
const FALLBACK_IMG = "/images/bali-coast.jpg";

export const toDestination = (p, deps = []) => ({
  id: p._id,
  zone: REGION[p.region] ?? "Other",
  name: p.name.toUpperCase(),
  kicker: p.country || p.place,
  cardName: p.name,
  region: p.place,
  description: p.description || "",
  image: p.image || FALLBACK_IMG, // DB te full R2 URL, slice(7) lagbe na
  imageAlt: `${p.name}, ${p.place}`,
  dots: 3,
  raw: p,
  deps,
});

export function buildDestinations(packages = [], departures = []) {
  const byPkg = {};
  departures.forEach((d) => {
    const id = d.package?._id;
    if (id) (byPkg[id] ||= []).push(d);
  });
  return packages.map((p) => toDestination(p, byPkg[p._id] || []));
}

export const getZones = (destinations) =>
  ORDER.filter((z) => destinations.some((d) => d.zone === z));

export const getPlaces = (packages = []) => [...new Set(packages.map((p) => p.place).filter(Boolean))];