import Image from "next/image";
import { COMPANY, PRODUCTS } from "@/lib/content";

export function Footer() {
  return (
    <footer className="relative z-10 border-t border-white/8 bg-[#0e0f11]">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-16 md:grid-cols-4 md:px-8">
        <div className="md:col-span-2">
          <Image src="/brand/manna-group-dark.png" alt="Manna Group" width={158} height={60} className="h-11 w-auto" />
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-white/55">
            Retreading, tread rubber, compounds, reclaimed rubber and moulded goods, made in Perumbavoor, Kerala, and
            shipped across India, the Middle East and Africa.
          </p>
        </div>
        <div>
          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-white/40">Products</p>
          <ul className="space-y-2 text-sm text-white/70">
            {PRODUCTS.map((p) => (
              <li key={p.title}>
                <a href="#products" className="hover:text-accent">{p.title}</a>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-white/40">Get in touch</p>
          <ul className="space-y-2 text-sm text-white/70">
            <li><a href={COMPANY.phoneHref} className="hover:text-accent">{COMPANY.phone}</a></li>
            <li><a href={`mailto:${COMPANY.email}`} className="break-all hover:text-accent">{COMPANY.email}</a></li>
            <li><a href={COMPANY.mapsHref} target="_blank" rel="noopener noreferrer" className="hover:text-accent">Rubber Park, Perumbavoor</a></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/8">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-5 py-6 text-xs text-white/40 md:flex-row md:justify-between md:px-8">
          <p>© {new Date().getFullYear()} {COMPANY.name}. All rights reserved.</p>
          <p>GSTIN {COMPANY.gst}</p>
        </div>
      </div>
    </footer>
  );
}
