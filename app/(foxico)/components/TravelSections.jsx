"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import "leaflet/dist/leaflet.css";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  Clock,
  Facebook,
  Instagram,
  Mail,
  MapPin,
  Phone,
  Send,
  Shield,
  Star,
  Users,
  Youtube,
  Plus,
  Minus,
  MessageCircle,
  Sparkles,
  Info,
  X,
  Plane,
  BedDouble,
  Sun,
  Gauge
} from "lucide-react";
import { Button } from "./Button";
import { SiteHeader } from "./SiteHeader";
const inr = (n) => `₹${Math.round(n).toLocaleString("en-IN")}`;
const packages = [
  { id: "thailand", name: "Thailand Temples & Coast", region: "Thailand", days: "6N / 7D", price: 58900, rating: 4.8, reviews: 412, image: "/images/thailand-temple.jpg", blurb: "Bangkok's golden temples, a Phi Phi island day and slow sunsets on the Andaman coast.", includes: ["Return flights from Kolkata", "4★ stays + breakfast", "Island hopping", "English-speaking guide"] },
  { id: "bali", name: "Bali Island Escape", region: "Bali, Indonesia", days: "5N / 6D", price: 52400, rating: 4.9, reviews: 538, image: "/images/bali-coast.jpg", blurb: "Cliff-top villas, Ubud rice terraces, water temples and a private beach-club evening.", includes: ["Return flights", "Private villa stay", "Ubud & Uluwatu tours", "Airport transfers"] },
  { id: "indonesia", name: "Indonesia Volcano Highlands", region: "Indonesia", days: "6N / 7D", price: 64500, rating: 4.7, reviews: 187, image: "/images/indonesia-volcano.jpg", blurb: "Sunrise over Mount Bromo, misty crater hikes and warm homestay hospitality.", includes: ["Return flights", "Jeep sunrise tour", "Crater-rim guide", "All breakfasts + 3 dinners"] },
  { id: "kerala", name: "Kerala Tea Country", region: "Kerala, India", days: "5N / 6D", price: 28900, rating: 4.8, reviews: 764, image: "/images/kerala-hills.jpg", blurb: "Munnar tea gardens, Alleppey houseboat night and Ayurvedic evenings in the Ghats.", includes: ["Return flights", "Houseboat night", "Tea estate walk", "Private cab throughout"] },
  { id: "broken-beach", name: "Nusa Penida & Broken Beach", region: "Nusa Penida, Bali", days: "4N / 5D", price: 46200, rating: 4.9, reviews: 296, image: "/images/broken-beach.jpg", blurb: "Fast-boat to Nusa Penida, the Broken Beach arch, Kelingking viewpoint and reef snorkel.", includes: ["Return flights", "Fast-boat transfers", "Snorkel gear", "Sunset photo stop"] }
];
const addOns = [
  { id: "transfer", label: "Airport transfers", delta: 2500 },
  { id: "photo", label: "Photographer (half-day)", delta: 6e3 },
  { id: "insurance", label: "Travel insurance", delta: 1800 },
  { id: "spa", label: "Spa evening", delta: 3200 },
  { id: "luxury", label: "Upgrade to 5★ stay", delta: 14e3 },
  { id: "nomeals", label: "Skip group dinners", delta: -4500 },
  { id: "shared", label: "Twin-share budget rooms", delta: -6e3 }
];
const seasons = [
  { label: "Lean season", months: "Nov", mult: 0.92, note: "Best deals, fewer crowds" },
  { label: "Peak season", months: "Dec – Jan", mult: 1.15, note: "Holidays & festive demand" },
  { label: "Shoulder", months: "Feb – Mar", mult: 1, note: "Perfect weather, standard rates" }
];
const departures = [
  { date: "2026-11-09", pkg: "kerala", time: "06:10 AM", seats: 9, season: 0 },
  { date: "2026-11-16", pkg: "bali", time: "09:45 PM", seats: 4, season: 0 },
  { date: "2026-11-23", pkg: "thailand", time: "07:30 AM", seats: 12, season: 0 },
  { date: "2026-12-07", pkg: "broken-beach", time: "05:50 AM", seats: 6, season: 1 },
  { date: "2026-12-21", pkg: "indonesia", time: "11:20 PM", seats: 3, season: 1 },
  { date: "2027-01-11", pkg: "bali", time: "09:45 PM", seats: 8, season: 1 },
  { date: "2027-02-08", pkg: "kerala", time: "06:10 AM", seats: 14, season: 2 },
  { date: "2027-02-22", pkg: "thailand", time: "07:30 AM", seats: 10, season: 2 }
];
const fmtDate = (d) => (/* @__PURE__ */ new Date(d + "T00:00:00")).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
export function Reveal({ children, delay = 0, className = "" }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setShown(true);
      return;
    }
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        setShown(true);
        io.disconnect();
      }
    }, { threshold: 0.12 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <div ref={ref} className={`sx-reveal ${className}`} data-in={shown} style={{ transitionDelay: `${delay}ms` }}>{children}</div>;
}
export function Heading({ eyebrow, title, text }) {
  return <Reveal className="sx-heading">
      <span className="sx-eyebrow">{eyebrow}</span>
      <h2>{title}</h2>
      {text && <p>{text}</p>}
    </Reveal>;
}
const scrollTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
const COMPANY = {
  name: "Foxico Travels",
  address: "12 Park Street, Kolkata 700016",
  phone: "+91 98300 00000",
  email: "hello@foxico.travel",
  hours: "Mon–Sat · 10 AM – 7 PM IST",
  reg: "Add your company registration / GST number here",
  licence: "Add your tour-operator licence / IATA number here"
};
const effect = (m) => m === 1 ? "Standard rates" : m > 1 ? `+${Math.round((m - 1) * 100)}%` : `−${Math.round((1 - m) * 100)}%`;
const addOnPrice = (id) => inr(addOns.find((a) => a.id === id)?.delta ?? 0);
const INFO = {
  about: {
    label: "About us",
    title: "About Foxico Travels",
    blocks: [
      { h: "Who we are", p: "Foxico is a Kolkata-based travel company building small-group and private journeys across Southeast Asia and India. Our planners walk every route before we sell it, so the surprises on your trip are the good kind." },
      { h: "Our promise", list: ["Honest pricing with no hidden fees", "Local hosts and guides we know by name", "A real person on call during your trip", "Itineraries with slow mornings, not rushed checklists"] },
      { h: "Licences & registrations", list: [`Company registration: ${COMPANY.reg}`, `Tour operator licence: ${COMPANY.licence}`] },
      { h: "Find us", list: [COMPANY.address, COMPANY.hours] }
    ]
  },
  booking: {
    label: "Booking & payments",
    title: "Booking & payments",
    blocks: [
      { h: "How booking works", ol: ["Send an enquiry with your package and preferred date. No payment is needed to enquire.", "We confirm availability within 24 hours.", "Pay a deposit to hold your seats.", "Pay the balance before the payment deadline on your confirmation.", "Receive your e-tickets, vouchers and day-wise itinerary by email."] },
      { h: "Payment options", list: ["UPI", "Debit and credit cards", "Net banking", "EMI on eligible cards"] },
      { h: "Payment schedule (sample)", table: { head: ["When", "Amount"], rows: [["At confirmation", "25% deposit"], ["30 days before departure", "Remaining balance"]] } },
      { h: "Taxes", p: "Listed prices are per person, twin-sharing, taxes included. Overseas packages may attract tax collected at source as per prevailing rules; it is shown on your invoice." },
      { h: "Special requests", p: "Honeymoons, dietary needs, extra days and group bookings can be added in the special requests box when you enquire." }
    ]
  },
  packages: {
    label: "Packages & inclusions",
    title: "Packages & inclusions",
    blocks: [
      { h: "Our packages", table: { head: ["Package", "Region", "Duration", "From / person", "Rating"], rows: packages.map((p) => [p.name, p.region, p.days, inr(p.price), `${p.rating.toFixed(1)} (${p.reviews})`]) } },
      { h: "Typically included", list: ["Return flights from Kolkata", "Hand-picked stays with daily breakfast", "Tours and activities named in the itinerary", "Local transport between stops", "A trip host or guide, as listed for each package"] },
      { h: "Not included", list: ["Visa fees, unless stated", "Personal expenses, tips and laundry", "Meals not listed in the itinerary", "Optional activities and travel insurance (insurance is an add-on)"] },
      { h: "Rooms & upgrades", p: "Rooms are twin-sharing by default. You can upgrade to a 5★ stay or choose budget twin-share rooms from the add-ons." }
    ]
  },
  pricing: {
    label: "Pricing, tariff & timings",
    title: "Pricing, tariff & timings",
    blocks: [
      { h: "Seasonal pricing", table: { head: ["Season", "Months", "Effect on price"], rows: seasons.map((s) => [s.label, s.months, effect(s.mult)]) } },
      { h: "Add-ons & savings (per person)", table: { head: ["Option", "Change"], rows: addOns.map((a) => [a.label, `${a.delta > 0 ? "+" : "−"}${inr(Math.abs(a.delta))}`]) } },
      { h: "How negotiation works", list: ["Make an offer for the package you configured.", "Our agent can accept it, counter it, or decline it.", "You get up to three rounds.", "An accepted price is locked for your enquiry.", "Offers far below our operating cost are declined."] },
      { h: "Tour timings & reporting", list: ["Report 3 hours before departure at Netaji Subhas Chandra Bose International Airport, Kolkata.", "Departure times for each date are in the tariff table.", "Most days start with breakfast and end by early evening. Sunrise treks and boat trips start earlier, and your itinerary lists exact times."] },
      { h: "Children & solo travellers", p: "Child, infant and single-room rates are quoted on request when you send your enquiry." }
    ]
  },
  cancel: {
    label: "Cancellation & refunds",
    title: "Cancellation & refunds",
    blocks: [
      { h: "Cancellation charges (sample)", table: { head: ["Days before departure", "Charge"], rows: [["30 or more", "Free cancellation"], ["15 to 29", "25% of package cost"], ["7 to 14", "50% of package cost"], ["Under 7, or no-show", "100% of package cost"]] }, p: "The exact terms are on your booking confirmation." },
      { h: "Changing your dates", p: "One date change is allowed up to 30 days before departure, subject to availability and any seasonal price difference." },
      { h: "Refunds", p: "Approved refunds go back to your original payment method within 7 to 10 working days." },
      { h: "Non-refundable items", list: ["Visa fees", "Insurance premiums", "Tickets and third-party bookings already issued"] },
      { h: "If we cancel", p: "If we cancel a departure, you can choose a full refund or an alternative date or package." },
      { h: "Unforeseen events", p: "Severe weather, strikes or government restrictions can disrupt a trip. We will rebook or offer a travel credit wherever possible." }
    ]
  },
  visa: {
    label: "Visa & documents",
    title: "Visa & documents",
    blocks: [
      { h: "Passport", list: ["Valid for at least 6 months beyond your return date", "Enough blank pages for entry stamps"] },
      { h: "Visa assistance", p: "Our team guides your application and checks your documents. Final approval rests with the embassy or immigration authority. Rules and processing times change, so apply well before you travel." },
      { h: "Documents checklist", list: ["Passport and visa or e-visa printout", "Flight tickets and hotel vouchers", "Photo ID for domestic trips such as Kerala", "Travel insurance policy", "Vaccination certificates, if required for your route"] }
    ]
  },
  safety: {
    label: "Safety, health & insurance",
    title: "Safety, health & insurance",
    blocks: [
      { h: "Travel insurance", p: `We recommend insurance for every trip. It is available as an add-on from ${addOnPrice("insurance")} per person and covers medical costs, delays and baggage.` },
      { h: "Health", list: ["Check with your doctor before you travel", "Carry prescriptions and regular medicines", "Tell us about allergies or mobility needs in your special requests"] },
      { h: "On the trip", list: ["Safety briefings before boat trips and treks", "Life jackets on water activities", "Activities may be changed or cancelled in unsafe weather", "A 24×7 helpline during your trip"] },
      { h: "Respect local customs", p: "Cover shoulders and knees at temples, remove shoes where asked, and avoid single-use plastic where you can." }
    ]
  },
  trip: {
    label: "Plan your trip",
    title: "Plan your trip",
    blocks: [
      { h: "Best time to go", table: { head: ["Destination", "Best months"], rows: [["Thailand", "Nov – Feb"], ["Bali & Nusa Penida", "Apr – Oct"], ["Indonesia highlands", "Apr – Oct"], ["Kerala", "Sep – Mar"]] } },
      { h: "What to pack", list: ["Light cotton clothes and one warm layer for highlands", "Modest outfits for temples", "Reef-safe sunscreen and a rain jacket", "A universal power adapter"] },
      { h: "Money & connectivity", p: "Cards work in cities, but carry some local cash for villages and markets. Ask us about local SIM and eSIM options before you fly." },
      { h: "Baggage", p: "Baggage limits follow your airline ticket." }
    ]
  },
  faq: {
    label: "FAQs",
    title: "Frequently asked questions",
    blocks: [
      { h: "Do I pay to send an enquiry?", p: "No. You pay a deposit only after we confirm availability." },
      { h: "Are flights included?", p: "Yes. Every listed package includes return flights from Kolkata." },
      { h: "Can I pay in instalments?", p: "EMI is available on eligible cards, and you can pay the deposit and balance separately." },
      { h: "Can I customise a package?", p: "Yes. Use the add-ons, or tell us in the special requests box." },
      { h: "Can I travel solo or with children?", p: "Yes. Ask us for single and child rates when you enquire." },
      { h: "How does negotiation work?", p: "You offer a total, our agent responds, and you get up to three rounds." },
      { h: "What if my flight is delayed?", p: "We adjust your transfers and day plan wherever possible." },
      { h: "When do I get my documents?", p: "E-tickets, vouchers and your itinerary arrive by email before departure." }
    ]
  },
  support: {
    label: "Contact & support",
    title: "Contact & support",
    blocks: [
      { h: "Reach us", list: [`Call / WhatsApp: ${COMPANY.phone}`, `Email: ${COMPANY.email}`, `Office: ${COMPANY.address}`, `Hours: ${COMPANY.hours}`] },
      { h: "During your trip", p: "A real person is on call 24×7. Your confirmation email includes the helpline number." },
      { h: "Feedback & complaints", p: "Write to us with your booking reference. We will acknowledge it promptly and share a resolution timeline." }
    ]
  }
};
const TAB_ORDER = Object.keys(INFO);
function KnowMoreModal({ start, onClose }) {
  const [tab, setTab] = useState(start);
  const panelRef = useRef(null);
  const bodyRef = useRef(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    const prevFocus = document.activeElement;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panelRef.current?.focus();
    const onKey = (e) => {
      if (e.key === "Escape") {
        closeRef.current();
        return;
      }
      if (e.key !== "Tab" || !panelRef.current) return;
      const f = panelRef.current.querySelectorAll("button, a[href]");
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1], active = document.activeElement;
      if (e.shiftKey && (active === first || active === panelRef.current)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
      prevFocus?.focus();
    };
  }, []);
  useEffect(() => {
    bodyRef.current?.scrollTo({ top: 0 });
  }, [tab]);
  const info = INFO[tab];
  return createPortal(
    <div className="km-overlay" onMouseDown={(e) => {
      if (e.target === e.currentTarget) onClose();
    }}>
      <div className="km" role="dialog" aria-modal="true" aria-labelledby="km-title" ref={panelRef} tabIndex={-1}>
        <header className="km-head">
          <div><span className="km-eyebrow">Know more</span><h2 id="km-title">{info.title}</h2></div>
          <button type="button" className="km-close" aria-label="Close" onClick={onClose}><X /></button>
        </header>
        <nav className="km-nav" aria-label="Topics">
          {TAB_ORDER.map((id) => <button key={id} type="button" aria-current={tab === id ? "true" : void 0} onClick={() => setTab(id)}>{INFO[id].label}</button>)}
        </nav>
        <div className="km-body" ref={bodyRef} key={tab}>
          {info.blocks.map((b) => <section key={b.h} className="km-block">
              <h3>{b.h}</h3>
              {b.p && <p>{b.p}</p>}
              {b.list && <ul>{b.list.map((x) => <li key={x}>{x}</li>)}</ul>}
              {b.ol && <ol>{b.ol.map((x) => <li key={x}>{x}</li>)}</ol>}
              {b.table && <div className="km-table">
                  <table>
                    <thead><tr>{b.table.head.map((h) => <th key={h}>{h}</th>)}</tr></thead>
                    <tbody>{b.table.rows.map((r) => <tr key={r.join("|")}>{r.map((c, i) => <td key={i}>{c}</td>)}</tr>)}</tbody>
                  </table>
                </div>}
            </section>)}
        </div>
      </div>
    </div>,
    document.body
  );
}
export function KnowMore({ tab = "about", className = "" }) {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  return <>
      <button type="button" className={`sx-know ${className}`} aria-haspopup="dialog" onClick={() => setOpen(true)}>
        <Info aria-hidden="true" />Know more
      </button>
      {open && <KnowMoreModal start={tab} onClose={close} />}
    </>;
}
const EXCLUDED = ["Visa fees, unless stated", "Personal expenses, tips and laundry", "Meals not listed in the itinerary", "Optional activities and travel insurance"];
const PKG_DETAILS = {
  thailand: {
    best: "Nov – Feb",
    stay: "4★ hotels in Bangkok and Phuket",
    group: "Up to 14 guests",
    pace: "Easy to moderate",
    itinerary: [
      "Arrive in Bangkok, hotel transfer and an evening river walk.",
      "Grand Palace, Wat Pho and Wat Arun with a local guide.",
      "Floating market morning, then fly to Phuket.",
      "Phi Phi island day by boat, with time to swim and snorkel.",
      "Old Phuket Town, Big Buddha and a sunset viewpoint.",
      "Free day for beaches, spa or optional activities.",
      "Check out and return flight to Kolkata."
    ]
  },
  bali: {
    best: "Apr – Oct",
    stay: "Private villa in Ubud, then a coastal stay",
    group: "Up to 10 guests",
    pace: "Easy",
    itinerary: [
      "Arrive in Denpasar and transfer to your Ubud villa.",
      "Tegallalang rice terraces and Tirta Empul water temple.",
      "Slow morning in Ubud, then transfer to the coast.",
      "Uluwatu cliff temple at sunset.",
      "Free day, then a private beach-club evening.",
      "Check out and return flight to Kolkata."
    ]
  },
  indonesia: {
    best: "Apr – Oct",
    stay: "Hotels and a highland homestay",
    group: "Up to 12 guests",
    pace: "Moderate (early starts)",
    itinerary: [
      "Arrive in Surabaya and drive towards Mount Bromo.",
      "Pre-dawn jeep to the Bromo sunrise viewpoint, then the crater rim.",
      "Drive to the Ijen highlands and settle into the homestay.",
      "Early-morning Ijen crater hike with a guide.",
      "Village walk and a coffee farm visit.",
      "Return to Surabaya with a free evening.",
      "Check out and return flight to Kolkata."
    ]
  },
  kerala: {
    best: "Sep – Mar",
    stay: "Tea-estate resort and a private houseboat",
    group: "Up to 12 guests",
    pace: "Easy",
    itinerary: [
      "Arrive in Kochi and drive up to Munnar.",
      "Tea estate walk and viewpoints around Munnar.",
      "Drive to Alleppey and board your houseboat.",
      "Backwater cruise with a village stop, then disembark.",
      "Ayurvedic evening and a Fort Kochi walk.",
      "Check out and return flight to Kolkata."
    ]
  },
  "broken-beach": {
    best: "Apr – Oct",
    stay: "Coastal hotel in Bali, one island night",
    group: "Up to 10 guests",
    pace: "Moderate (boat crossings)",
    itinerary: [
      "Arrive in Bali and check in.",
      "Fast boat to Nusa Penida and the Kelingking viewpoint.",
      "Broken Beach, Angel's Billabong and a reef snorkel.",
      "Return to Bali with a sunset photo stop.",
      "Check out and return flight to Kolkata."
    ]
  }
};
const PKG_STOPS = {
  thailand: [
    { name: "Grand Palace, Bangkok", day: "Days 1–2", lat: 13.75, lng: 100.4913 },
    { name: "Damnoen Saduak Floating Market", day: "Day 3", lat: 13.5185, lng: 99.9589 },
    { name: "Phi Phi Islands", day: "Day 4", lat: 7.7407, lng: 98.7784 },
    { name: "Phuket Old Town", day: "Day 5", lat: 7.884, lng: 98.3881 },
    { name: "Big Buddha, Phuket", day: "Day 5", lat: 7.8274, lng: 98.3128 }
  ],
  bali: [
    { name: "Ngurah Rai Airport, Denpasar", day: "Day 1", lat: -8.7482, lng: 115.1675 },
    { name: "Ubud", day: "Days 1–3", lat: -8.5069, lng: 115.2625 },
    { name: "Tegallalang Rice Terraces", day: "Day 2", lat: -8.4312, lng: 115.279 },
    { name: "Tirta Empul Temple", day: "Day 2", lat: -8.4152, lng: 115.3153 },
    { name: "Uluwatu Temple", day: "Day 4", lat: -8.8291, lng: 115.0849 },
    { name: "Jimbaran Bay", day: "Day 5", lat: -8.7906, lng: 115.1654 }
  ],
  indonesia: [
    { name: "Surabaya", day: "Day 1", lat: -7.2575, lng: 112.7521 },
    { name: "Mount Bromo", day: "Day 2", lat: -7.9425, lng: 112.953 },
    { name: "Ijen highlands homestay", day: "Days 3–5", lat: -8.118, lng: 114.235 },
    { name: "Ijen Crater", day: "Day 4", lat: -8.0586, lng: 114.242 }
  ],
  kerala: [
    { name: "Kochi", day: "Day 1", lat: 9.9312, lng: 76.2673 },
    { name: "Munnar tea estates", day: "Days 1–2", lat: 10.0889, lng: 77.0595 },
    { name: "Alleppey backwaters", day: "Days 3–4", lat: 9.4981, lng: 76.3388 },
    { name: "Fort Kochi", day: "Day 5", lat: 9.9658, lng: 76.2428 }
  ],
  "broken-beach": [
    { name: "Sanur Harbour, Bali", day: "Day 2", lat: -8.68, lng: 115.263 },
    { name: "Kelingking Beach", day: "Day 2", lat: -8.75, lng: 115.473 },
    { name: "Broken Beach", day: "Day 3", lat: -8.728, lng: 115.444 },
    { name: "Angel's Billabong", day: "Day 3", lat: -8.7283, lng: 115.4474 },
    { name: "Crystal Bay (snorkel)", day: "Day 3", lat: -8.7216, lng: 115.4509 }
  ]
};
const gmapsPoint = (s) => `https://www.google.com/maps/search/?api=1&query=${s.lat},${s.lng}`;
const gmapsRoute = (stops) => `https://www.google.com/maps/dir/${stops.map((s) => `${s.lat},${s.lng}`).join("/")}`;
function RouteMap({ stops }) {
  const ref = useRef(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let map;
    let cancelled = false;
    (async () => {
      try {
        const mod = await import("leaflet");
        const L = mod.default ?? mod;
        if (cancelled || !ref.current) return;
        map = L.map(ref.current, { scrollWheelZoom: false });
        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
          maxZoom: 18,
          attribution: "© OpenStreetMap contributors"
        }).addTo(map);
        const pts = stops.map((s) => [s.lat, s.lng]);
        L.polyline(pts, { color: "#f2705c", weight: 3, dashArray: "6 8" }).addTo(map);
        stops.forEach((s, i) => {
          L.marker([s.lat, s.lng], {
            icon: L.divIcon({ className: "km-pin", html: `<span>${i + 1}</span>`, iconSize: [32, 32], iconAnchor: [16, 16] })
          }).addTo(map).bindPopup(`<b>${s.name}</b><br>${s.day}`);
        });
        map.fitBounds(L.latLngBounds(pts), { padding: [36, 36] });
        setTimeout(() => map?.invalidateSize(), 80);
      } catch {
        setFailed(true);
      }
    })();
    return () => {
      cancelled = true;
      map?.remove();
    };
  }, [stops]);
  return <>
      {failed ? <div className="km-empty"><MapPin aria-hidden="true" /><p>The map could not load. Use the links below to open each place in Google Maps.</p></div> : <div className="km-map" ref={ref} role="img" aria-label="Map of the places on this trip" />}
      <div className="km-stops">
        {stops.map((s, i) => <a key={s.name} className="km-stop" href={gmapsPoint(s)} target="_blank" rel="noreferrer">
            <span className="km-stop-n">{i + 1}</span>
            <span><b>{s.name}</b><small>{s.day}</small></span>
            <ArrowRight aria-hidden="true" />
          </a>)}
      </div>
      <a className="km-route" href={gmapsRoute(stops)} target="_blank" rel="noreferrer">Open full route in Google Maps<ArrowRight aria-hidden="true" /></a>
    </>;
}
const PKG_NAV = [
  { id: "overview", label: "Overview", icon: Info },
  { id: "itinerary", label: "Day by day", icon: MapPin },
  { id: "inclusions", label: "Inclusions", icon: Check },
  { id: "dates", label: "Dates & pricing", icon: Calendar },
  { id: "policies", label: "Policies", icon: Shield }
];
const KM_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const SEAT_CAP = 16;
const reportTime = (t) => {
  const m = /^(\d{1,2}):(\d{2}) (AM|PM)$/.exec(t);
  if (!m) return t;
  const mins = (Number(m[1]) % 12 + (m[3] === "PM" ? 12 : 0)) * 60 + Number(m[2]);
  const r = (mins - 180 + 1440) % 1440;
  const h = Math.floor(r / 60);
  return `${String(h % 12 || 12).padStart(2, "0")}:${String(r % 60).padStart(2, "0")} ${h >= 12 ? "PM" : "AM"}`;
};
function Sec({ icon: Icon, title, children }) {
  return <section className="km-block">
      <h3><span className="km-ico"><Icon aria-hidden="true" /></span>{title}</h3>
      {children}
    </section>;
}
function PackageModal({ p, onBook, onClose }) {
  const [tab, setTab] = useState("overview");
  const panelRef = useRef(null);
  const bodyRef = useRef(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    const prevFocus = document.activeElement;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panelRef.current?.focus();
    const onKey = (e) => {
      if (e.key === "Escape") {
        closeRef.current();
        return;
      }
      if (e.key !== "Tab" || !panelRef.current) return;
      const f = panelRef.current.querySelectorAll("button, a[href]");
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1], active = document.activeElement;
      if (e.shiftKey && (active === first || active === panelRef.current)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
      prevFocus?.focus();
    };
  }, []);
  useEffect(() => {
    bodyRef.current?.scrollTo({ top: 0 });
  }, [tab]);
  const d = PKG_DETAILS[p.id];
  const deps = departures.filter((x) => x.pkg === p.id);
  const book = (date) => {
    onClose();
    setTimeout(() => onBook(p.id, date), 60);
  };
  const facts = [
    { icon: Clock, label: "Duration", value: p.days },
    { icon: Plane, label: "Departs from", value: "Kolkata" },
    { icon: Sun, label: "Best time", value: d.best },
    { icon: BedDouble, label: "Stay", value: d.stay },
    { icon: Users, label: "Group size", value: d.group },
    { icon: Gauge, label: "Pace", value: d.pace }
  ];
  const insurance = addOns.find((a) => a.id === "insurance")?.delta ?? 1800;
  const rows = [
    { icon: Calendar, t: "Changing your date", d: "One date change is allowed up to 30 days before departure, subject to availability and any seasonal price difference." },
    { icon: Clock, t: "Refunds", d: "Approved refunds return to your original payment method within 7 to 10 working days." },
    { icon: Plane, t: "Passport & visa", d: "Passport valid for 6+ months beyond your return date. We guide your visa application; approval rests with the authority." },
    { icon: Shield, t: "Travel insurance", d: `Recommended for every trip. Available as an add-on for ${inr(insurance)} per person.` }
  ];
  return createPortal(
    <div className="km-overlay" onMouseDown={(e) => {
      if (e.target === e.currentTarget) onClose();
    }}>
      <div className="km" role="dialog" aria-modal="true" aria-labelledby="pkm-title" ref={panelRef} tabIndex={-1}>
        <header className="km-head">
          <div><span className="km-eyebrow">{p.region} · {p.days}</span><h2 id="pkm-title">{p.name}</h2></div>
          <div className="km-actions">
            <button type="button" className="km-book" onClick={() => book()}>Book this trip<ArrowRight aria-hidden="true" /></button>
            <button type="button" className="km-close" aria-label="Close" onClick={onClose}><X /></button>
          </div>
        </header>

        <nav className="km-nav" aria-label="Package details">
          {PKG_NAV.map(({ id, label, icon: Icon }) => <button key={id} type="button" aria-current={tab === id ? "true" : void 0} onClick={() => setTab(id)}>
              <Icon aria-hidden="true" />{label}
            </button>)}
        </nav>

        <div className="km-body" ref={bodyRef} key={tab}>
          {tab === "overview" && <>
              <div className="km-hero">
                <img src={p.image} alt={p.name} width={1536} height={1024} />
                <div className="km-hero-meta">
                  <span><Star fill="currentColor" aria-hidden="true" />{p.rating.toFixed(1)} · {p.reviews} reviews</span>
                  <strong>{inr(p.price)}</strong><small>per person</small>
                </div>
              </div>
              <div className="km-stats">
                {facts.map(({ icon: Icon, label, value }) => <div className="km-stat" key={label}>
                    <span className="km-sico"><Icon aria-hidden="true" /></span>
                    <div><small>{label}</small><b>{value}</b></div>
                  </div>)}
              </div>
              <Sec icon={Info} title="About this trip"><p>{p.blurb}</p></Sec>
              <Sec icon={Star} title="Traveller rating">
                <div className="km-rating">
                  <strong>{p.rating.toFixed(1)}</strong>
                  <div>
                    <span className="km-stars">{[1, 2, 3, 4, 5].map((n) => <Star key={n} fill={n <= Math.round(p.rating) ? "currentColor" : "none"} aria-hidden="true" />)}</span>
                    <small>from {p.reviews} travellers</small>
                  </div>
                </div>
              </Sec>
            </>}

          {tab === "itinerary" && <>
    {PKG_STOPS[p.id] && <Sec icon={MapPin} title="Places you'll visit">
        <RouteMap stops={PKG_STOPS[p.id]} />
      </Sec>}
    <Sec icon={MapPin} title={`${p.days} in ${p.region}`}>
      <ol className="km-tl">
        {d.itinerary.map((t, i) => <li key={i}>
            <span className="km-day"><small>Day</small>{i + 1}</span>
            <p>{t}</p>
          </li>)}
      </ol>
    </Sec>
  </>}

          {tab === "inclusions" && <>
              <div className="km-two">
                <Sec icon={Check} title="Included">
                  <ul className="km-checks">{p.includes.map((x) => <li key={x}><Check aria-hidden="true" />{x}</li>)}</ul>
                </Sec>
                <Sec icon={X} title="Not included">
                  <ul className="km-checks no">{EXCLUDED.map((x) => <li key={x}><X aria-hidden="true" />{x}</li>)}</ul>
                </Sec>
              </div>
              <Sec icon={Plus} title="Add-ons & savings (per person)">
                <div className="km-chips">
                  {addOns.map((a) => <span className="km-chip" key={a.id} data-neg={a.delta < 0}>{a.label}<b>{a.delta > 0 ? "+" : "−"}{inr(Math.abs(a.delta))}</b></span>)}
                </div>
              </Sec>
            </>}

          {tab === "dates" && <>
              <div className="km-price">
                <div><small>Starting from</small><strong>{inr(p.price)}</strong><span>per person · twin-sharing · taxes included</span></div>
                <div className="km-price-note"><Plane aria-hidden="true" /><span>Report 3 hours before departure at Netaji Subhas Chandra Bose International Airport, Kolkata.</span></div>
              </div>
              {deps.length ? <Sec icon={Calendar} title="Upcoming departures">
                  <div className="km-deps">
                    {deps.map((x) => {
      const [y, m, day] = x.date.split("-").map(Number);
      const wd = (/* @__PURE__ */ new Date(x.date + "T00:00:00")).toLocaleDateString("en-IN", { weekday: "long" });
      const low = x.seats <= 4;
      const price = inr(Math.round(p.price * seasons[x.season].mult / 100) * 100);
      return <article className="km-dep" key={x.date}>
                          <div className="km-leaf"><small>{KM_MONTHS[m - 1]}</small><strong>{day}</strong><em>{y}</em></div>
                          <div className="km-dep-main">
                            <div className="km-dep-top"><b>{wd}</b><span className="km-pill" data-s={x.season}>{seasons[x.season].label}</span></div>
                            <div className="km-times">
                              <span><Plane aria-hidden="true" />Departs <b>{x.time}</b></span>
                              <span><Clock aria-hidden="true" />Report by <b>{reportTime(x.time)}</b></span>
                            </div>
                            <div className="km-dep-price"><strong>{price}</strong><small>per person</small></div>
                          </div>
                          <div className="km-seats">
                            <div className="km-meter" aria-hidden="true"><i data-low={low} style={{ width: `${Math.min(100, x.seats / SEAT_CAP * 100)}%` }} /></div>
                            <small data-low={low}>{low ? `Only ${x.seats} seats left` : `${x.seats} seats left`}</small>
                          </div>
                          <button type="button" className="km-dep-btn" onClick={() => book(x.date)}>Book this date<ArrowRight aria-hidden="true" /></button>
                        </article>;
    })}
                  </div>
                </Sec> : <Sec icon={Calendar} title="Upcoming departures">
                  <div className="km-empty"><Calendar aria-hidden="true" /><p>No fixed departures are listed right now. Send an enquiry and we will suggest dates.</p></div>
                </Sec>}
            </>}

          {tab === "policies" && <>
              <Sec icon={Shield} title="Cancellation charges">
                <div className="km-bar">
                  {[["Free", "30+ days before"], ["25%", "15 – 29 days"], ["50%", "7 – 14 days"], ["100%", "Under 7 days"]].map(([c, l], i) => <div className="km-seg" data-t={i} key={l}><i /><b>{c}</b><small>{l}</small></div>)}
                </div>
                <p className="km-note">Charges are a share of the package cost, counted back from the departure date. The exact terms are on your booking confirmation.</p>
              </Sec>
              <Sec icon={Info} title="Good to know">
                <div className="km-rows">
                  {rows.map(({ icon: Icon, t, d: text }) => <div className="km-row" key={t}>
                      <span className="km-sico"><Icon aria-hidden="true" /></span>
                      <div><h4>{t}</h4><p>{text}</p></div>
                    </div>)}
                </div>
              </Sec>
            </>}
        </div>
      </div>
    </div>,
    document.body
  );
}
function PackageKnowMore({ p, onBook }) {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  return <>
      <button type="button" className="sx-know sx-know-card" aria-haspopup="dialog" onClick={() => setOpen(true)}>
        <Info aria-hidden="true" />Know more
      </button>
      {open && <PackageModal p={p} onBook={onBook} onClose={close} />}
    </>;
}
export function TravelSections() {
  const [pkgId, setPkgId] = useState(packages[0].id);
  const [date, setDate] = useState("");
  const [agreed, setAgreed] = useState(null);
  const choose = (id, d) => {
    setPkgId(id);
    if (d) setDate(d);
    setAgreed(null);
    scrollTo("booking");
  };
  return <div className="sx-root">
      <SiteHeader />
      <Booking pkgId={pkgId} setPkgId={setPkgId} date={date} setDate={setDate} agreed={agreed} />
      <Packages onBook={choose} />
      <Tariff onBook={choose} />
      <Negotiation pkgId={pkgId} setPkgId={setPkgId} onAgree={(p) => {
    setAgreed(p);
    scrollTo("booking");
  }} />
      <About />
      <Contact />
      <Footer />
      
    </div>;
}
function Booking({ pkgId, setPkgId, date, setDate, agreed }) {
  const [form, setForm] = useState({ name: "", email: "", phone: "", travelers: 2, note: "" });
  const [errors, setErrors] = useState({});
  const [ref, setRef] = useState(null);
  const [today, setToday] = useState("");
  useEffect(() => setToday((/* @__PURE__ */ new Date()).toISOString().slice(0, 10)), []);
  const pkg = packages.find((p) => p.id === pkgId) ?? packages[0];
  const total = agreed ?? pkg.price * form.travelers;
  const submit = (e) => {
    e.preventDefault();
    const er = {};
    if (form.name.trim().length < 2) er.name = "Please enter your name";
    if (!/^\S+@\S+\.\S+$/.test(form.email)) er.email = "Enter a valid email";
    if (form.phone.replace(/\D/g, "").length < 10) er.phone = "Enter a 10-digit phone number";
    if (!date) er.date = "Pick a travel date";
    setErrors(er);
    if (Object.keys(er).length === 0) setRef("FX-" + Math.random().toString(36).slice(2, 8).toUpperCase());
  };
  return <section id="booking" className="sx-section sx-ink">
      <Heading eyebrow="Enquiry & booking" title="Hold your dates. Plan the rest later." text="Send an enquiry with your preferred date — our travel desk confirms availability within 24 hours. No payment needed now." />
      <Reveal className="sx-card sx-booking">
        {ref ? <div className="sx-success">
            <span className="sx-check"><Check /></span>
            <h3>Enquiry received, {form.name.split(" ")[0]}!</h3>
            <p>Reference <b>{ref}</b> · {pkg.name} · {fmtDate(date)} · {form.travelers} traveller(s) · {inr(total)}</p>
            <p className="sx-muted">We’ll email {form.email} and call {form.phone} within 24 hours.</p>
            <Button type="button" variant="travelPrimary" size="travelCta" onClick={() => {
    setRef(null);
    setForm({ name: "", email: "", phone: "", travelers: 2, note: "" });
  }}>New enquiry</Button>
          </div> : <form onSubmit={submit} noValidate className="sx-form">
            <label>Full name<input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Anney Sen" />{errors.name && <em>{errors.name}</em>}</label>
            <label>Email<input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@email.com" />{errors.email && <em>{errors.email}</em>}</label>
            <label>Phone<input inputMode="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="98765 43210" />{errors.phone && <em>{errors.phone}</em>}</label>
            <label>Package
              <select value={pkgId} onChange={(e) => setPkgId(e.target.value)}>{packages.map((p) => <option key={p.id} value={p.id}>{p.name} — {inr(p.price)}</option>)}</select>
            </label>
            <label>Travel date<input type="date" min={today} value={date} onChange={(e) => setDate(e.target.value)} />{errors.date && <em>{errors.date}</em>}</label>
            <label>Travellers
              <div className="sx-stepper">
                <button type="button" aria-label="Fewer travellers" onClick={() => setForm({ ...form, travelers: Math.max(1, form.travelers - 1) })}><Minus /></button>
                <span>{form.travelers}</span>
                <button type="button" aria-label="More travellers" onClick={() => setForm({ ...form, travelers: Math.min(12, form.travelers + 1) })}><Plus /></button>
              </div>
            </label>
            <label className="sx-wide">Special requests<textarea rows={3} value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} placeholder="Honeymoon, dietary needs, extra days…" /></label>
            <div className="sx-wide sx-total">
              <div><small>{agreed ? "Negotiated total" : "Estimated total"}</small><strong>{inr(total)}</strong></div>
              <Button type="submit" variant="travelPrimary" size="travelCta">Send enquiry<ArrowRight /></Button>
            </div>
          </form>}
      </Reveal>
    </section>;
}
function Stars({ value }) {
  return <span className="sx-stars" aria-label={`${value} out of 5`}><Star fill="currentColor" />{value.toFixed(1)}</span>;
}
function Packages({ onBook }) {
  const trackRef = useRef(null);
  const slide = (dir) => {
    const el = trackRef.current;
    if (!el) return;
    const card = el.querySelector(".sx-pkg");
    el.scrollBy({ left: dir * ((card?.offsetWidth ?? 340) + 24), behavior: "smooth" });
  };
  return <section id="packages" className="sx-section sx-sand">
      <Heading eyebrow="Packages" title="Five journeys, priced honestly." text="Per-person prices from Kolkata, twin-sharing, taxes included. Add-ons and group discounts available." />
      <div className="pk-slider">
        <button type="button" className="pk-arrow pk-prev" aria-label="Previous packages" onClick={() => slide(-1)}><ArrowLeft aria-hidden="true" /></button>
        <div className="pk-track" ref={trackRef}>
          {packages.map((p, i) => <Reveal key={p.id} delay={i * 70} className="sx-pkg">
              <div className="sx-pkg-img"><img src={p.image} alt={p.name} loading="lazy" width={1536} height={1024} /><span className="sx-chip">{p.days}</span></div>
              <div className="sx-pkg-body">
                <div className="sx-row"><Stars value={p.rating} /><small>{p.reviews} reviews</small></div>
                <h3>{p.name}</h3>
                <p className="sx-muted"><MapPin />{p.region}</p>
                <p>{p.blurb}</p>
                <ul>{p.includes.map((x) => <li key={x}><Check />{x}</li>)}</ul>
                <PackageKnowMore p={p} onBook={onBook} />
                <div className="sx-row sx-pkg-foot">
                  <div><small>from</small><strong>{inr(p.price)}</strong><small> /person</small></div>
                  <Button type="button" variant="travelPrimary" size="travelCta" onClick={() => onBook(p.id)}>Book<ArrowRight /></Button>
                </div>
              </div>
            </Reveal>)}
        </div>
        <button type="button" className="pk-arrow pk-next" aria-label="Next packages" onClick={() => slide(1)}><ArrowRight aria-hidden="true" /></button>
      </div>
    </section>;
}
function Tariff({ onBook }) {
  const [filter, setFilter] = useState("all");
  const rows = departures.filter((d) => filter === "all" || d.pkg === filter);
  return <section id="tariff" className="sx-section sx-ink">
      <Heading eyebrow="Tour timings & upcoming tariff" title="Upcoming departures" text="Reporting is 3 hours before departure at Netaji Subhas Chandra Bose International Airport, Kolkata." />
      <Reveal className="sx-seasons">
        {seasons.map((s) => <div key={s.label} className="sx-card sx-season"><Sparkles /><b>{s.label}</b><span>{s.months}</span><small>{s.note}</small><strong>{s.mult === 1 ? "Standard" : s.mult > 1 ? `+${Math.round((s.mult - 1) * 100)}%` : `−${Math.round((1 - s.mult) * 100)}%`}</strong></div>)}
      </Reveal>
      <Reveal className="sx-filters">
        {[{ id: "all", name: "All" }, ...packages.map((p) => ({ id: p.id, name: p.region }))].map((f) => <button key={f.id} type="button" data-on={filter === f.id} onClick={() => setFilter(f.id)}>{f.name}</button>)}
      </Reveal>
      <Reveal className="sx-card sx-table-wrap">
        <table className="sx-table">
          <thead><tr><th>Date</th><th>Package</th><th>Departure</th><th>Seats</th><th>Tariff / person</th><th /></tr></thead>
          <tbody>
            {rows.map((d) => {
    const p = packages.find((x) => x.id === d.pkg);
    const price = Math.round(p.price * seasons[d.season].mult / 100) * 100;
    return <tr key={d.date + d.pkg}>
                  <td><Calendar />{fmtDate(d.date)}</td>
                  <td><b>{p.name}</b><small>{p.days} · {seasons[d.season].label}</small></td>
                  <td><Clock />{d.time}</td>
                  <td><span className="sx-seats" data-low={d.seats <= 4}>{d.seats <= 4 ? `Only ${d.seats} left` : `${d.seats} left`}</span></td>
                  <td><strong>{inr(price)}</strong></td>
                  <td><Button type="button" variant="travelGhost" className="sx-mini" onClick={() => onBook(d.pkg, d.date)}>Book<ArrowRight /></Button></td>
                </tr>;
  })}
          </tbody>
        </table>
      </Reveal>
    </section>;
}
const schedule = [0.96, 0.93, 0.9];
function Negotiation({ pkgId, setPkgId, onAgree }) {
  const pkg = packages.find((p) => p.id === pkgId) ?? packages[0];
  const [travelers, setTravelers] = useState(2);
  const [picked, setPicked] = useState([]);
  const [offer, setOffer] = useState("");
  const [round, setRound] = useState(0);
  const [pending, setPending] = useState(null);
  const [typing, setTyping] = useState(false);
  const [msgs, setMsgs] = useState([]);
  const [done, setDone] = useState(null);
  const endRef = useRef(null);
  const perPerson = pkg.price + addOns.filter((a) => picked.includes(a.id)).reduce((s, a) => s + a.delta, 0);
  const T = perPerson * travelers;
  const reset = () => {
    setRound(0);
    setPending(null);
    setDone(null);
    setMsgs([]);
    setOffer("");
  };
  useEffect(reset, [pkgId, travelers, picked.join(",")]);
  useEffect(() => {
    const el = endRef.current?.parentElement;
    if (el) el.scrollTop = el.scrollHeight;
  }, [msgs, typing]);
  const reply = (text, pend) => {
    setTyping(true);
    setTimeout(() => {
      setMsgs((m) => [...m, { from: "agent", text }]);
      setPending(pend);
      setTyping(false);
    }, 900);
  };
  const submit = (e) => {
    e.preventDefault();
    const o = Number(offer.replace(/[^\d]/g, ""));
    if (!o || typing || done) return;
    const r = round + 1;
    const ratio = o / T;
    setRound(r);
    setMsgs((m) => [...m, { from: "you", text: `My budget is ${inr(o)} for ${travelers} traveller(s).` }]);
    setOffer("");
    const accept2 = ratio >= 0.92 || r >= 2 && ratio >= 0.88 || r >= 3 && ratio >= 0.86;
    if (accept2) {
      setDone(o);
      reply(`Done — ${inr(o)} it is. I’ve locked that rate for you. Confirm below and I’ll hold your dates.`, null);
      return;
    }
    const counter = Math.round(T * schedule[Math.min(r - 1, 2)] / 100) * 100;
    if (ratio < 0.6) reply(`That’s well below our operating cost for ${pkg.name}, I’m afraid. The best I can start with is ${inr(counter)}.`, counter);
    else if (r >= 3) reply(`This is my final and lowest price: ${inr(counter)}. It’s already below our standard rate — I can’t go further.`, counter);
    else reply(`I’d love to make it work. Meet me closer at ${inr(counter)} and I’ll include priority seating and a free welcome kit.`, counter);
  };
  const accept = (p) => {
    setMsgs((m) => [...m, { from: "you", text: `I accept ${inr(p)}.` }]);
    setPending(null);
    setDone(p);
    reply(`Wonderful! ${inr(p)} is locked in. Confirm below to continue.`, null);
  };
  const toggle = (id) => setPicked((c) => c.includes(id) ? c.filter((x) => x !== id) : [...c, id]);
  return <section id="negotiate" className="sx-section sx-sand">
      <Heading eyebrow="Name your price" title="Make us an offer." text="Customise your package, tell our agent Aarav what you’d like to pay, and he’ll decide. Up to three rounds." />
      <div className="sx-nego">
        <Reveal className="sx-card sx-nego-setup">
          <label>Package<select value={pkgId} onChange={(e) => setPkgId(e.target.value)}>{packages.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
          <label>Travellers
            <div className="sx-stepper">
              <button type="button" aria-label="Fewer travellers" onClick={() => setTravelers(Math.max(1, travelers - 1))}><Minus /></button>
              <span><Users />{travelers}</span>
              <button type="button" aria-label="More travellers" onClick={() => setTravelers(Math.min(12, travelers + 1))}><Plus /></button>
            </div>
          </label>
          <div className="sx-addons"><small>Add-ons & savings</small>
            {addOns.map((a) => <button key={a.id} type="button" data-on={picked.includes(a.id)} onClick={() => toggle(a.id)}>
                <span>{picked.includes(a.id) ? <Check /> : a.delta > 0 ? <Plus /> : <Minus />}{a.label}</span>
                <b>{a.delta > 0 ? "+" : "−"}{inr(Math.abs(a.delta))}</b>
              </button>)}
          </div>
          <div className="sx-quote"><small>List price ({travelers} × {inr(perPerson)})</small><strong>{inr(T)}</strong></div>
        </Reveal>

        <Reveal delay={100} className="sx-card sx-chat">
          <div className="sx-chat-head"><span className="sx-avatar">A</span><div><b>Aarav · Senior travel agent</b><small>Usually replies instantly</small></div></div>
          <div className="sx-chat-log">
            <div className="sx-msg" data-from="agent">Namaste! The list price for {pkg.name} is {inr(T)}. What total would you be comfortable with?</div>
            {msgs.map((m, i) => <div key={i} className="sx-msg" data-from={m.from}>{m.text}</div>)}
            {typing && <div className="sx-msg sx-typing" data-from="agent"><i /><i /><i /></div>}
            <div ref={endRef} />
          </div>
          {done ? <div className="sx-chat-actions"><Button type="button" variant="travelPrimary" size="travelCta" onClick={() => onAgree(done)}>Lock {inr(done)} & book<ArrowRight /></Button><button type="button" className="sx-link" onClick={reset}>Start over</button></div> : <>
              {pending && !typing && <div className="sx-chat-actions"><Button type="button" variant="travelPrimary" size="travelCta" onClick={() => accept(pending)}>Accept {inr(pending)}</Button></div>}
              <form onSubmit={submit} className="sx-chat-input">
                <span>₹</span>
                <input inputMode="numeric" value={offer} onChange={(e) => setOffer(e.target.value.replace(/[^\d,]/g, ""))} placeholder={`Your offer (list ${T.toLocaleString("en-IN")})`} aria-label="Your offer in rupees" disabled={typing || round >= 3 && pending !== null} />
                <button type="submit" aria-label="Send offer" disabled={typing || round >= 3 && pending !== null}><Send /></button>
              </form>
              <small className="sx-muted sx-round">Round {Math.min(round + 1, 3)} of 3</small>
            </>}
        </Reveal>
      </div>
    </section>;
}
function About() {
  return <section id="about" className="sx-section sx-ink">
      <div className="sx-about">
        <Reveal>
          <span className="sx-eyebrow">About Foxico</span>
          <h2 className="sx-h2">Small team. Faraway places. Zero fuss.</h2>
          <p className="sx-lead">Foxico began in Kolkata with one belief — a trip should feel personal, not packaged. We design every itinerary around slow mornings, local hosts and the views people actually remember.</p>
          <p className="sx-muted">From Thailand’s temple coast to Kerala’s misty tea hills, our planners have walked every route we sell, so the surprises on your trip are the good kind.</p>

          <div className="sx-values">
            {[["Honest pricing", "No hidden fees. Negotiate openly."], ["Local hosts", "Guides and stays we know by name."], ["24×7 support", "A real person on call during your trip."]].map(([t, d]) => <div key={t}><Shield /><b>{t}</b><small>{d}</small></div>)}
          </div>
        </Reveal>
        <Reveal delay={120} className="sx-stats">
          {[["12k+", "Happy travellers"], ["4.8★", "Average rating"], ["40+", "Destinations curated"], ["9 yrs", "On the road"]].map(([n, l]) => <div key={l} className="sx-card"><strong>{n}</strong><small>{l}</small></div>)}
        </Reveal>
      </div>
    </section>;
}
export function Contact() {
  const [sent, setSent] = useState(false);
  const [f, setF] = useState({ name: "", email: "", msg: "" });
  const ok = f.name.trim() && /^\S+@\S+\.\S+$/.test(f.email) && f.msg.trim();
  return <section id="contact" className="sx-section sx-sand">
      <Heading eyebrow="Contact" title="Talk to a real human." text="Questions about visas, custom routes or group trips? We reply within a few hours." />
      <div className="sx-contact">
        <Reveal className="sx-info">
          {[[Phone, "Call / WhatsApp", "+91 98300 00000"], [Mail, "Email", "hello@foxico.travel"], [MapPin, "Office", "12 Park Street, Kolkata 700016"], [Clock, "Hours", "Mon–Sat · 10 AM – 7 PM IST"]].map(([Icon, t, v]) => {
    const I = Icon;
    return <div key={t} className="sx-card"><I /><div><small>{t}</small><b>{v}</b></div></div>;
  })}
        </Reveal>
        <Reveal delay={100} className="sx-card sx-form sx-contact-form">
          {sent ? <div className="sx-success"><span className="sx-check"><Check /></span><h3>Message sent!</h3><p className="sx-muted">Thanks {f.name.split(" ")[0]} — we’ll reply to {f.email} shortly.</p></div> : <form onSubmit={(e) => {
    e.preventDefault();
    if (ok) setSent(true);
  }} className="sx-form" noValidate>
              <label>Name<input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></label>
              <label>Email<input type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></label>
              <label className="sx-wide">Message<textarea rows={4} value={f.msg} onChange={(e) => setF({ ...f, msg: e.target.value })} /></label>
              <div className="sx-wide"><Button type="submit" variant="travelPrimary" size="travelCta" disabled={!ok}><MessageCircle />Send message</Button></div>
            </form>}
        </Reveal>
      </div>
    </section>;
}
export function Footer() {
  const [sub, setSub] = useState(false);
  return <footer className="sx-footer">
      <div className="sx-foot-grid">
        <div>
          <b className="sx-foot-brand">Foxico</b>
          <p>Find your faraway. Hand-built journeys across Asia, from Kolkata.</p>
          <div className="sx-social">{[Instagram, Facebook, Youtube].map((I, i) => <a key={i} href="#" aria-label="Social link" onClick={(e) => e.preventDefault()}><I /></a>)}</div>
        </div>
        <div><h4>Destinations</h4>{packages.map((p) => <a key={p.id} href="#packages" onClick={(e) => {
    e.preventDefault();
    scrollTo("packages");
  }}>{p.region}</a>)}</div>
        <div><h4>Tour info</h4><span>Cancellation: free up to 30 days</span><span>Passport valid 6+ months</span><span>Visa assistance included</span><span>Payment: UPI, card, EMI</span><span>Travel insurance advised</span></div>
        <div>
          <h4>Travel updates</h4>
          {sub ? <span>You’re subscribed — welcome aboard!</span> : <form className="sx-news" onSubmit={(e) => {
    e.preventDefault();
    setSub(true);
  }}><input type="email" required placeholder="Email address" aria-label="Email for newsletter" /><button type="submit" aria-label="Subscribe"><ArrowRight /></button></form>}
          <span>Licensed operator · IATA accredited</span>
        </div>
      </div>
      <div className="sx-foot-bottom"><span>© 2026 Foxico Travels. All rights reserved.</span><span>Privacy · Terms · Refund policy</span></div>
    </footer>;
}
