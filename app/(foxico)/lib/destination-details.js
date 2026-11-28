export const inr = (n) => `₹${Math.round(n).toLocaleString("en-IN")}`;

// backend ISO date পাঠায়। UTC তে format না করলে timezone-এ দিন সরে যায়
export const fmtDate = (d) =>
  new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" });

export const to12h = (t) => {
  if (!t) return "";
  const [h, m] = t.split(":").map(Number);
  return `${String(h % 12 || 12).padStart(2, "0")}:${String(m).padStart(2, "0")} ${h >= 12 ? "PM" : "AM"}`;
};

export const minusHours = (t, h = 3) => {
  const m = /^(\d{1,2}):(\d{2}) (AM|PM)$/.exec(t || "");
  if (!m) return "";
  const mins = ((Number(m[1]) % 12) + (m[3] === "PM" ? 12 : 0)) * 60 + Number(m[2]);
  const r = (mins - h * 60 + 1440) % 1440;
  const hh = Math.floor(r / 60);
  return `${String(hh % 12 || 12).padStart(2, "0")}:${String(r % 60).padStart(2, "0")} ${hh >= 12 ? "PM" : "AM"}`;
};

export const normalizeDeparture = (x) => ({
  id: x._id,
  pkgId: x.package?._id ?? x.package,
  place: x.package?.place,
  date: x.date,
  time: to12h(x.departure_time),
  reportTime: x.report_time ? to12h(x.report_time) : "",
  seats: x.seats_left ?? 0,
  price: x.price,
  season: x.season || "shoulder",
});

export const normalizePackage = (p) => ({
  id: p._id,
  name: p.name,
  region: p.place,
  country: p.country || "",
  days: p.duration,
  price: p.price,
  persons: p.persons,
  rating: p.rating ?? null,
  reviews: p.reviews_count ?? 0,
  image: p.image,
  gallery: [...new Set([p.image, ...(p.gallery ?? [])].filter(Boolean))],
  blurb: p.description || "",
  highlights: p.highlights ?? [],
  activities: (p.activities ?? []).map((a) => ({ title: a.title, text: a.text || "" })),
  hotels: (p.hotels ?? []).map((h) => ({
    name: h.name,
    stars: h.stars || 3,
    perNight: h.per_night || 0,
    perks: h.perks ?? [],
    blurb: h.blurb || undefined, // ফাঁকা হলে HotelsShowcase নিজের লেখা বসায়
    mapUrl: h.map_url || undefined,
  })),
  inclusions: p.inclusions?.length ? p.inclusions : p.highlights ?? [],
  exclusions: p.exclusions ?? [],
  itinerary: p.itinerary ?? [],
  stops: (p.stops ?? []).filter((s) => Number.isFinite(s.lat) && Number.isFinite(s.lng)),
  addons: p.addons ?? [],
  cancellation: p.cancellation_policy ?? [],
  goodToKnow: p.good_to_know ?? [],
  airport: p.departure_airport || "",
  reportHours: p.report_before_hours ?? 3,
  negotiation: p.negotiation?.enabled ? p.negotiation : { enabled: false },
});

// d = toDestination() এর result
export function getDetails(d) {
  const p = normalizePackage(d.raw);
  return {
    price: p.price,
    days: p.days,
    gallery: p.gallery,
    rating: p.rating,
    reviews: p.reviews,
    // activities না থাকলে আগের মতো highlights দিয়েই চলবে
    activities: p.activities.length
      ? p.activities
      : p.highlights.map((t) => ({ title: t, text: "" })),
    hotels: p.hotels,
    departures: d.deps.map(normalizeDeparture),
    paragraphs: p.blurb.split(/\n+/).filter(Boolean),
    includes: p.inclusions,
    excludes: p.exclusions,
    itinerary: p.itinerary,
    stops: p.stops,
    addons: p.addons,
    cancellation: p.cancellation,
    goodToKnow: p.goodToKnow,
    airport: p.airport,
    reportHours: p.reportHours,
    negotiation: p.negotiation,
    glance: [
      ["Duration", p.days],
      ...(p.persons ? [["Group size", `Up to ${p.persons} travellers`]] : []),
      ...(p.airport ? [["Starts from", p.airport]] : []),
    ],
  };
}