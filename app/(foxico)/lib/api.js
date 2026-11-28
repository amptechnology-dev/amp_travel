const headers = () => ({
  "x-api-key": process.env.API_KEY,
  "office-id": process.env.OFFICE,
});

async function get(path, fallback) {
  try {
    const res = await fetch(process.env.BACKLINK + path, { headers: headers(), cache: "no-store" });
    if (!res.ok) return fallback;
    const json = await res.json();
    return json.data ?? fallback;
  } catch (e) {
    console.error(path, e);
    return fallback;
  }
}

export const getPackages = () => get("/public/package", []);
export const getDepartures = () => get("/public/departures", []);

export async function getSite() {
  const [office, social, about, counter] = await Promise.all([
    get("/public/officeData", null),
    get("/public/social", null),
    get("/public/about", null),
    get("/public/counter", null),
  ]);
  return {
    office,
    social: Array.isArray(social) ? social[0] ?? null : social, // public getSocials array pathay
    about,
    counters: counter?.counter ?? [],
  };
}