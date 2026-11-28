"use client";
import Link from "next/link";
import { ArrowRight, Star } from "lucide-react";
import { getDetails, inr } from "../lib/destination-details";
export function CardOverlay({ destination }) {
  const info = getDetails(destination);
  return <div className="card-overlay" aria-hidden="true">
      <div className="card-overlay-top">
        {info.rating != null ? <span className="card-rating"><Star fill="currentColor" />{info.rating.toFixed(1)}</span> : <span />}
        <span>{info.days}</span>
      </div>
      <div className="card-tags">{info.activities.slice(0, 2).map((a) => <span key={a.title}>{a.title}</span>)}</div>
      <div className="card-overlay-price"><small>from </small><strong>{inr(info.price)}</strong><small> /person</small></div>
    </div>;
}
export function CardMore({ destination }) {
  return <Link href={`/destination/${destination.id}`} className="card-more">
      Click to know more<ArrowRight />
    </Link>;
}