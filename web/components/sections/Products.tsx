"use client";

import Image from "next/image";
import { useRef } from "react";
import { PRODUCTS } from "@/lib/content";
import { useReveal } from "@/lib/useReveal";

export function Products() {
  const ref = useRef<HTMLElement>(null);
  useReveal(ref);

  return (
    <section id="products" ref={ref} className="relative z-10 bg-charcoal py-24 md:py-36">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <div className="mb-12 flex flex-col justify-between gap-6 md:mb-16 md:flex-row md:items-end">
          <div>
            <p data-reveal className="eyebrow mb-4">
              Products & services
            </p>
            <h2 data-reveal className="font-display text-4xl leading-[0.95] font-extrabold tracking-tight text-white md:text-6xl">
              Everything a tyre
              <br className="hidden md:block" /> needs to run again.
            </h2>
          </div>
          <p data-reveal className="max-w-sm text-white/60">
            Five product lines from one plant in Rubber Park, Perumbavoor. Every item is priced on request.
          </p>
        </div>

        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {PRODUCTS.map((p, i) => (
            <li
              key={p.title}
              data-reveal
              data-delay={(i % 3) * 0.08}
              className={`group relative flex flex-col overflow-hidden rounded-3xl border border-white/8 bg-[#1b1c20] transition-colors duration-300 hover:border-accent/60 ${
                i === 0 ? "lg:row-span-2" : ""
              }`}
            >
              <div className={`relative overflow-hidden ${i === 0 ? "aspect-[4/3] lg:aspect-auto lg:flex-1" : "aspect-[16/10]"}`}>
                <Image
                  src={p.image}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                  className="object-cover opacity-80 transition duration-700 group-hover:scale-105 group-hover:opacity-100"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#1b1c20] to-transparent" />
              </div>
              <div className="relative p-6 md:p-7">
                <h3 className="font-display text-2xl font-bold text-white">{p.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/65">{p.body}</p>
                <ul className="mt-5 flex flex-wrap gap-2">
                  {p.tags.map((t) => (
                    <li key={t} className="rounded-full border border-white/12 px-3 py-1 text-xs text-white/70">
                      {t}
                    </li>
                  ))}
                </ul>
                <a
                  href="#contact"
                  className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-accent"
                  aria-label={`Enquire about ${p.title}`}
                >
                  Send inquiry
                  <span aria-hidden className="transition-transform group-hover:translate-x-1">
                    →
                  </span>
                </a>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
