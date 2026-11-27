"use client";
import { useEffect, useState } from "react";
import {
  Anchor,
  Bell,
  ChevronLeft,
  ChevronRight,
  Cloud,
  Coffee,
  Fish,
  Flame,
  Footprints,
  Heart,
  Landmark,
  Leaf,
  Mountain,
  Music,
  Music2,
  Music3,
  Pause,
  PartyPopper,
  Play,
  Sailboat,
  Sparkles,
  Star,
  Sun,
  Sunrise,
  TreePine,
  Utensils,
  Waves,
} from "lucide-react";
const kindOf = (t) => {
  const s = t.toLowerCase();
  if (/music|dance|folk|show/.test(s)) return "music";
  if (/cook|tea|spice|food|market|bazaar|dinner|crawl|street/.test(s))
    return "food";
  if (/cruise|boat|backwater|snorkel|island|safari/.test(s)) return "wave";
  if (/temple|monastery|fort|palace|landmark|shrine|heritage/.test(s))
    return "temple";
  if (/walk|trek|hike|nature/.test(s)) return "walk";
  if (/sunrise|sunset|yoga|viewpoint|bonfire|photograph|session|drive/.test(s))
    return "sun";
  return "sparkle";
};
const ICONS = {
  walk: [Footprints, Mountain, Leaf, TreePine],
  wave: [Waves, Sailboat, Fish, Anchor],
  food: [Coffee, Flame, Utensils, Leaf],
  temple: [Landmark, Sparkles, Bell, Star],
  sun: [Sun, Sunrise, Sparkles, Cloud],
  music: [Music, Music2, Music3, Sparkles],
  sparkle: [Sparkles, Star, PartyPopper, Heart],
};
function KindIcon({ kind, n = 0 }) {
  const Icon = ICONS[kind][n % ICONS[kind].length];
  return <Icon />;
}
const PALETTES = [
  ["#ffe29a", "#ff9fb8"],
  ["#a8f0ff", "#b3b8ff"],
  ["#c9ffb8", "#fff3a3"],
  ["#ffc9f4", "#ffb199"],
  ["#c4b5ff", "#8be9ff"],
];
const vars = (o) => o;
export function ActivitiesShowcase({ activities, images }) {
  const [i, setI] = useState(0);
  const [hover, setHover] = useState(false);
  const [manual, setManual] = useState(false);
  const paused = hover || manual;
  const n = activities.length;
  useEffect(() => {
    if (paused || n < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => setI((x) => (x + 1) % n), 5500);
    return () => clearTimeout(t);
  }, [i, paused, n]);
  const a = activities[i];
  const kind = kindOf(a.title);
  const step = (d) => setI((x) => (x + d + n) % n);
  return (
    <div
      className="act"
      style={vars({ "--c1": PALETTES[i % 5][0], "--c2": PALETTES[i % 5][1] })}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      <div className="act-tabs" role="tablist" aria-label="Activities">
        {activities.map((x, idx) => (
          <button
            key={x.title}
            type="button"
            role="tab"
            aria-selected={idx === i}
            data-on={idx === i}
            className="act-tab"
            style={vars({
              "--c1": PALETTES[idx % 5][0],
              "--c2": PALETTES[idx % 5][1],
            })}
            onClick={() => setI(idx)}
          >
            <span className="act-tab-emoji">
              <KindIcon kind={kindOf(x.title)} />
            </span>
            <span>{x.title}</span>
            {idx === i && (
              <i
                className="act-prog"
                style={{ animationPlayState: paused ? "paused" : "running" }}
              />
            )}
          </button>
        ))}
      </div>

      <div className="act-stage" key={i} data-kind={kind}>
        <div className="act-blob" />
        <div className="act-blob act-blob-2" />
        <div className="act-photo-wrap">
          {kind === "sun" && <div className="act-sunrays" />}
          <div className="act-photo">
            <img src={images[i % images.length]} alt={a.title} />
            {kind === "wave" && <div className="act-waves" />}
          </div>
          {kind === "temple" && (
            <div className="act-rings">
              <i />
              <i />
              <i />
            </div>
          )}
          <div className="act-fx" aria-hidden="true">
            {Array.from({ length: 8 }, (_, p) => (
              <span
                key={p}
                style={vars({
                  "--x": `${((p * 37) % 84) + 4}%`,
                  "--y": `${((p * 53) % 76) + 6}%`,
                  "--d": `${p * 0.55}s`,
                  "--s": 22 + (p % 3) * 8,
                })}
              >
                <KindIcon kind={kind} n={p} />
              </span>
            ))}
          </div>
        </div>

        <div className="act-info">
          <span className="act-step">
            ACTIVITY {String(i + 1).padStart(2, "0")} /{" "}
            {String(n).padStart(2, "0")}
          </span>
          <h3>{a.title}</h3>
          <p>{a.text}</p>
          <div className="act-controls">
            <button
              type="button"
              aria-label="Previous activity"
              onClick={() => step(-1)}
            >
              <ChevronLeft />
            </button>
            <button
              type="button"
              aria-label={manual ? "Play" : "Pause"}
              onClick={() => setManual((m) => !m)}
            >
              {manual ? <Play /> : <Pause />}
            </button>
            <button
              type="button"
              aria-label="Next activity"
              onClick={() => step(1)}
            >
              <ChevronRight />
            </button>
            <div className="act-dots">
              {activities.map((x, d) => (
                <i key={x.title} data-on={d === i} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
