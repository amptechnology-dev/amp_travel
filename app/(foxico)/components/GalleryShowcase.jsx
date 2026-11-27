"use client";
import { useState } from "react";
import { Expand, Images } from "lucide-react";
import { Reveal } from "./TravelSections";
const CAPTIONS = ["Golden hour", "Local flavours", "Hidden corners", "Morning light", "Slow afternoons", "Postcard views"];
const TAPES = ["#ffd166", "#ff9fb8", "#8be9ff", "#b8f2a8", "#c4b5ff"];
const TILTS = [-2.5, 2.5, -2, 3, -3];
const vars = (o) => o;
export function GalleryShowcase({ images, name, onOpen }) {
  const [shown, setShown] = useState(5);
  return <div className="gal">
      <Reveal className="gal-bar">
        <span className="gal-count"><Images />{images.length} photos</span>
        <button type="button" className="gal-slideshow" onClick={() => onOpen(0)}>Start slideshow</button>
      </Reveal>
      <div className="gal-grid">
        {images.slice(0, shown).map((src, i) => <Reveal key={src} delay={i % 4 * 90} className={i === 0 ? "gal-cell gal-big" : "gal-cell"}>
            <button
    type="button"
    className="gal-card"
    style={vars({ "--r": `${TILTS[i % TILTS.length]}deg`, "--tape": TAPES[i % TAPES.length], "--fd": `${i * 0.8}s` })}
    onClick={() => onOpen(i)}
    aria-label={`Open photo ${i + 1} of ${name}`}
  >
              <i className="gal-tape" />
              <span className="gal-img">
                <img src={src} alt={`${name} photo ${i + 1}`} loading="lazy" />
                <span className="gal-zoom"><Expand /></span>
              </span>
              <span className="gal-cap"><b>{CAPTIONS[i % CAPTIONS.length]}</b><small>{name}</small></span>
            </button>
          </Reveal>)}
        {shown < images.length && <div className="gal-more-wrap">
    <button type="button" className="gal-more" onClick={() => setShown((s) => s + 4)}>
      Show more photos ({images.length - shown} left)
    </button>
  </div>}
      </div>
    </div>;
}
