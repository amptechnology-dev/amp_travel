"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check, ChevronLeft, ChevronRight, Clock, Calendar, Minus, Plus, Send, Star, Users, X } from "lucide-react";
import { Button } from "./Button";
import { fmtDate, getDetails, inr } from "../lib/destination-details";
import { negotiateAction } from "../actions/public";
import { Contact, Footer, Heading, Reveal } from "./TravelSections";
import { ActivitiesShowcase } from "./ActivitiesShowcase";
import { GalleryShowcase } from "./GalleryShowcase";
import { HotelsShowcase } from "./HotelsShowcase";

const go = (id) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });

export default function DestinationPage({ dest, site }) {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [dest?.id]);
  if (!dest) {
    return (
      <div className="sx-root sx-ink dp-missing">
        <h1>We couldn’t find that place.</h1>
        <Link href="/" className="dp-back"><ArrowLeft />Back to home</Link>
      </div>
    );
  }
  return <PlacePage dest={dest} site={site} />;
}

function PlacePage({ dest, site }) {
  const info = getDetails(dest);
  const [lb, setLb] = useState(null);
  const n = info.gallery.length;
  useEffect(() => {
    if (lb === null) return;
    const key = (e) => {
      if (e.key === "Escape") setLb(null);
      if (e.key === "ArrowRight") setLb((i) => (i === null ? i : (i + 1) % n));
      if (e.key === "ArrowLeft") setLb((i) => (i === null ? i : (i - 1 + n) % n));
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [lb, n]);

  const navItems = [
    ["gallery", "Gallery"],
    ...(info.activities.length ? [["activities", "Activities"]] : []),
    ...(info.hotels.length ? [["hotels", "Hotels"]] : []),
    ["pricing", "Pricing"],
    ["dates", "Dates"],
    ["contact", "Contact"],
  ];

  return (
    <div className="sx-root dp-page">
      <header className="dp-nav">
        <Link href="/" className="dp-back"><ArrowLeft />Back</Link>
        <nav>
          {navItems.map(([i, l]) => <button key={i} type="button" onClick={() => go(i)}>{l}</button>)}
        </nav>
      </header>

      <section className="dp-hero">
        <img src={dest.image} alt={dest.imageAlt} />
        <div className="dp-hero-copy">
          <span className="sx-eyebrow">{dest.kicker}</span>
          <h1>{dest.name}</h1>
          <p>{dest.cardName} · {dest.region}</p>
          <div className="dp-chips">
            {info.rating != null && (
              <span><Star fill="currentColor" />{info.rating.toFixed(1)} ({info.reviews})</span>
            )}
            <span><Clock />{info.days}</span>
            <span>from <b>{inr(info.price)}</b> /person</span>
          </div>
          <Button type="button" variant="travelPrimary" size="travelCta" onClick={() => go("pricing")}>Get a price<ArrowRight /></Button>
        </div>
      </section>

      {/* 1. Image gallery */}
      <section id="gallery" className="sx-section sx-sand gal-section">
        <Heading eyebrow="Image gallery" title={`See ${dest.name.charAt(0) + dest.name.slice(1).toLowerCase()}`} text="Tap any photo to view it full-size." />
        <GalleryShowcase images={info.gallery} name={dest.name} onOpen={setLb} />
      </section>

      {/* 2. Activities */}
      {info.activities.length > 0 && (
        <section id="activities" className="sx-section sx-sand act-section">
          <Heading eyebrow="Activities" title="What you’ll do" text="Included in the package, guided by locals." />
          <ActivitiesShowcase activities={info.activities} images={info.gallery} />
        </section>
      )}

      {/* 3. Description */}
      <section id="description" className="sx-section sx-sand">
        <Heading eyebrow="Description" title={dest.cardName} />
        <div className="dp-desc">
          <Reveal>
            {info.paragraphs.map((p) => <p key={p} className="sx-lead">{p}</p>)}
            <ul className="dp-includes">{info.includes.map((x) => <li key={x}><Check />{x}</li>)}</ul>
          </Reveal>
          <Reveal delay={100} className="sx-card dp-glance">
            <h3>At a glance</h3>
            {info.glance.map(([k, v]) => <div key={k}><small>{k}</small><b>{v}</b></div>)}
          </Reveal>
        </div>
      </section>

      {/* 4. Hoteliers */}
      {info.hotels.length > 0 && (
        <section id="hotels" className="sx-section sx-sand hot-section">
          <Heading eyebrow="Hoteliers" title="Where you’ll stay" text="Pick your comfort level when you enquire. Tap a hotel to see it on Google Maps. Rates are per room per night." />
          <HotelsShowcase hotels={info.hotels} images={info.gallery} place={dest.cardName} region={dest.region} />
        </section>
      )}

      {/* 5. Pricing & negotiation */}
      <Pricing dest={dest} info={info} />

      {/* 6. Timings & dates */}
      <section id="dates" className="sx-section sx-ink">
        <Heading
          eyebrow="Timings & dates"
          title="Upcoming departures"
          text={`Reporting is ${info.reportHours} hours before departure${info.airport ? ` at ${info.airport}` : ""}.`}
        />
        <Reveal className="sx-card sx-table-wrap">
          {info.departures.length === 0 ? (
            <p className="sx-muted">No upcoming departures right now. Send an enquiry and we’ll get back to you.</p>
          ) : (
            <table className="sx-table">
              <thead>
                <tr><th>Date</th><th>Departure</th><th>Seats</th><th>Tariff / person</th><th /></tr>
              </thead>
              <tbody>
                {info.departures.map((d) => (
                  <tr key={d.id}>
                    <td><Calendar />{fmtDate(d.date)}</td>
                    <td><Clock />{d.time}</td>
                    <td>
                      <span className="sx-seats" data-low={d.seats <= 4}>
                        {d.seats === 0 ? "Sold out" : d.seats <= 4 ? `Only ${d.seats} left` : `${d.seats} left`}
                      </span>
                    </td>
                    <td><strong>{inr(d.price)}</strong></td>
                    <td>
                      <Button type="button" variant="travelGhost" className="sx-mini"
                              disabled={d.seats === 0} onClick={() => go("contact")}>
                        Enquire<ArrowRight />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Reveal>
      </section>

      {/* 7 & 8. Contact + footer */}
      <Contact office={site?.office} />
      <Footer office={site?.office} social={site?.social} places={site?.places} />

      {lb !== null && (
        <div className="dp-lightbox" role="dialog" aria-modal="true" onClick={() => setLb(null)}>
          <button type="button" aria-label="Close" className="dp-lb-close" onClick={() => setLb(null)}><X /></button>
          <button type="button" aria-label="Previous" className="dp-lb-nav" onClick={(e) => {
            e.stopPropagation();
            setLb((lb - 1 + n) % n);
          }}><ChevronLeft /></button>
          <img src={info.gallery[lb]} alt={`${dest.name} photo ${lb + 1}`} onClick={(e) => e.stopPropagation()} />
          <button type="button" aria-label="Next" className="dp-lb-nav dp-lb-next" onClick={(e) => {
            e.stopPropagation();
            setLb((lb + 1) % n);
          }}><ChevronRight /></button>
        </div>
      )}
    </div>
  );
}

function Pricing({ dest, info }) {
  const extras = info.addons.map((a) => ({ id: a.name, label: a.name, delta: a.amount }));
  const canNegotiate = !!info.negotiation?.enabled;

  const [travelers, setTravelers] = useState(2);
  const [picked, setPicked] = useState([]);
  const [offer, setOffer] = useState("");
  const [round, setRound] = useState(0);
  const [pending, setPending] = useState(null);
  const [typing, setTyping] = useState(false);
  const [msgs, setMsgs] = useState([]);
  const [done, setDone] = useState(null);
  const logRef = useRef(null);

  const perPerson = info.price + extras.filter((a) => picked.includes(a.id)).reduce((s, a) => s + a.delta, 0);
  const T = perPerson * travelers;

  const reset = () => {
    setRound(0); setPending(null); setDone(null); setMsgs([]); setOffer("");
  };
  useEffect(reset, [travelers, picked.join(",")]);
  useEffect(() => {
    const el = logRef.current;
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
    setMsgs((m) => [...m, { from: "you", text: `My budget is ${inr(o)} for ${travelers} traveller(s).` }]);
    setOffer("");
    setTyping(true);

    const res = await negotiateAction({
      packageId: dest.id,
      travellers: travelers,
      addons: picked,
      offer: o,
      round: r,
    });

    if (!res.ok) {
      setTyping(false);
      setRound(r - 1);
      setMsgs((m) => [...m, { from: "agent", text: "Sorry, something went wrong. Please try again." }]);
      return;
    }
    if (res.status === "accepted") {
      setDone(res.price);
      reply(`Done, ${inr(res.price)} it is. I’ve locked that rate for you. Send us an enquiry below and we’ll hold your dates.`, null);
    } else if (res.status === "counter") {
      reply(`I’d love to make it work. Meet me closer at ${inr(res.price)} and I’ll add a free welcome kit.`, res.price);
    } else {
      reply(`This is my final and lowest price: ${inr(res.price)}. I can’t go further.`, res.price);
    }
  };

  const accept = (p) => {
    setMsgs((m) => [...m, { from: "you", text: `I accept ${inr(p)}.` }]);
    setPending(null);
    setDone(p);
    reply(`Wonderful! ${inr(p)} is locked in.`, null);
  };
  const toggle = (id) => setPicked((c) => (c.includes(id) ? c.filter((x) => x !== id) : [...c, id]));

  return (
    <section id="pricing" className="sx-section sx-sand">
      <Heading
        eyebrow="Pricings & negotiation"
        title={canNegotiate ? "Name your price." : "Plan your price."}
        text={`List price starts at ${inr(info.price)} per person.${canNegotiate ? " Customise it, then make our agent an offer." : ""}`}
      />
      <div className="sx-nego">
        <Reveal className="sx-card sx-nego-setup">
          <label>Travellers
            <div className="sx-stepper">
              <button type="button" aria-label="Fewer travellers" onClick={() => setTravelers(Math.max(1, travelers - 1))}><Minus /></button>
              <span><Users />{travelers}</span>
              <button type="button" aria-label="More travellers" onClick={() => setTravelers(Math.min(12, travelers + 1))}><Plus /></button>
            </div>
          </label>
          {extras.length > 0 && (
            <div className="sx-addons"><small>Add-ons & savings</small>
              {extras.map((a) => (
                <button key={a.id} type="button" data-on={picked.includes(a.id)} onClick={() => toggle(a.id)}>
                  <span>{picked.includes(a.id) ? <Check /> : a.delta > 0 ? <Plus /> : <Minus />}{a.label}</span>
                  <b>{a.delta > 0 ? "+" : "−"}{inr(Math.abs(a.delta))}</b>
                </button>
              ))}
            </div>
          )}
          <div className="sx-quote"><small>List price ({travelers} × {inr(perPerson)})</small><strong>{inr(T)}</strong></div>
        </Reveal>

        {canNegotiate ? (
          <Reveal delay={100} className="sx-card sx-chat">
            <div className="sx-chat-head"><span className="sx-avatar">A</span><div><b>Aarav · Senior travel agent</b><small>Usually replies instantly</small></div></div>
            <div className="sx-chat-log" ref={logRef}>
              <div className="sx-msg" data-from="agent">Namaste! The list price for {dest.name} is {inr(T)}. What total would you be comfortable with?</div>
              {msgs.map((m, i) => <div key={i} className="sx-msg" data-from={m.from}>{m.text}</div>)}
              {typing && <div className="sx-msg sx-typing" data-from="agent"><i /><i /><i /></div>}
            </div>
            {done ? (
              <div className="sx-chat-actions">
                <Button type="button" variant="travelPrimary" size="travelCta" onClick={() => go("contact")}>Lock {inr(done)} & enquire<ArrowRight /></Button>
                <button type="button" className="sx-link" onClick={reset}>Start over</button>
              </div>
            ) : (
              <>
                {pending && !typing && (
                  <div className="sx-chat-actions">
                    <Button type="button" variant="travelPrimary" size="travelCta" onClick={() => accept(pending)}>Accept {inr(pending)}</Button>
                  </div>
                )}
                <form onSubmit={submit} className="sx-chat-input">
                  <span>₹</span>
                  <input inputMode="numeric" value={offer} onChange={(e) => setOffer(e.target.value.replace(/[^\d,]/g, ""))} placeholder={`Your offer (list ${T.toLocaleString("en-IN")})`} aria-label="Your offer in rupees" disabled={typing} />
                  <button type="submit" aria-label="Send offer" disabled={typing}><Send /></button>
                </form>
                <small className="sx-muted sx-round">Round {Math.min(round + 1, 3)} of 3</small>
              </>
            )}
          </Reveal>
        ) : (
          <Reveal delay={100} className="sx-card">
            <p className="sx-lead">Happy with this total? Send an enquiry and we’ll hold your dates.</p>
            <Button type="button" variant="travelPrimary" size="travelCta" onClick={() => go("contact")}>
              Enquire<ArrowRight />
            </Button>
          </Reveal>
        )}
      </div>
    </section>
  );
}