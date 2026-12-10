import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.mannarubber.com"),
  title: "Manna Rubber Products | Tyre Retreading, Kerala",
  description:
    "Giving tyres a second life. Tyre retreading, tread rubber, rubber compounds, reclaimed rubber and moulded goods from Manna Rubber Products, Perumbavoor, Kerala.",
  icons: { icon: "/favicon.svg" },
  openGraph: {
    title: "Manna Rubber Products | Giving Tyres a Second Life",
    description: "Tyre retreading and tread rubber from Perumbavoor, Kerala.",
    images: ["/fallback/hero.jpg"],
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#141518",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <noscript>
          <style>{`.loader-failsafe{display:none!important}`}</style>
        </noscript>
        {children}
      </body>
    </html>
  );
}
