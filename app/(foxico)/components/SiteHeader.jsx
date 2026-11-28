"use client";
import { useEffect, useState } from "react";
import { ArrowRight, Menu, X } from "lucide-react";
const NAV_ITEMS = [["booking", "Book"], ["packages", "Packages"], ["tariff", "Tariff"], ["negotiate", "Negotiate"], ["about", "About"], ["contact", "Contact"]];
const goTo = (id) => {
  if (window.location.pathname === "/") {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  } else {
    window.location.href = `/#${id}`;
  }
};
export function SiteHeader({ brand = "Foxico" }) {
  const [menuOpen, setMenuOpen] = useState(false);
  useEffect(() => {
    if (!menuOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);
  const go = (id) => {
    setMenuOpen(false);
    setTimeout(() => goTo(id), 120);
  };
  return <div className="sx-root">
      <nav className="sx-nav" aria-label="Section navigation">
        <button type="button" className="sx-nav-brand" onClick={() => {
    window.location.href = "/";
  }}>{brand}</button>
        <button type="button" className="sx-burger" aria-label="Open menu" aria-expanded={menuOpen} onClick={() => setMenuOpen(true)}><Menu aria-hidden="true" /></button>
        <div className="sx-nav-links">
          {NAV_ITEMS.map(([id, l]) => <button key={id} type="button" onClick={() => goTo(id)}>{l}</button>)}
        </div>
      </nav>

      {menuOpen && <div className="sx-drawer-overlay" onClick={() => setMenuOpen(false)}>
          <aside className="sx-drawer" role="dialog" aria-modal="true" aria-label="Menu" onClick={(e) => e.stopPropagation()}>
            <div className="sx-drawer-head">
              <b>{brand}</b>
              <button type="button" aria-label="Close menu" onClick={() => setMenuOpen(false)}><X aria-hidden="true" /></button>
            </div>
            <nav>
              {NAV_ITEMS.map(([id, l]) => <button key={id} type="button" onClick={() => go(id)}>{l}<ArrowRight aria-hidden="true" /></button>)}
            </nav>
          </aside>
        </div>}
    </div>;
}