"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Bookmark, Search } from "lucide-react";
import { Button } from "./Button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "./Dialog";
import { TravelSections } from "./TravelSections";
import { CardOverlay, CardMore } from "./CardOverlay";

// FIX: kom package thakle infinite loop (3 copy) off thakbe
const LOOP_MIN = 4;

export default function DestinationExplorer(props) {
  if (!props.destinations.length) {
    return (
      <div className="sx-root sx-ink dp-missing">
        <h1>No packages available yet.</h1>
      </div>
    );
  }
  return <Explorer {...props} />;
}

function Explorer({
  destinations: allDestinations,
  zones,
  packages = [],
  departures = [],
  site = {},
}) {
  const [pos, setPos] = useState(0);
  const [snapping, setSnapping] = useState(false);
  const [zone, setZone] = useState(zones[0]);
  const [hover, setHover] = useState(false);
  const destinations = useMemo(
    () => allDestinations.filter((d) => d.zone === zone),
    [allDestinations, zone],
  );
  const count = destinations.length;
  const countRef = useRef(count);
  countRef.current = count;
  // FIX: loop kon obosthay cholbe
  const loop = count >= LOOP_MIN;
  const loopRef = useRef(loop);
  loopRef.current = loop;
  const activeIndex = ((pos % count) + count) % count;
  // FIX: loop off hole 0..count-1 er moddhe clamp hobe
  const step = useCallback(
    (d) =>
      setPos((p) =>
        loopRef.current
          ? Math.max(-countRef.current, Math.min(2 * countRef.current - 1, p + d))
          : Math.max(0, Math.min(countRef.current - 1, p + d)),
      ),
    [],
  );
  const changeZone = (next) => {
    setZone(next);
    setPos(0);
    setMenu(null);
  };
  const zoneIndex = zones.indexOf(zone);
  const [zoneSeen, setZoneSeen] = useState(false);
  const regionTouch = useRef(null);
  const shiftZone = (d) => {
    setZoneSeen(true);
    changeZone(zones[(zoneIndex + d + zones.length) % zones.length]);
  };
  const [bookmarked, setBookmarked] = useState(() => new Set());
  const [menu, setMenu] = useState(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const pointerStart = useRef(null);
  const shellRef = useRef(null);
  const stageRef = useRef(null);
  const suppressClick = useRef(false);
  const activeDestination = destinations[activeIndex] ?? destinations[0];
  const goTo = useCallback((index) => {
    setPos(index);
    setMenu(null);
    setSearchOpen(false);
  }, []);

  useEffect(() => {
    allDestinations.forEach(({ image }) => {
      const preload = new Image();
      preload.src = image;
    });
  }, [allDestinations]);

  useEffect(() => {
    const handleKeyDown = (event) => {
      const target = event.target;
      if (
        target instanceof HTMLElement &&
        (target.matches("input, textarea, select") || target.isContentEditable)
      )
        return;
      if (event.key === "Escape") setMenu(null);
      if (event.key === "ArrowRight") {
        event.preventDefault();
        step(1);
      }
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        step(-1);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [step]);

  useEffect(() => {
    const stage = stageRef.current;
    if (
      !stage ||
      window.matchMedia("(pointer: coarse)").matches ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    let tx = 0,
      ty = 0,
      x = 0,
      y = 0,
      raf = 0;
    const tick = () => {
      x += (tx - x) * 0.08;
      y += (ty - y) * 0.08;
      stage.style.setProperty("--mx", x.toFixed(4));
      stage.style.setProperty("--my", y.toFixed(4));
      raf =
        Math.abs(tx - x) > 1e-3 || Math.abs(ty - y) > 1e-3
          ? requestAnimationFrame(tick)
          : 0;
    };
    const start = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const move = (e) => {
      const r = stage.getBoundingClientRect();
      tx = ((e.clientX - r.left) / r.width) * 2 - 1;
      ty = ((e.clientY - r.top) / r.height) * 2 - 1;
      stage.style.setProperty("--px", `${e.clientX - r.left}px`);
      stage.style.setProperty("--py", `${e.clientY - r.top}px`);
      start();
    };
    const leave = () => {
      tx = 0;
      ty = 0;
      start();
    };
    stage.addEventListener("pointermove", move);
    stage.addEventListener("pointerleave", leave);
    return () => {
      stage.removeEventListener("pointermove", move);
      stage.removeEventListener("pointerleave", leave);
      cancelAnimationFrame(raf);
    };
  }, []);

  useEffect(() => {
    const shell = shellRef.current;
    if (!shell) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const p = Math.min(
        1,
        Math.max(0, window.scrollY / (window.innerHeight * 0.9)),
      );
      shell.style.setProperty("--cover", p.toFixed(3));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  // FIX: auto-slide sudhu loop on thakle
  useEffect(() => {
    if (!loop || hover || detailsOpen || searchOpen) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => step(1), 4e3);
    return () => clearInterval(timer);
  }, [loop, hover, detailsOpen, searchOpen, zone, pos, step]);

  // FIX: snap-back sudhu loop on thakle
  useEffect(() => {
    if (!loop) return;
    if (pos >= 0 && pos < count) return;
    const t = setTimeout(() => {
      setSnapping(true);
      setPos(((pos % count) + count) % count);
      requestAnimationFrame(() =>
        requestAnimationFrame(() => setSnapping(false)),
      );
    }, 880);
    return () => clearTimeout(t);
  }, [loop, pos, count]);

  const handlePointerDown = (event) => {
    pointerStart.current = { x: event.clientX, y: event.clientY };
    suppressClick.current = false;
  };
  const handlePointerUp = (event) => {
    if (pointerStart.current === null) return;
    const travel = event.clientX - pointerStart.current.x;
    const vertical = event.clientY - pointerStart.current.y;
    pointerStart.current = null;
    if (Math.abs(travel) < 70 || Math.abs(travel) < Math.abs(vertical)) return;
    suppressClick.current = true;
    step(travel < 0 ? 1 : -1);
  };
  const toggleBookmark = (id) => {
    setBookmarked((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <>
      <main className="travel-shell" ref={shellRef}>
        <section
          className="travel-stage"
          aria-label="Foxico destination explorer"
          ref={stageRef}
        >
          <div className="cursor-glow" aria-hidden="true" />
          <div className="travel-backdrop" aria-hidden="true">
            {allDestinations.map((destination) => (
              <img
                key={destination.id}
                className="backdrop-image"
                data-active={destination.id === activeDestination.id}
                src={destination.image}
                alt=""
                width={1536}
                height={1024}
              />
            ))}
          </div>

          {menu && (
            <div className="top-popover">
              <h2>
                {menu === "Destinations"
                  ? "Find a place that stays with you."
                  : menu === "News"
                    ? "From the faraway files"
                    : menu === "Blog"
                      ? "The Foxico journal"
                      : "Where would you like to go?"}
              </h2>
              {menu !== "Destinations" && (
                <p>
                  {menu === "News"
                    ? "A little inspiration for wherever the next journey takes you."
                    : menu === "Blog"
                      ? "Field notes, quiet corners, and the stories behind the places."
                      : "Start with a place that speaks to you. Your next journey begins there."}
                </p>
              )}
              <div className="quick-destinations">
                {menu === "Destinations" ? (
                  destinations.map((destination, index) => (
                    <Button
                      variant="travelGhost"
                      className="quick-destination"
                      key={destination.id}
                      onClick={() => goTo(index)}
                    >
                      {destination.name}
                    </Button>
                  ))
                ) : (
                  <Button
                    variant="travelGhost"
                    className="quick-destination"
                    onClick={() => {
                      setMenu(null);
                      setSearchOpen(true);
                    }}
                  >
                    <Search />
                    {menu === "News"
                      ? "Explore the collection"
                      : menu === "Blog"
                        ? "Find a destination"
                        : "Search destinations"}
                  </Button>
                )}
              </div>
            </div>
          )}

          <div
            className="region-bar"
            role="tablist"
            aria-label="Choose a region"
          >
            {zones.map((z) => (
              <button
                key={z}
                type="button"
                role="tab"
                aria-selected={z === zone}
                data-active={z === zone}
                className="region-pill"
                onClick={() => changeZone(z)}
              >
                {z}
              </button>
            ))}
          </div>
          <div
            className="region-pager"
            onPointerDown={(e) => {
              regionTouch.current = e.clientX;
            }}
            onPointerUp={(e) => {
              if (regionTouch.current === null) return;
              const dx = e.clientX - regionTouch.current;
              regionTouch.current = null;
              if (Math.abs(dx) > 40) shiftZone(dx < 0 ? 1 : -1);
            }}
            onPointerCancel={() => {
              regionTouch.current = null;
            }}
          >
            <div className="region-pager-row">
              <button
                type="button"
                className="region-arrow"
                aria-label="Previous region"
                onClick={() => shiftZone(-1)}
              >
                <ArrowLeft aria-hidden="true" />
              </button>
              <div className="region-pager-mid" aria-live="polite">
                <span className="region-pager-name" key={zone}>
                  {zone}
                </span>
                <span className="region-dots" aria-hidden="true">
                  {zones.map((z) => (
                    <i key={z} data-on={z === zone} />
                  ))}
                </span>
              </div>
              <button
                type="button"
                className="region-arrow"
                aria-label="Next region"
                onClick={() => shiftZone(1)}
              >
                <ArrowRight aria-hidden="true" />
              </button>
            </div>
            {!zoneSeen && (
              <p className="region-hint">
                Swipe or tap the arrows for more regions
              </p>
            )}
          </div>
          <nav className="destination-progress" aria-label="Destination slides">
            <div className="progress-line" aria-hidden="true" />
            {destinations.map((destination, index) => (
              <Button
                key={destination.id}
                type="button"
                variant="travelProgress"
                size="travelProgress"
                className="progress-stop"
                data-index={index}
                aria-label={`Show ${destination.name.toLowerCase()}`}
                aria-current={index === activeIndex ? "step" : void 0}
                onClick={() => goTo(index)}
              >
                {index === activeIndex
                  ? String(index + 1).padStart(2, "0")
                  : null}
              </Button>
            ))}
          </nav>

          <span className="vertical-count" key={`count-${activeIndex}`}>
            {String(activeIndex + 1).padStart(2, "0")}/
            {String(destinations.length).padStart(2, "0")}
          </span>

          <div className="destination-copy">
            {destinations.map((destination, index) => (
              <div
                className="copy-layer"
                key={destination.id}
                data-active={index === activeIndex}
                aria-hidden={index !== activeIndex}
                inert={index !== activeIndex ? "" : undefined}
              >
                <div className="destination-kicker">{destination.kicker}</div>
                <h1 className="destination-title">{destination.name}</h1>
                <p className="destination-description">
                  {destination.description}
                </p>
                <Button
                  type="button"
                  variant="travelPrimary"
                  size="travelCta"
                  className="explore-button"
                  onClick={() => setDetailsOpen(true)}
                >
                  <span>Explore</span>
                  <ArrowRight aria-hidden="true" />
                </Button>
              </div>
            ))}
          </div>

          <div
            className="carousel-rail"
            onMouseEnter={() => setHover(true)}
            onMouseLeave={() => setHover(false)}
            aria-label="More destinations"
            onPointerDown={handlePointerDown}
            onPointerMove={(event) => {
              if (
                pointerStart.current &&
                Math.abs(event.clientX - pointerStart.current.x) > 12
              )
                event.currentTarget.setPointerCapture(event.pointerId);
            }}
            onPointerUp={handlePointerUp}
            onPointerCancel={() => {
              pointerStart.current = null;
            }}
            onClickCapture={(event) => {
              if (suppressClick.current) {
                event.preventDefault();
                event.stopPropagation();
                suppressClick.current = false;
              }
            }}
          >
            <div
              className="carousel-track"
              key={zone}
              data-snapping={snapping}
              // FIX: loop off hole offset 0, on hole count
              style={{ "--rail-index": loop ? pos + count : pos }}
            >
              {/* FIX: loop off hole sudhu 1 ta copy render hobe */}
              {(loop ? [0, 1, 2] : [1]).flatMap((copy) =>
                destinations.map((destination, index) => {
                  const virtual = (copy - 1) * count + index;
                  return (
                    <article
                      className="destination-card"
                      data-active={virtual === pos}
                      aria-hidden={copy !== 1 || void 0}
                      key={`${copy}-${destination.id}`}
                    >
                      <div className="destination-card-label">
                        <span>
                          {destination.cardName}, {destination.region}
                        </span>
                        <div
                          className="destination-card-dots"
                          aria-hidden="true"
                        >
                          {Array.from(
                            { length: destination.dots },
                            (_, dot) => (
                              <i key={dot} />
                            ),
                          )}
                        </div>
                      </div>
                      <div className="destination-card-media">
                        <CardOverlay destination={destination} />
                        <Button
                          variant="travelGhost"
                          className="destination-card-button focus-ring"
                          type="button"
                          tabIndex={copy !== 1 ? -1 : void 0}
                          aria-label={`View ${destination.name.toLowerCase()}`}
                          onClick={() => goTo(virtual)}
                        >
                          <img
                            src={destination.image}
                            alt={destination.imageAlt}
                            width={1536}
                            height={1024}
                            draggable={false}
                            decoding="async"
                            loading={copy === 1 ? "eager" : "lazy"}
                          />
                        </Button>
                        <Button
                          type="button"
                          variant="travelIcon"
                          size="icon"
                          className="bookmark-button"
                          tabIndex={copy !== 1 ? -1 : void 0}
                          aria-label={`${bookmarked.has(destination.id) ? "Remove" : "Save"} ${destination.cardName}`}
                          aria-pressed={bookmarked.has(destination.id)}
                          onClick={() => toggleBookmark(destination.id)}
                        >
                          <Bookmark
                            aria-hidden="true"
                            fill={
                              bookmarked.has(destination.id)
                                ? "currentColor"
                                : "none"
                            }
                          />
                        </Button>
                      </div>
                      <CardMore destination={destination} />
                    </article>
                  );
                }),
              )}
            </div>
          </div>

          <div className="bottom-controls">
            <span className="bottom-controls-note">
              Somewhere worth finding
            </span>
            <div className="arrow-controls">
              <Button
                type="button"
                variant="travelArrow"
                size="travelArrow"
                aria-label="Previous destination"
                onClick={() => step(-1)}
              >
                <ArrowLeft aria-hidden="true" />
              </Button>
              <Button
                type="button"
                variant="travelArrow"
                size="travelArrow"
                aria-label="Next destination"
                onClick={() => step(1)}
              >
                <ArrowRight aria-hidden="true" />
              </Button>
            </div>
            <span
              className="bottom-index"
              key={`bottom-${activeIndex}`}
              aria-live="polite"
              aria-label={`Slide ${activeIndex + 1} of ${destinations.length}`}
            >
              {String(activeIndex + 1).padStart(2, "0")} <i />{" "}
              {String(destinations.length).padStart(2, "0")}
            </span>
          </div>

          <Dialog open={searchOpen} onOpenChange={setSearchOpen}>
            <DialogContent className="travel-dialog">
              <DialogTitle>Find your faraway</DialogTitle>
              <DialogDescription className="sr-only">
                Search the destination collection.
              </DialogDescription>
              <div className="search-field-wrap">
                <Search aria-hidden="true" />
                <input
                  type="search"
                  aria-label="Search a place or region"
                  placeholder="Search a place or region"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                />
              </div>
              <div className="search-results">
                {destinations
                  .map((destination, index) => ({ destination, index }))
                  .filter(({ destination }) =>
                    `${destination.name} ${destination.region} ${destination.cardName}`
                      .toLowerCase()
                      .includes(searchQuery.toLowerCase()),
                  )
                  .map(({ destination, index }) => (
                    <Button
                      variant="travelGhost"
                      className="search-result"
                      key={destination.id}
                      onClick={() => goTo(index)}
                    >
                      <span>
                        <strong>{destination.name}</strong>
                        <small>{destination.region}</small>
                      </span>
                      <ArrowRight />
                    </Button>
                  ))}
                {!destinations.some((destination) =>
                  `${destination.name} ${destination.region} ${destination.cardName}`
                    .toLowerCase()
                    .includes(searchQuery.toLowerCase()),
                ) && (
                  <p>No destinations found. Try a region or another name.</p>
                )}
              </div>
            </DialogContent>
          </Dialog>
          <Dialog open={detailsOpen} onOpenChange={setDetailsOpen}>
            <DialogContent className="travel-dialog">
              <p className="details-eyebrow">{activeDestination.region}</p>
              <DialogTitle>{activeDestination.name}</DialogTitle>
              <DialogDescription>
                {activeDestination.description}
              </DialogDescription>
              <Button
                variant="travelPrimary"
                size="travelCta"
                onClick={() => {
                  setDetailsOpen(false);
                  setSearchOpen(true);
                }}
              >
                Find another place
                <ArrowRight />
              </Button>
            </DialogContent>
          </Dialog>
        </section>
      </main>
      <TravelSections packages={packages} departures={departures} site={site} />
    </>
  );
}