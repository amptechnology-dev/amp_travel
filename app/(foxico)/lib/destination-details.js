export const inr = (n) => `₹${Math.round(n).toLocaleString("en-IN")}`;
export const fmtDate = (d) => (/* @__PURE__ */ new Date(d + "T00:00:00")).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
const IMAGES = ["/images/kerala-hills.jpg", "/images/bali-coast.jpg", "/images/broken-beach.jpg", "/images/indonesia-volcano.jpg", "/images/thailand-temple.jpg"];
const BASE = { "South India": 24e3, "North India": 32e3, "East India": 21e3, "West India": 27e3, International: 55e3 };
const BEST = { "South India": "Oct – Mar", "North India": "Mar – Jun, Sep – Nov", "East India": "Oct – May", "West India": "Nov – Feb", International: "Nov – Apr" };
const ACTS = {
  "South India": [
    ["Sunrise nature walk", "Start the day among mist, birdsong and green hills with a local naturalist."],
    ["Backwater cruise", "Glide through palm-lined canals on a traditional boat."],
    ["Spice & tea plantation visit", "Walk the estates and taste fresh-brewed chai at the source."],
    ["Cooking class", "Learn regional recipes in a local family's home kitchen."],
    ["Temple & heritage trail", "Guided walk through centuries-old shrines and markets."]
  ],
  "North India": [
    ["Guided mountain trek", "Easy to moderate trails with sweeping valley views."],
    ["Riverside sunrise yoga", "A calm, guided session as the day begins."],
    ["Market & food crawl", "Taste local street food with a guide who knows the best stalls."],
    ["Monastery or temple visit", "Quiet, scenic stops with the story behind each place."],
    ["Bonfire evening", "Music, stories and a warm dinner under the stars."]
  ],
  "East India": [
    ["Sunrise viewpoint drive", "Catch the first light on the hills before the crowds."],
    ["Tea estate & toy-train ride", "A slow, scenic ride through terraced gardens."],
    ["Heritage walk", "Old lanes, colonial buildings and hidden cafes."],
    ["Boat safari", "Spot wildlife from the water with an expert guide."],
    ["Local food trail", "Regional dishes you won't find on a menu card."]
  ],
  "West India": [
    ["Fort & palace tour", "Walk the ramparts with a guide who brings history to life."],
    ["Sunset session", "Dunes, beach or lakeside, whichever suits the place best."],
    ["Folk music dinner", "Live local performances over a traditional meal."],
    ["Bazaar walk", "Textiles, handicrafts and bargains with a local companion."],
    ["Photography outing", "Golden-hour shots with tips from a local photographer."]
  ],
  International: [
    ["Guided landmark tour", "The main sights, minus the queues, with an English-speaking guide."],
    ["Island hopping & snorkel", "Clear water, coral reefs and a beach lunch."],
    ["Street-food night walk", "Taste your way through the best night markets."],
    ["Sunset viewpoint", "A quiet cliff-top or temple-top stop at golden hour."],
    ["Cultural show & dinner", "Traditional dance and a local feast."]
  ]
};
const hash = (s) => [...s].reduce((a, c) => a * 31 + c.charCodeAt(0) >>> 0, 7);
const title = (s) => s.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
export const overrides = {};
export function getDetails(d) {
  const h = hash(d.id);
  const place = title(d.name);
  const price = BASE[d.zone] + h % 7 * 1e3;
  const start = IMAGES.indexOf(d.image);
  const gallery = start < 0 ? IMAGES : [...IMAGES.slice(start), ...IMAGES.slice(0, start)];
  const days = ["4N / 5D", "5N / 6D", "6N / 7D"][h % 3];
  const night = (f) => Math.round(price * f / 100) * 100;
  const dates = ["2026-11-14", "2026-12-05", "2027-01-09", "2027-02-13", "2027-03-13"];
  const mults = [0.92, 1.15, 1.15, 1, 1];
  const times = ["06:10 AM", "07:30 AM", "09:45 PM", "05:50 AM"];
  const base = {
    price,
    days,
    gallery,
    rating: 4.6 + h % 4 / 10,
    reviews: 120 + h % 700,
    activities: ACTS[d.zone].map(([t, x]) => ({ title: t, text: x })),
    hotels: [
      { name: `${place} Heritage Resort`, stars: 5, perNight: night(0.12), perks: ["Breakfast included", "Pool & spa", "Airport pickup"] },
      { name: `The ${place} Boutique Stay`, stars: 4, perNight: night(0.07), perks: ["Breakfast included", "Free Wi-Fi", "Local guide desk"] },
      { name: `${place} Comfort Inn`, stars: 3, perNight: night(0.04), perks: ["Clean & central", "Free Wi-Fi", "Great value"] }
    ],
    departures: dates.map((date, i) => ({ date, time: times[(h + i) % 4], seats: 3 + (h >> i * 3) % 12, mult: mults[i] })),
    paragraphs: [
      d.description,
      `Your ${days} journey to ${place} is paced for real rest: unhurried mornings, a local guide who knows the quiet corners, and stays chosen for comfort and character. Every Foxico itinerary is hand-built, so we can adjust it to your dates, budget and interests.`
    ],
    includes: ["Handpicked stays with breakfast", "Local guide & sightseeing", "All transfers on tour", "Entry tickets listed in the itinerary", "24×7 trip support"],
    glance: [["Duration", days], ["Best time", BEST[d.zone]], ["Group size", "2 – 12 travellers"], ["Starts from", "Kolkata"]]
  };
  return { ...base, ...overrides[d.id] };
}
