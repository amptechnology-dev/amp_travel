"use client";
import { Check, ExternalLink, MapPin, Star } from "lucide-react";
import { Reveal } from "./TravelSections";
import { inr } from "../lib/destination-details";
const vars = (o) => o;
const tierOf = (stars) =>
  stars >= 5
    ? { label: "Luxury stay", c1: "#ffe29a", c2: "#ffb199" }
    : stars === 4
      ? { label: "Boutique stay", c1: "#a8f0ff", c2: "#b3b8ff" }
      : { label: "Great value", c1: "#c9ffb8", c2: "#fff3a3" };
const blurbOf = (h, place) =>
  h.blurb ??
  (h.stars >= 5
    ? `Our signature stay in ${place}: spacious rooms, a calm pool and attentive service. Perfect if you want the trip to feel like a treat.`
    : h.stars === 4
      ? `A charming, design-led stay in ${place} with warm hosts, great breakfasts and an easy walk to the best spots.`
      : `A clean, friendly and central base in ${place}. Everything you need for a comfortable trip, at a price that keeps more in your pocket.`);
export function HotelsShowcase({ hotels, images, place, region }) {
  return (
    <div className="hot">
      {hotels.map((h, i) => {
        const t = tierOf(h.stars);
        const url =
          h.mapUrl ??
          `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${h.name}, ${region}`)}`;
        return (
          <Reveal
            key={h.name}
            delay={i * 90}
            className={i % 2 ? "hot-row hot-flip" : "hot-row"}
          >
            <a
              className="hot-card"
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              style={vars({ "--c1": t.c1, "--c2": t.c2 })}
              aria-label={`${h.name}, open in Google Maps`}
            >
              <div className="hot-img">
                <img
                  src={h.image ?? images[(i + 1) % images.length]}
                  alt={h.name}
                  loading="lazy"
                />
                <span className="hot-tier">{t.label}</span>
                <span className="hot-pin">
                  <i />
                  <MapPin />
                </span>
                <span className="hot-hint">
                  <MapPin />
                  Open in Google Maps
                </span>
              </div>
              <div className="hot-body">
                <div className="hot-stars" aria-label={`${h.stars} star hotel`}>
                  {Array.from({ length: h.stars }, (_, s) => (
                    <Star key={s} fill="currentColor" />
                  ))}
                </div>
                <h3>{h.name}</h3>
                <p className="hot-area">
                  <MapPin />
                  {region}
                </p>
                <p className="hot-desc">{blurbOf(h, place)}</p>
                <ul className="hot-perks">
                  {h.perks.map((p) => (
                    <li key={p}>
                      <Check />
                      {p}
                    </li>
                  ))}
                </ul>
                <div className="hot-foot">
                  {h.perNight > 0 ? (
                    <div className="hot-price">
                      <small>from</small>
                      <strong>{inr(h.perNight)}</strong>
                      <small>/night</small>
                    </div>
                  ) : (
                    <span />
                  )}
                  <span className="hot-cta">
                    View on Maps
                    <ExternalLink />
                  </span>
                </div>
              </div>
            </a>
          </Reveal>
        );
      })}
    </div>
  );
}
