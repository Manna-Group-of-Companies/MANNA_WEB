"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

const NAV = [
  { href: "#process", label: "Process" },
  { href: "#products", label: "Products" },
  { href: "#why", label: "Why us" },
  { href: "#contact", label: "Contact" },
];

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
        scrolled || open ? "bg-charcoal/80 backdrop-blur-md" : "bg-transparent"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 md:h-20 md:px-8">
        <a href="#hero" aria-label="Manna Group home" className="shrink-0">
          <Image src="/brand/manna-group-dark.png" alt="Manna Group" width={158} height={60} priority className="h-9 w-auto md:h-11" />
        </a>
        <nav className="hidden items-center gap-8 md:flex" aria-label="Main">
          {NAV.map((n) => (
            <a key={n.href} href={n.href} className="text-sm font-medium text-white/70 transition hover:text-white">
              {n.label}
            </a>
          ))}
          <a href="#contact" className="btn-accent text-sm">
            Get a quote
          </a>
        </nav>
        <button
          type="button"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 md:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((o) => !o)}
        >
          <span className="relative block h-3 w-4">
            <span className={`absolute left-0 h-0.5 w-4 bg-white transition ${open ? "top-1.5 rotate-45" : "top-0"}`} />
            <span className={`absolute left-0 top-1.5 h-0.5 w-4 bg-white transition ${open ? "opacity-0" : ""}`} />
            <span className={`absolute left-0 h-0.5 w-4 bg-white transition ${open ? "top-1.5 -rotate-45" : "top-3"}`} />
          </span>
        </button>
      </div>
      {open && (
        <nav id="mobile-nav" className="border-t border-white/10 px-5 pb-6 md:hidden" aria-label="Mobile">
          {NAV.map((n) => (
            <a key={n.href} href={n.href} onClick={() => setOpen(false)} className="block py-3 text-lg font-semibold text-white">
              {n.label}
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}
