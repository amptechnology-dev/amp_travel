"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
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
  Twitter,
  Plus,
  Minus,
  MessageCircle,
  Sparkles,
  Info,
  X,
  Plane,
} from "lucide-react";
import { Button } from "./Button";
import { SiteHeader } from "./SiteHeader";
import {
  inr,
  fmtDate,
  minusHours,
  normalizePackage,
  normalizeDeparture,
} from "../lib/destination-details";
import {
  negotiateAction,
  enquiryAction,
  contactAction,
} from "../actions/public";

/* ---------- static UI config (display only) ---------- */
const SEASONS = [
  {
    key: "lean",
    label: "Lean season",
    months: "Nov",
    mult: 0.92,
    note: "Best deals, fewer crowds",
  },
  {
    key: "peak",
    label: "Peak season",
    months: "Dec – Jan",
    mult: 1.15,
    note: "Holidays & festive demand",
  },
  {
    key: "shoulder",
    label: "Shoulder",
    months: "Feb – Mar",
    mult: 1,
    note: "Perfect weather, standard rates",
  },
];
const SEASON_BY_KEY = Object.fromEntries(
  SEASONS.map((s, i) => [s.key, { ...s, i }]),
);
const effect = (m) =>
  m === 1
    ? "Standard rates"
    : m > 1
      ? `+${Math.round((m - 1) * 100)}%`
      : `−${Math.round((1 - m) * 100)}%`;
const KM_MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];
const SEAT_CAP = 16;
const GOOD_ICONS = [Calendar, Clock, Plane, Shield];
const DEFAULT_GOOD = [
  {
    title: "Changing your date",
    text: "One date change is allowed up to 30 days before departure, subject to availability and any seasonal price difference.",
  },
  {
    title: "Refunds",
    text: "Approved refunds return to your original payment method within 7 to 10 working days.",
  },
  {
    title: "Passport & visa",
    text: "Passport valid for 6+ months beyond your return date. We guide your visa application; approval rests with the authority.",
  },
];
const DEFAULT_CANCEL = [
  { label: "Free", days: "30+ days before" },
  { label: "25%", days: "15 – 29 days" },
  { label: "50%", days: "7 – 14 days" },
  { label: "100%", days: "Under 7 days" },
];

const scrollTo = (id) =>
  document
    .getElementById(id)
    ?.scrollIntoView({ behavior: "smooth", block: "start" });

/* ---------- shared UI ---------- */
export function Reveal({ children, delay = 0, className = "" }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setShown(true);
      return;
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.12 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div
      ref={ref}
      className={`sx-reveal ${className}`}
      data-in={shown}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}
export function Heading({ eyebrow, title, text }) {
  return (
    <Reveal className="sx-heading">
      <span className="sx-eyebrow">{eyebrow}</span>
      <h2>{title}</h2>
      {text && <p>{text}</p>}
    </Reveal>
  );
}

/* ---------- company + info content ---------- */
const makeCompany = (o) => ({
  name: o?.name || "Foxico Travels",
  address: o?.address || "",
  phone: o?.mobile || "",
  email: o?.email || "",
  hours: "Mon–Sat · 10 AM – 7 PM IST",
  reg: "Add your company registration / GST number here",
  licence: "Add your tour-operator licence / IATA number here",
});

const buildInfo = (company, pkgs) => ({
  about: {
    label: "About us",
    title: `About ${company.name}`,
    blocks: [
      {
        h: "Who we are",
        p: `${company.name} builds small-group and private journeys. Our planners walk every route before we sell it, so the surprises on your trip are the good kind.`,
      },
      {
        h: "Our promise",
        list: [
          "Honest pricing with no hidden fees",
          "Local hosts and guides we know by name",
          "A real person on call during your trip",
          "Itineraries with slow mornings, not rushed checklists",
        ],
      },
      {
        h: "Licences & registrations",
        list: [
          `Company registration: ${company.reg}`,
          `Tour operator licence: ${company.licence}`,
        ],
      },
      { h: "Find us", list: [company.address, company.hours].filter(Boolean) },
    ],
  },
  booking: {
    label: "Booking & payments",
    title: "Booking & payments",
    blocks: [
      {
        h: "How booking works",
        ol: [
          "Send an enquiry with your package and preferred date. No payment is needed to enquire.",
          "We confirm availability within 24 hours.",
          "Pay a deposit to hold your seats.",
          "Pay the balance before the payment deadline on your confirmation.",
          "Receive your e-tickets, vouchers and day-wise itinerary by email.",
        ],
      },
      {
        h: "Payment options",
        list: [
          "UPI",
          "Debit and credit cards",
          "Net banking",
          "EMI on eligible cards",
        ],
      },
      {
        h: "Payment schedule (sample)",
        table: {
          head: ["When", "Amount"],
          rows: [
            ["At confirmation", "25% deposit"],
            ["30 days before departure", "Remaining balance"],
          ],
        },
      },
      {
        h: "Taxes",
        p: "Listed prices are per person, twin-sharing, taxes included. Overseas packages may attract tax collected at source as per prevailing rules; it is shown on your invoice.",
      },
      {
        h: "Special requests",
        p: "Honeymoons, dietary needs, extra days and group bookings can be added in the special requests box when you enquire.",
      },
    ],
  },
  packages: {
    label: "Packages & inclusions",
    title: "Packages & inclusions",
    blocks: [
      {
        h: "Our packages",
        table: {
          head: ["Package", "Place", "Duration", "From / person", "Rating"],
          rows: pkgs.map((p) => [
            p.name,
            p.region,
            p.days,
            inr(p.price),
            p.rating != null ? `${p.rating.toFixed(1)} (${p.reviews})` : "—",
          ]),
        },
      },
      {
        h: "Included & not included",
        p: "Each package lists exactly what is included and what is not. Open “Know more” on a package to see it.",
      },
      {
        h: "Rooms & upgrades",
        p: "Rooms are twin-sharing by default. Upgrades and savings are listed as add-ons on each package.",
      },
    ],
  },
  pricing: {
    label: "Pricing, tariff & timings",
    title: "Pricing, tariff & timings",
    blocks: [
      {
        h: "Seasonal pricing",
        table: {
          head: ["Season", "Months", "Effect on price"],
          rows: SEASONS.map((s) => [s.label, s.months, effect(s.mult)]),
        },
      },
      {
        h: "Add-ons & savings",
        p: "Add-ons differ by package. You can pick them in the negotiation section.",
      },
      {
        h: "How negotiation works",
        list: [
          "Make an offer for the package you configured.",
          "Our agent can accept it, counter it, or decline it.",
          "You get up to three rounds.",
          "An accepted price is locked for your enquiry.",
          "Offers far below our operating cost are declined.",
        ],
      },
      {
        h: "Tour timings & reporting",
        list: [
          "Report time and airport are shown for each package and departure.",
          "Departure times for each date are in the tariff table.",
        ],
      },
      {
        h: "Children & solo travellers",
        p: "Child, infant and single-room rates are quoted on request when you send your enquiry.",
      },
    ],
  },
  cancel: {
    label: "Cancellation & refunds",
    title: "Cancellation & refunds",
    blocks: [
      {
        h: "Cancellation charges (sample)",
        table: {
          head: ["Days before departure", "Charge"],
          rows: [
            ["30 or more", "Free cancellation"],
            ["15 to 29", "25% of package cost"],
            ["7 to 14", "50% of package cost"],
            ["Under 7, or no-show", "100% of package cost"],
          ],
        },
        p: "Each package shows its own terms. The exact terms are on your booking confirmation.",
      },
      {
        h: "Changing your dates",
        p: "One date change is allowed up to 30 days before departure, subject to availability and any seasonal price difference.",
      },
      {
        h: "Refunds",
        p: "Approved refunds go back to your original payment method within 7 to 10 working days.",
      },
      {
        h: "Non-refundable items",
        list: [
          "Visa fees",
          "Insurance premiums",
          "Tickets and third-party bookings already issued",
        ],
      },
      {
        h: "If we cancel",
        p: "If we cancel a departure, you can choose a full refund or an alternative date or package.",
      },
      {
        h: "Unforeseen events",
        p: "Severe weather, strikes or government restrictions can disrupt a trip. We will rebook or offer a travel credit wherever possible.",
      },
    ],
  },
  visa: {
    label: "Visa & documents",
    title: "Visa & documents",
    blocks: [
      {
        h: "Passport",
        list: [
          "Valid for at least 6 months beyond your return date",
          "Enough blank pages for entry stamps",
        ],
      },
      {
        h: "Visa assistance",
        p: "Our team guides your application and checks your documents. Final approval rests with the embassy or immigration authority. Rules and processing times change, so apply well before you travel.",
      },
      {
        h: "Documents checklist",
        list: [
          "Passport and visa or e-visa printout",
          "Flight tickets and hotel vouchers",
          "Photo ID for domestic trips",
          "Travel insurance policy",
          "Vaccination certificates, if required for your route",
        ],
      },
    ],
  },
  safety: {
    label: "Safety, health & insurance",
    title: "Safety, health & insurance",
    blocks: [
      {
        h: "Travel insurance",
        p: "We recommend insurance for every trip. Where offered, it is listed as an add-on and covers medical costs, delays and baggage.",
      },
      {
        h: "Health",
        list: [
          "Check with your doctor before you travel",
          "Carry prescriptions and regular medicines",
          "Tell us about allergies or mobility needs in your special requests",
        ],
      },
      {
        h: "On the trip",
        list: [
          "Safety briefings before boat trips and treks",
          "Life jackets on water activities",
          "Activities may be changed or cancelled in unsafe weather",
          "A 24×7 helpline during your trip",
        ],
      },
      {
        h: "Respect local customs",
        p: "Cover shoulders and knees at temples, remove shoes where asked, and avoid single-use plastic where you can.",
      },
    ],
  },
  trip: {
    label: "Plan your trip",
    title: "Plan your trip",
    blocks: [
      {
        h: "What to pack",
        list: [
          "Light cotton clothes and one warm layer for highlands",
          "Modest outfits for temples",
          "Reef-safe sunscreen and a rain jacket",
          "A universal power adapter",
        ],
      },
      {
        h: "Money & connectivity",
        p: "Cards work in cities, but carry some local cash for villages and markets. Ask us about local SIM and eSIM options before you fly.",
      },
      { h: "Baggage", p: "Baggage limits follow your airline ticket." },
    ],
  },
  faq: {
    label: "FAQs",
    title: "Frequently asked questions",
    blocks: [
      {
        h: "Do I pay to send an enquiry?",
        p: "No. You pay a deposit only after we confirm availability.",
      },
      {
        h: "Are flights included?",
        p: "It depends on the package. Check the Included list on each package.",
      },
      {
        h: "Can I pay in instalments?",
        p: "EMI is available on eligible cards, and you can pay the deposit and balance separately.",
      },
      {
        h: "Can I customise a package?",
        p: "Yes. Use the add-ons, or tell us in the special requests box.",
      },
      {
        h: "Can I travel solo or with children?",
        p: "Yes. Ask us for single and child rates when you enquire.",
      },
      {
        h: "How does negotiation work?",
        p: "You offer a total, our agent responds, and you get up to three rounds.",
      },
      {
        h: "What if my flight is delayed?",
        p: "We adjust your transfers and day plan wherever possible.",
      },
      {
        h: "When do I get my documents?",
        p: "E-tickets, vouchers and your itinerary arrive by email before departure.",
      },
    ],
  },
  support: {
    label: "Contact & support",
    title: "Contact & support",
    blocks: [
      {
        h: "Reach us",
        list: [
          company.phone && `Call / WhatsApp: ${company.phone}`,
          company.email && `Email: ${company.email}`,
          company.address && `Office: ${company.address}`,
          `Hours: ${company.hours}`,
        ].filter(Boolean),
      },
      {
        h: "During your trip",
        p: "A real person is on call 24×7. Your confirmation email includes the helpline number.",
      },
      {
        h: "Feedback & complaints",
        p: "Write to us with your booking reference. We will acknowledge it promptly and share a resolution timeline.",
      },
    ],
  },
});

/* ---------- modal helper (focus trap + esc + scroll lock) ---------- */
function useModal(panelRef, onClose) {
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
      const first = f[0],
        last = f[f.length - 1],
        active = document.activeElement;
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
  }, [panelRef]);
}

function KnowMoreModal({ start, info: INFO, onClose }) {
  const [tab, setTab] = useState(start);
  const panelRef = useRef(null);
  const bodyRef = useRef(null);
  useModal(panelRef, onClose);
  useEffect(() => {
    bodyRef.current?.scrollTo({ top: 0 });
  }, [tab]);
  const info = INFO[tab];
  return createPortal(
    <div
      className="km-overlay"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="km"
        role="dialog"
        aria-modal="true"
        aria-labelledby="km-title"
        ref={panelRef}
        tabIndex={-1}
      >
        <header className="km-head">
          <div>
            <span className="km-eyebrow">Know more</span>
            <h2 id="km-title">{info.title}</h2>
          </div>
          <button
            type="button"
            className="km-close"
            aria-label="Close"
            onClick={onClose}
          >
            <X />
          </button>
        </header>
        <nav className="km-nav" aria-label="Topics">
          {Object.keys(INFO).map((id) => (
            <button
              key={id}
              type="button"
              aria-current={tab === id ? "true" : void 0}
              onClick={() => setTab(id)}
            >
              {INFO[id].label}
            </button>
          ))}
        </nav>
        <div className="km-body" ref={bodyRef} key={tab}>
          {info.blocks.map((b) => (
            <section key={b.h} className="km-block">
              <h3>{b.h}</h3>
              {b.p && <p>{b.p}</p>}
              {b.list && (
                <ul>
                  {b.list.map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ul>
              )}
              {b.ol && (
                <ol>
                  {b.ol.map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ol>
              )}
              {b.table && (
                <div className="km-table">
                  <table>
                    <thead>
                      <tr>
                        {b.table.head.map((h) => (
                          <th key={h}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {b.table.rows.map((r) => (
                        <tr key={r.join("|")}>
                          {r.map((c, i) => (
                            <td key={i}>{c}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          ))}
        </div>
      </div>
    </div>,
    document.body,
  );
}

export function KnowMore({
  tab = "about",
  className = "",
  office,
  packages = [],
}) {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  const info = useMemo(
    () => buildInfo(makeCompany(office), packages.map(normalizePackage)),
    [office, packages],
  );
  return (
    <>
      <button
        type="button"
        className={`sx-know ${className}`}
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
      >
        <Info aria-hidden="true" />
        Know more
      </button>
      {open && <KnowMoreModal start={tab} info={info} onClose={close} />}
    </>
  );
}

/* ---------- package modal ---------- */
const gmapsPoint = (s) =>
  `https://www.google.com/maps/search/?api=1&query=${s.lat},${s.lng}`;
const gmapsRoute = (stops) =>
  `https://www.google.com/maps/dir/${stops.map((s) => `${s.lat},${s.lng}`).join("/")}`;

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
          attribution: "© OpenStreetMap contributors",
        }).addTo(map);
        const pts = stops.map((s) => [s.lat, s.lng]);
        L.polyline(pts, {
          color: "#f2705c",
          weight: 3,
          dashArray: "6 8",
        }).addTo(map);
        stops.forEach((s, i) => {
          L.marker([s.lat, s.lng], {
            icon: L.divIcon({
              className: "km-pin",
              html: `<span>${i + 1}</span>`,
              iconSize: [32, 32],
              iconAnchor: [16, 16],
            }),
          })
            .addTo(map)
            .bindPopup(`<b>${s.name}</b><br>${s.days || ""}`);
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
  return (
    <>
      {failed ? (
        <div className="km-empty">
          <MapPin aria-hidden="true" />
          <p>
            The map could not load. Use the links below to open each place in
            Google Maps.
          </p>
        </div>
      ) : (
        <div
          className="km-map"
          ref={ref}
          role="img"
          aria-label="Map of the places on this trip"
        />
      )}
      <div className="km-stops">
        {stops.map((s, i) => (
          <a
            key={s.name + i}
            className="km-stop"
            href={gmapsPoint(s)}
            target="_blank"
            rel="noreferrer"
          >
            <span className="km-stop-n">{i + 1}</span>
            <span>
              <b>{s.name}</b>
              <small>{s.days}</small>
            </span>
            <ArrowRight aria-hidden="true" />
          </a>
        ))}
      </div>
      <a
        className="km-route"
        href={gmapsRoute(stops)}
        target="_blank"
        rel="noreferrer"
      >
        Open full route in Google Maps
        <ArrowRight aria-hidden="true" />
      </a>
    </>
  );
}

const PKG_NAV = [
  { id: "overview", label: "Overview", icon: Info },
  { id: "itinerary", label: "Day by day", icon: MapPin },
  { id: "inclusions", label: "Inclusions", icon: Check },
  { id: "dates", label: "Dates & pricing", icon: Calendar },
  { id: "policies", label: "Policies", icon: Shield },
];

function Sec({ icon: Icon, title, children }) {
  return (
    <section className="km-block">
      <h3>
        <span className="km-ico">
          <Icon aria-hidden="true" />
        </span>
        {title}
      </h3>
      {children}
    </section>
  );
}

function PackageModal({ p, deps, onBook, onClose }) {
  const [tab, setTab] = useState("overview");
  const panelRef = useRef(null);
  const bodyRef = useRef(null);
  useModal(panelRef, onClose);
  useEffect(() => {
    bodyRef.current?.scrollTo({ top: 0 });
  }, [tab]);

  const book = (date) => {
    onClose();
    setTimeout(() => onBook(p.id, date), 60);
  };
  const facts = [
    { icon: Clock, label: "Duration", value: p.days },
    ...(p.airport
      ? [{ icon: Plane, label: "Departs from", value: p.airport }]
      : []),
    ...(p.persons
      ? [
          {
            icon: Users,
            label: "Group size",
            value: `Up to ${p.persons} guests`,
          },
        ]
      : []),
    {
      icon: MapPin,
      label: "Destination",
      value: p.country ? `${p.region}, ${p.country}` : p.region,
    },
  ];
  const cancel = p.cancellation.length ? p.cancellation : DEFAULT_CANCEL;
  const good = p.goodToKnow.length ? p.goodToKnow : DEFAULT_GOOD;

  return createPortal(
    <div
      className="km-overlay"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="km"
        role="dialog"
        aria-modal="true"
        aria-labelledby="pkm-title"
        ref={panelRef}
        tabIndex={-1}
      >
        <header className="km-head">
          <div>
            <span className="km-eyebrow">
              {p.region} · {p.days}
            </span>
            <h2 id="pkm-title">{p.name}</h2>
          </div>
          <div className="km-actions">
            <button type="button" className="km-book" onClick={() => book()}>
              Book this trip
              <ArrowRight aria-hidden="true" />
            </button>
            <button
              type="button"
              className="km-close"
              aria-label="Close"
              onClick={onClose}
            >
              <X />
            </button>
          </div>
        </header>

        <nav className="km-nav" aria-label="Package details">
          {PKG_NAV.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              aria-current={tab === id ? "true" : void 0}
              onClick={() => setTab(id)}
            >
              <Icon aria-hidden="true" />
              {label}
            </button>
          ))}
        </nav>

        <div className="km-body" ref={bodyRef} key={tab}>
          {tab === "overview" && (
            <>
              <div className="km-hero">
                <img src={p.image} alt={p.name} width={1536} height={1024} />
                <div className="km-hero-meta">
                  {p.rating != null && (
                    <span>
                      <Star fill="currentColor" aria-hidden="true" />
                      {p.rating.toFixed(1)} · {p.reviews} reviews
                    </span>
                  )}
                  <strong>{inr(p.price)}</strong>
                  <small>per person</small>
                </div>
              </div>
              <div className="km-stats">
                {facts.map(({ icon: Icon, label, value }) => (
                  <div className="km-stat" key={label}>
                    <span className="km-sico">
                      <Icon aria-hidden="true" />
                    </span>
                    <div>
                      <small>{label}</small>
                      <b>{value}</b>
                    </div>
                  </div>
                ))}
              </div>
              {p.blurb && (
                <Sec icon={Info} title="About this trip">
                  <p>{p.blurb}</p>
                </Sec>
              )}
              {p.rating != null && (
                <Sec icon={Star} title="Traveller rating">
                  <div className="km-rating">
                    <strong>{p.rating.toFixed(1)}</strong>
                    <div>
                      <span className="km-stars">
                        {[1, 2, 3, 4, 5].map((n) => (
                          <Star
                            key={n}
                            fill={
                              n <= Math.round(p.rating)
                                ? "currentColor"
                                : "none"
                            }
                            aria-hidden="true"
                          />
                        ))}
                      </span>
                      <small>from {p.reviews} travellers</small>
                    </div>
                  </div>
                </Sec>
              )}
            </>
          )}

          {tab === "itinerary" && (
            <>
              {p.stops.length > 0 && (
                <Sec icon={MapPin} title="Places you'll visit">
                  <RouteMap stops={p.stops} />
                </Sec>
              )}
              <Sec icon={MapPin} title={`${p.days} in ${p.region}`}>
                {p.itinerary.length ? (
                  <ol className="km-tl">
                    {p.itinerary.map((it, i) => (
                      <li key={i}>
                        <span className="km-day">
                          <small>Day</small>
                          {it.day ?? i + 1}
                        </span>
                        <p>{it.text}</p>
                      </li>
                    ))}
                  </ol>
                ) : (
                  <div className="km-empty">
                    <MapPin aria-hidden="true" />
                    <p>The day-by-day plan will be shared when you enquire.</p>
                  </div>
                )}
              </Sec>
            </>
          )}

          {tab === "inclusions" && (
            <>
              <div className="km-two">
                {p.inclusions.length > 0 && (
                  <Sec icon={Check} title="Included">
                    <ul className="km-checks">
                      {p.inclusions.map((x) => (
                        <li key={x}>
                          <Check aria-hidden="true" />
                          {x}
                        </li>
                      ))}
                    </ul>
                  </Sec>
                )}
                {p.exclusions.length > 0 && (
                  <Sec icon={X} title="Not included">
                    <ul className="km-checks no">
                      {p.exclusions.map((x) => (
                        <li key={x}>
                          <X aria-hidden="true" />
                          {x}
                        </li>
                      ))}
                    </ul>
                  </Sec>
                )}
              </div>
              {p.addons.length > 0 && (
                <Sec icon={Plus} title="Add-ons & savings (per person)">
                  <div className="km-chips">
                    {p.addons.map((a) => (
                      <span
                        className="km-chip"
                        key={a.name}
                        data-neg={a.amount < 0}
                      >
                        {a.name}
                        <b>
                          {a.amount > 0 ? "+" : "−"}
                          {inr(Math.abs(a.amount))}
                        </b>
                      </span>
                    ))}
                  </div>
                </Sec>
              )}
            </>
          )}

          {tab === "dates" && (
            <>
              <div className="km-price">
                <div>
                  <small>Starting from</small>
                  <strong>{inr(p.price)}</strong>
                  <span>per person · twin-sharing · taxes included</span>
                </div>
                <div className="km-price-note">
                  <Plane aria-hidden="true" />
                  <span>
                    Report {p.reportHours} hours before departure
                    {p.airport ? ` at ${p.airport}` : ""}.
                  </span>
                </div>
              </div>
              {deps.length ? (
                <Sec icon={Calendar} title="Upcoming departures">
                  <div className="km-deps">
                    {deps.map((x) => {
                      const dt = new Date(x.date);
                      const wd = dt.toLocaleDateString("en-IN", {
                        weekday: "long",
                        timeZone: "UTC",
                      });
                      const low = x.seats <= 4;
                      const s =
                        SEASON_BY_KEY[x.season] ?? SEASON_BY_KEY.shoulder;
                      return (
                        <article className="km-dep" key={x.id}>
                          <div className="km-leaf">
                            <small>{KM_MONTHS[dt.getUTCMonth()]}</small>
                            <strong>{dt.getUTCDate()}</strong>
                            <em>{dt.getUTCFullYear()}</em>
                          </div>
                          <div className="km-dep-main">
                            <div className="km-dep-top">
                              <b>{wd}</b>
                              <span className="km-pill" data-s={s.i}>
                                {s.label}
                              </span>
                            </div>
                            <div className="km-times">
                              <span>
                                <Plane aria-hidden="true" />
                                Departs <b>{x.time}</b>
                              </span>
                              <span>
                                <Clock aria-hidden="true" />
                                Report by{" "}
                                <b>
                                  {x.reportTime ||
                                    minusHours(x.time, p.reportHours)}
                                </b>
                              </span>
                            </div>
                            <div className="km-dep-price">
                              <strong>{inr(x.price)}</strong>
                              <small>per person</small>
                            </div>
                          </div>
                          <div className="km-seats">
                            <div className="km-meter" aria-hidden="true">
                              <i
                                data-low={low}
                                style={{
                                  width: `${Math.min(100, (x.seats / SEAT_CAP) * 100)}%`,
                                }}
                              />
                            </div>
                            <small data-low={low}>
                              {x.seats === 0
                                ? "Sold out"
                                : low
                                  ? `Only ${x.seats} seats left`
                                  : `${x.seats} seats left`}
                            </small>
                          </div>
                          <button
                            type="button"
                            className="km-dep-btn"
                            disabled={x.seats === 0}
                            onClick={() => book(x.date.slice(0, 10))}
                          >
                            Book this date
                            <ArrowRight aria-hidden="true" />
                          </button>
                        </article>
                      );
                    })}
                  </div>
                </Sec>
              ) : (
                <Sec icon={Calendar} title="Upcoming departures">
                  <div className="km-empty">
                    <Calendar aria-hidden="true" />
                    <p>
                      No fixed departures are listed right now. Send an enquiry
                      and we will suggest dates.
                    </p>
                  </div>
                </Sec>
              )}
            </>
          )}

          {tab === "policies" && (
            <>
              <Sec icon={Shield} title="Cancellation charges">
                <div className="km-bar">
                  {cancel.map((c, i) => (
                    <div
                      className="km-seg"
                      data-t={Math.min(i, 3)}
                      key={c.label + i}
                    >
                      <i />
                      <b>{c.label}</b>
                      <small>{c.days}</small>
                    </div>
                  ))}
                </div>
                <p className="km-note">
                  Charges are a share of the package cost, counted back from the
                  departure date. The exact terms are on your booking
                  confirmation.
                </p>
              </Sec>
              <Sec icon={Info} title="Good to know">
                <div className="km-rows">
                  {good.map((g, i) => {
                    const Icon = GOOD_ICONS[i % GOOD_ICONS.length];
                    return (
                      <div className="km-row" key={g.title}>
                        <span className="km-sico">
                          <Icon aria-hidden="true" />
                        </span>
                        <div>
                          <h4>{g.title}</h4>
                          <p>{g.text}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </Sec>
            </>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}

function PackageKnowMore({ p, deps, onBook }) {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  return (
    <>
      <button
        type="button"
        className="sx-know sx-know-card"
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
      >
        <Info aria-hidden="true" />
        Know more
      </button>
      {open && (
        <PackageModal p={p} deps={deps} onBook={onBook} onClose={close} />
      )}
    </>
  );
}

/* ---------- main ---------- */
export function TravelSections({ packages = [], departures = [], site = {} }) {
  const pkgs = useMemo(() => packages.map(normalizePackage), [packages]);
  const deps = useMemo(
    () => departures.filter((d) => d.package).map(normalizeDeparture),
    [departures],
  );
  const company = makeCompany(site.office);

  const [pkgId, setPkgId] = useState(pkgs[0]?.id ?? "");
  const [date, setDate] = useState("");
  const [agreed, setAgreed] = useState(null);

  const changePkg = (id) => {
    setPkgId(id);
    setAgreed(null);
  };
  const choose = (id, d) => {
    setPkgId(id);
    if (d) setDate(d);
    setAgreed(null);
    scrollTo("booking");
  };

  const hasPkgs = pkgs.length > 0;
  return (
    <div className="sx-root">
      <SiteHeader brand={site.office?.name || "Foxico"} />
      {hasPkgs && (
        <>
          <Booking
            pkgs={pkgs}
            deps={deps}
            pkgId={pkgId}
            onPkgChange={changePkg}
            date={date}
            setDate={setDate}
            agreed={agreed}
          />
          <Packages pkgs={pkgs} deps={deps} onBook={choose} />
          <Tariff pkgs={pkgs} deps={deps} onBook={choose} />
          <Negotiation
            pkgs={pkgs}
            pkgId={pkgId}
            onPkgChange={changePkg}
            onAgree={(p) => {
              setAgreed(p);
              scrollTo("booking");
            }}
          />
        </>
      )}
      <About about={site.about} counters={site.counters} company={company} />
      <Contact office={site.office} />
      <Footer office={site.office} social={site.social} places={site.places} />
    </div>
  );
}

function Booking({ pkgs, deps, pkgId, onPkgChange, date, setDate, agreed }) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    travelers: 2,
    note: "",
  });
  const [errors, setErrors] = useState({});
  const [ref, setRef] = useState(null);
  const [sending, setSending] = useState(false);
  const [failed, setFailed] = useState(false);
  const [today, setToday] = useState("");
  useEffect(() => setToday(new Date().toISOString().slice(0, 10)), []);

  const pkg = pkgs.find((p) => p.id === pkgId) ?? pkgs[0];
  // user ne je date pick korse seta kono departure er sathe mille departure id jabe
  const dep = deps.find(
    (d) => d.pkgId === pkg.id && d.date.slice(0, 10) === date,
  );
  const unit = dep?.price ?? pkg.price; // backend o ei hisab e total banay
  const total = agreed ?? unit * form.travelers;

  const submit = async (e) => {
    e.preventDefault();
    const er = {};
    if (form.name.trim().length < 2) er.name = "Please enter your name";
    if (!/^\S+@\S+\.\S+$/.test(form.email)) er.email = "Enter a valid email";
    if (form.phone.replace(/\D/g, "").length < 10)
      er.phone = "Enter a 10-digit phone number";
    if (!date) er.date = "Pick a travel date";
    setErrors(er);
    if (Object.keys(er).length) return;

    setSending(true);
    setFailed(false);
    const res = await enquiryAction({
      name: form.name.trim(),
      email: form.email.trim(),
      mobile: form.phone.trim(),
      package: pkg.id,
      departure: dep?.id,
      departDate: date,
      person: form.travelers,
      special_requests: form.note.trim(),
      ...(agreed ? { offered_price: agreed } : {}),
    });
    setSending(false);
    if (res.success)
      setRef(
        "FX-" +
          String(res.id ?? "")
            .slice(-6)
            .toUpperCase(),
      );
    else setFailed(true);
  };

  return (
    <section id="booking" className="sx-section sx-ink">
      <Heading
        eyebrow="Enquiry & booking"
        title="Hold your dates. Plan the rest later."
        text="Send an enquiry with your preferred date — our travel desk confirms availability within 24 hours. No payment needed now."
      />
      <Reveal className="sx-card sx-booking">
        {ref ? (
          <div className="sx-success">
            <span className="sx-check">
              <Check />
            </span>
            <h3>Enquiry received, {form.name.split(" ")[0]}!</h3>
            <p>
              Reference <b>{ref}</b> · {pkg.name} · {fmtDate(date)} ·{" "}
              {form.travelers} traveller(s) · {inr(total)}
            </p>
            <p className="sx-muted">
              We’ll email {form.email} and call {form.phone} within 24 hours.
            </p>
            <Button
              type="button"
              variant="travelPrimary"
              size="travelCta"
              onClick={() => {
                setRef(null);
                setForm({
                  name: "",
                  email: "",
                  phone: "",
                  travelers: 2,
                  note: "",
                });
              }}
            >
              New enquiry
            </Button>
          </div>
        ) : (
          <form onSubmit={submit} noValidate className="sx-form">
            <label>
              Full name
              <input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Anney Sen"
              />
              {errors.name && <em>{errors.name}</em>}
            </label>
            <label>
              Email
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="you@email.com"
              />
              {errors.email && <em>{errors.email}</em>}
            </label>
            <label>
              Phone
              <input
                inputMode="tel"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="98765 43210"
              />
              {errors.phone && <em>{errors.phone}</em>}
            </label>
            <label>
              Package
              <select
                value={pkg.id}
                onChange={(e) => onPkgChange(e.target.value)}
              >
                {pkgs.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} — {inr(p.price)}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Travel date
              <input
                type="date"
                min={today}
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
              {errors.date && <em>{errors.date}</em>}
            </label>
            <label>
              Travellers
              <div className="sx-stepper">
                <button
                  type="button"
                  aria-label="Fewer travellers"
                  onClick={() =>
                    setForm({
                      ...form,
                      travelers: Math.max(1, form.travelers - 1),
                    })
                  }
                >
                  <Minus />
                </button>
                <span>{form.travelers}</span>
                <button
                  type="button"
                  aria-label="More travellers"
                  onClick={() =>
                    setForm({
                      ...form,
                      travelers: Math.min(12, form.travelers + 1),
                    })
                  }
                >
                  <Plus />
                </button>
              </div>
            </label>
            <label className="sx-wide">
              Special requests
              <textarea
                rows={3}
                value={form.note}
                onChange={(e) => setForm({ ...form, note: e.target.value })}
                placeholder="Honeymoon, dietary needs, extra days…"
              />
            </label>
            <div className="sx-wide sx-total">
              <div>
                <small>{agreed ? "Negotiated total" : "Estimated total"}</small>
                <strong>{inr(total)}</strong>
              </div>
              <Button
                type="submit"
                variant="travelPrimary"
                size="travelCta"
                disabled={sending}
              >
                {sending ? "Sending…" : "Send enquiry"}
                <ArrowRight />
              </Button>
            </div>
            {failed && (
              <em className="sx-wide">
                Something went wrong. Please try again.
              </em>
            )}
          </form>
        )}
      </Reveal>
    </section>
  );
}

function Stars({ value }) {
  return (
    <span className="sx-stars" aria-label={`${value} out of 5`}>
      <Star fill="currentColor" />
      {value.toFixed(1)}
    </span>
  );
}

function Packages({ pkgs, deps, onBook }) {
  const trackRef = useRef(null);
  const slide = (dir) => {
    const el = trackRef.current;
    if (!el) return;
    const card = el.querySelector(".sx-pkg");
    el.scrollBy({
      left: dir * ((card?.offsetWidth ?? 340) + 24),
      behavior: "smooth",
    });
  };
  return (
    <section id="packages" className="sx-section sx-sand">
      <Heading
        eyebrow="Packages"
        title="Our journeys, priced honestly."
        text="Per-person prices, twin-sharing, taxes included. Add-ons and group discounts available."
      />
      <div className="pk-slider">
        <button
          type="button"
          className="pk-arrow pk-prev"
          aria-label="Previous packages"
          onClick={() => slide(-1)}
        >
          <ArrowLeft aria-hidden="true" />
        </button>
        <div className="pk-track" ref={trackRef}>
          {pkgs.map((p, i) => (
            <Reveal key={p.id} delay={i * 70} className="sx-pkg">
              <div className="sx-pkg-img">
                <img
                  src={p.image}
                  alt={p.name}
                  loading="lazy"
                  width={1536}
                  height={1024}
                />
                <span className="sx-chip">{p.days}</span>
              </div>
              <div className="sx-pkg-body">
                <div className="sx-row">
                  {p.rating != null ? <Stars value={p.rating} /> : <span />}
                  {p.rating != null && <small>{p.reviews} reviews</small>}
                </div>
                <h3>{p.name}</h3>
                <p className="sx-muted">
                  <MapPin />
                  {p.region}
                </p>
                <p>{p.blurb}</p>
                <ul>
                  {p.highlights.map((x) => (
                    <li key={x}>
                      <Check />
                      {x}
                    </li>
                  ))}
                </ul>
                <PackageKnowMore
                  p={p}
                  deps={deps.filter((d) => d.pkgId === p.id)}
                  onBook={onBook}
                />
                <div className="sx-row sx-pkg-foot">
                  <div>
                    <small>from</small>
                    <strong>{inr(p.price)}</strong>
                    <small> /person</small>
                  </div>
                  <Button
                    type="button"
                    variant="travelPrimary"
                    size="travelCta"
                    onClick={() => onBook(p.id)}
                  >
                    Book
                    <ArrowRight />
                  </Button>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
        <button
          type="button"
          className="pk-arrow pk-next"
          aria-label="Next packages"
          onClick={() => slide(1)}
        >
          <ArrowRight aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}

function Tariff({ pkgs, deps, onBook }) {
  const [filter, setFilter] = useState("all");
  const places = [...new Set(pkgs.map((p) => p.region))];
  const rows = deps.filter((d) => filter === "all" || d.place === filter);
  return (
    <section id="tariff" className="sx-section sx-ink">
      <Heading
        eyebrow="Tour timings & upcoming tariff"
        title="Upcoming departures"
        text="Reporting time and airport are shown in each package. Tariff below is per person."
      />
      <Reveal className="sx-seasons">
        {SEASONS.map((s) => (
          <div key={s.label} className="sx-card sx-season">
            <Sparkles />
            <b>{s.label}</b>
            <span>{s.months}</span>
            <small>{s.note}</small>
            <strong>{s.mult === 1 ? "Standard" : effect(s.mult)}</strong>
          </div>
        ))}
      </Reveal>
      <Reveal className="sx-filters">
        {["all", ...places].map((f) => (
          <button
            key={f}
            type="button"
            data-on={filter === f}
            onClick={() => setFilter(f)}
          >
            {f === "all" ? "All" : f}
          </button>
        ))}
      </Reveal>
      <Reveal className="sx-card sx-table-wrap">
        {rows.length === 0 ? (
          <p className="sx-muted">No upcoming departures right now.</p>
        ) : (
          <table className="sx-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Package</th>
                <th>Departure</th>
                <th>Seats</th>
                <th>Tariff / person</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {rows.map((d) => {
                const p = pkgs.find((x) => x.id === d.pkgId);
                if (!p) return null;
                const s = SEASON_BY_KEY[d.season] ?? SEASON_BY_KEY.shoulder;
                return (
                  <tr key={d.id}>
                    <td>
                      <Calendar />
                      {fmtDate(d.date)}
                    </td>
                    <td>
                      <b>{p.name}</b>
                      <small>
                        {p.days} · {s.label}
                      </small>
                    </td>
                    <td>
                      <Clock />
                      {d.time}
                    </td>
                    <td>
                      <span className="sx-seats" data-low={d.seats <= 4}>
                        {d.seats === 0
                          ? "Sold out"
                          : d.seats <= 4
                            ? `Only ${d.seats} left`
                            : `${d.seats} left`}
                      </span>
                    </td>
                    <td>
                      <strong>{inr(d.price)}</strong>
                    </td>
                    <td>
                      <Button
                        type="button"
                        variant="travelGhost"
                        className="sx-mini"
                        disabled={d.seats === 0}
                        onClick={() => onBook(d.pkgId, d.date.slice(0, 10))}
                      >
                        Book
                        <ArrowRight />
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </Reveal>
    </section>
  );
}

function Negotiation({ pkgs, pkgId, onPkgChange, onAgree }) {
  const pkg = pkgs.find((p) => p.id === pkgId) ?? pkgs[0];
  const extras = pkg.addons.map((a) => ({
    id: a.name,
    label: a.name,
    delta: a.amount,
  }));
  const canNegotiate = !!pkg.negotiation?.enabled;

  const [travelers, setTravelers] = useState(2);
  const [picked, setPicked] = useState([]);
  const [offer, setOffer] = useState("");
  const [round, setRound] = useState(0);
  const [pending, setPending] = useState(null);
  const [typing, setTyping] = useState(false);
  const [msgs, setMsgs] = useState([]);
  const [done, setDone] = useState(null);
  const endRef = useRef(null);

  const perPerson =
    pkg.price +
    extras
      .filter((a) => picked.includes(a.id))
      .reduce((s, a) => s + a.delta, 0);
  const T = perPerson * travelers;

  const reset = () => {
    setRound(0);
    setPending(null);
    setDone(null);
    setMsgs([]);
    setOffer("");
  };
  useEffect(() => setPicked([]), [pkg.id]);
  useEffect(reset, [pkg.id, travelers, picked.join(",")]);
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

  const submit = async (e) => {
    e.preventDefault();
    const o = Number(offer.replace(/[^\d]/g, ""));
    if (!o || typing || done) return;

    const r = round + 1;
    setRound(r);
    setMsgs((m) => [
      ...m,
      {
        from: "you",
        text: `My budget is ${inr(o)} for ${travelers} traveller(s).`,
      },
    ]);
    setOffer("");
    setTyping(true);

    const res = await negotiateAction({
      packageId: pkg.id,
      travellers: travelers,
      addons: picked,
      offer: o,
      round: r,
    });

    if (!res.ok) {
      setTyping(false);
      setRound(r - 1);
      setMsgs((m) => [
        ...m,
        {
          from: "agent",
          text: "Sorry, something went wrong. Please try again.",
        },
      ]);
      return;
    }
    if (res.status === "accepted") {
      setDone(res.price);
      reply(
        `Done — ${inr(res.price)} it is. I’ve locked that rate for you. Confirm below and I’ll hold your dates.`,
        null,
      );
    } else if (res.status === "counter") {
      reply(
        `I’d love to make it work. Meet me closer at ${inr(res.price)} and I’ll include priority seating and a free welcome kit.`,
        res.price,
      );
    } else {
      reply(
        `This is my final and lowest price: ${inr(res.price)}. I can’t go further.`,
        res.price,
      );
    }
  };

  const accept = (p) => {
    setMsgs((m) => [...m, { from: "you", text: `I accept ${inr(p)}.` }]);
    setPending(null);
    setDone(p);
    reply(
      `Wonderful! ${inr(p)} is locked in. Confirm below to continue.`,
      null,
    );
  };
  const toggle = (id) =>
    setPicked((c) => (c.includes(id) ? c.filter((x) => x !== id) : [...c, id]));

  return (
    <section id="negotiate" className="sx-section sx-sand">
      <Heading
        eyebrow="Name your price"
        title="Make us an offer."
        text="Customise your package, tell our agent Aarav what you’d like to pay, and he’ll decide. Up to three rounds."
      />
      <div className="sx-nego">
        <Reveal className="sx-card sx-nego-setup">
          <label>
            Package
            <select
              value={pkg.id}
              onChange={(e) => onPkgChange(e.target.value)}
            >
              {pkgs.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Travellers
            <div className="sx-stepper">
              <button
                type="button"
                aria-label="Fewer travellers"
                onClick={() => setTravelers(Math.max(1, travelers - 1))}
              >
                <Minus />
              </button>
              <span>
                <Users />
                {travelers}
              </span>
              <button
                type="button"
                aria-label="More travellers"
                onClick={() => setTravelers(Math.min(12, travelers + 1))}
              >
                <Plus />
              </button>
            </div>
          </label>
          {extras.length > 0 && (
            <div className="sx-addons">
              <small>Add-ons & savings</small>
              {extras.map((a) => (
                <button
                  key={a.id}
                  type="button"
                  data-on={picked.includes(a.id)}
                  onClick={() => toggle(a.id)}
                >
                  <span>
                    {picked.includes(a.id) ? (
                      <Check />
                    ) : a.delta > 0 ? (
                      <Plus />
                    ) : (
                      <Minus />
                    )}
                    {a.label}
                  </span>
                  <b>
                    {a.delta > 0 ? "+" : "−"}
                    {inr(Math.abs(a.delta))}
                  </b>
                </button>
              ))}
            </div>
          )}
          <div className="sx-quote">
            <small>
              List price ({travelers} × {inr(perPerson)})
            </small>
            <strong>{inr(T)}</strong>
          </div>
        </Reveal>

        {canNegotiate ? (
          <Reveal delay={100} className="sx-card sx-chat">
            <div className="sx-chat-head">
              <span className="sx-avatar">A</span>
              <div>
                <b>Aarav · Senior travel agent</b>
                <small>Usually replies instantly</small>
              </div>
            </div>
            <div className="sx-chat-log">
              <div className="sx-msg" data-from="agent">
                Namaste! The list price for {pkg.name} is {inr(T)}. What total
                would you be comfortable with?
              </div>
              {msgs.map((m, i) => (
                <div key={i} className="sx-msg" data-from={m.from}>
                  {m.text}
                </div>
              ))}
              {typing && (
                <div className="sx-msg sx-typing" data-from="agent">
                  <i />
                  <i />
                  <i />
                </div>
              )}
              <div ref={endRef} />
            </div>
            {done ? (
              <div className="sx-chat-actions">
                <Button
                  type="button"
                  variant="travelPrimary"
                  size="travelCta"
                  onClick={() => onAgree(done)}
                >
                  Lock {inr(done)} & book
                  <ArrowRight />
                </Button>
                <button type="button" className="sx-link" onClick={reset}>
                  Start over
                </button>
              </div>
            ) : (
              <>
                {pending && !typing && (
                  <div className="sx-chat-actions">
                    <Button
                      type="button"
                      variant="travelPrimary"
                      size="travelCta"
                      onClick={() => accept(pending)}
                    >
                      Accept {inr(pending)}
                    </Button>
                  </div>
                )}
                <form onSubmit={submit} className="sx-chat-input">
                  <span>₹</span>
                  <input
                    inputMode="numeric"
                    value={offer}
                    onChange={(e) =>
                      setOffer(e.target.value.replace(/[^\d,]/g, ""))
                    }
                    placeholder={`Your offer (list ${T.toLocaleString("en-IN")})`}
                    aria-label="Your offer in rupees"
                    disabled={typing || (round >= 3 && pending !== null)}
                  />
                  <button
                    type="submit"
                    aria-label="Send offer"
                    disabled={typing || (round >= 3 && pending !== null)}
                  >
                    <Send />
                  </button>
                </form>
                <small className="sx-muted sx-round">
                  Round {Math.min(round + 1, 3)} of 3
                </small>
              </>
            )}
          </Reveal>
        ) : (
          <Reveal delay={100} className="sx-card">
            <p className="sx-lead">
              Negotiation isn’t open for this package, but you can still
              customise it and send an enquiry.
            </p>
            <Button
              type="button"
              variant="travelPrimary"
              size="travelCta"
              onClick={() => onAgree(T)}
            >
              Use {inr(T)} & book
              <ArrowRight />
            </Button>
          </Reveal>
        )}
      </div>
    </section>
  );
}

function About({ about, counters = [], company }) {
  const paras = (about?.description || "").split(/\n+/).filter(Boolean);
  return (
    <section id="about" className="sx-section sx-ink">
      <div className="sx-about">
        <Reveal>
          <span className="sx-eyebrow">About {company.name}</span>
          <h2 className="sx-h2">Small team. Faraway places. Zero fuss.</h2>
          {paras.length ? (
            paras.map((p, i) => (
              <p key={i} className={i === 0 ? "sx-lead" : "sx-muted"}>
                {p}
              </p>
            ))
          ) : (
            <p className="sx-lead">
              We design every itinerary around slow mornings, local hosts and
              the views people actually remember.
            </p>
          )}

          <div className="sx-values">
            {[
              ["Honest pricing", "No hidden fees. Negotiate openly."],
              ["Local hosts", "Guides and stays we know by name."],
              ["24×7 support", "A real person on call during your trip."],
            ].map(([t, d]) => (
              <div key={t}>
                <Shield />
                <b>{t}</b>
                <small>{d}</small>
              </div>
            ))}
          </div>
        </Reveal>
        {counters.length > 0 && (
          <Reveal delay={120} className="sx-stats">
            {counters.map((c) => (
              <div key={c._id ?? c.text} className="sx-card">
                <strong>{c.value}</strong>
                <small>{c.text}</small>
              </div>
            ))}
          </Reveal>
        )}
      </div>
    </section>
  );
}

export function Contact({ office }) {
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [failed, setFailed] = useState(false);
  const [f, setF] = useState({ name: "", email: "", phone: "", msg: "" });
  const ok =
    f.name.trim() &&
    /^\S+@\S+\.\S+$/.test(f.email) &&
    f.phone.replace(/\D/g, "").length >= 10 &&
    f.msg.trim();

  const send = async (e) => {
    e.preventDefault();
    if (!ok || sending) return;
    setSending(true);
    setFailed(false);
    const res = await contactAction({
      name: f.name.trim(),
      email: f.email.trim(),
      phone: f.phone.trim(),
      message: f.msg.trim(),
    });
    setSending(false);
    if (res.success) setSent(true);
    else setFailed(true);
  };

  const cards = [
    [Phone, "Call / WhatsApp", office?.mobile],
    [Mail, "Email", office?.email],
    [MapPin, "Office", office?.address],
    [Clock, "Hours", "Mon–Sat · 10 AM – 7 PM IST"],
  ].filter(([, , v]) => v);

  return (
    <section id="contact" className="sx-section sx-sand">
      <Heading
        eyebrow="Contact"
        title="Talk to a real human."
        text="Questions about visas, custom routes or group trips? We reply within a few hours."
      />
      <div className="sx-contact">
        <Reveal className="sx-info">
          {cards.map(([Icon, t, v]) => {
            const I = Icon;
            return (
              <div key={t} className="sx-card">
                <I />
                <div>
                  <small>{t}</small>
                  <b>{v}</b>
                </div>
              </div>
            );
          })}
        </Reveal>
        <Reveal delay={100} className="sx-card sx-form sx-contact-form">
          {sent ? (
            <div className="sx-success">
              <span className="sx-check">
                <Check />
              </span>
              <h3>Message sent!</h3>
              <p className="sx-muted">
                Thanks {f.name.split(" ")[0]} — we’ll reply to {f.email}{" "}
                shortly.
              </p>
            </div>
          ) : (
            <form onSubmit={send} className="sx-form" noValidate>
              <label>
                Name
                <input
                  value={f.name}
                  onChange={(e) => setF({ ...f, name: e.target.value })}
                />
              </label>
              <label>
                Email
                <input
                  type="email"
                  value={f.email}
                  onChange={(e) => setF({ ...f, email: e.target.value })}
                />
              </label>
              <label className="sx-wide">
                Phone
                <input
                  inputMode="tel"
                  value={f.phone}
                  onChange={(e) => setF({ ...f, phone: e.target.value })}
                />
              </label>
              <label className="sx-wide">
                Message
                <textarea
                  rows={4}
                  value={f.msg}
                  onChange={(e) => setF({ ...f, msg: e.target.value })}
                />
              </label>
              <div className="sx-wide">
                <Button
                  type="submit"
                  variant="travelPrimary"
                  size="travelCta"
                  disabled={!ok || sending}
                >
                  <MessageCircle />
                  {sending ? "Sending…" : "Send message"}
                </Button>
              </div>
              {failed && (
                <em className="sx-wide">
                  Something went wrong. Please try again.
                </em>
              )}
            </form>
          )}
        </Reveal>
      </div>
    </section>
  );
}

export function Footer({ office, social, places = [] }) {
  const [sub, setSub] = useState(false);
  const brand = office?.name || "Foxico";
  const links = [
    [Instagram, social?.instagram],
    [Facebook, social?.facebook],
    [Youtube, social?.youtube],
    [Twitter, social?.twitter],
  ].filter(([, url]) => url);
  return (
    <footer className="sx-footer">
      <div className="sx-foot-grid">
        <div>
          <b className="sx-foot-brand">{brand}</b>
          <p>
            Find your faraway. Hand-built journeys, planned by people who have
            been there.
          </p>
          {links.length > 0 && (
            <div className="sx-social">
              {links.map(([I, url], i) => (
                <a
                  key={i}
                  href={url}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Social link"
                >
                  <I />
                </a>
              ))}
            </div>
          )}
        </div>
        <div>
          <h4>Destinations</h4>
          {places.map((pl) => (
            <a
              key={pl}
              href="#packages"
              onClick={(e) => {
                e.preventDefault();
                scrollTo("packages");
              }}
            >
              {pl}
            </a>
          ))}
        </div>
        <div>
          <h4>Tour info</h4>
          <span>Cancellation: free up to 30 days</span>
          <span>Passport valid 6+ months</span>
          <span>Visa assistance included</span>
          <span>Payment: UPI, card, EMI</span>
          <span>Travel insurance advised</span>
        </div>
        <div>
          <h4>Travel updates</h4>
          {sub ? (
            <span>You’re subscribed — welcome aboard!</span>
          ) : (
            <form
              className="sx-news"
              onSubmit={(e) => {
                e.preventDefault();
                setSub(true);
              }}
            >
              <input
                type="email"
                required
                placeholder="Email address"
                aria-label="Email for newsletter"
              />
              <button type="submit" aria-label="Subscribe">
                <ArrowRight />
              </button>
            </form>
          )}
          <span>Licensed operator · IATA accredited</span>
        </div>
      </div>
      <div className="sx-foot-bottom">
        <span>
          © {new Date().getFullYear()} {brand}. All rights reserved.
        </span>
        <span>Privacy · Terms · Refund policy</span>
      </div>
    </footer>
  );
}
