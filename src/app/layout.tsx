import type { Metadata, Viewport } from "next";
import { Geist } from "next/font/google";
import Link from "next/link";
import "./globals.css";
import { SITE, SERVICES, telHref, smsHref } from "@/lib/site";
import { ChatWidget } from "@/components/ChatWidget";

const geist = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: `${SITE.name} | House Painters in Los Angeles — Free Estimates`,
    template: `%s | ${SITE.name}`,
  },
  description: SITE.description,
  alternates: { canonical: "/" },
  openGraph: { type: "website", siteName: SITE.name, locale: "en_US", url: "/" },
  twitter: { card: "summary_large_image" },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = { themeColor: "#0f2a44", width: "device-width", initialScale: 1 };

const localBusiness = {
  "@context": "https://schema.org",
  "@type": "HousePainter",
  "@id": `${SITE.url}/#business`,
  name: SITE.name,
  url: SITE.url,
  telephone: SITE.phoneE164,
  description: SITE.description,
  slogan: SITE.tagline,
  priceRange: "$$",
  address: { "@type": "PostalAddress", addressLocality: SITE.city, addressRegion: SITE.region, addressCountry: "US" },
  areaServed: { "@type": "AdministrativeArea", name: SITE.area },
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "Painting services",
    itemListElement: Object.values(SERVICES).map((s) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: s.title } })),
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geist.variable} antialiased`}>
      <body className="min-h-dvh flex flex-col font-sans">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusiness).replace(/</g, "\\u003c") }}
        />
        <header className="sticky top-0 z-40 bg-navy/95 backdrop-blur text-white">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
            <Link href="/" className="flex items-center gap-2 font-bold tracking-tight text-lg">
              <span aria-hidden className="grid h-8 w-8 place-items-center rounded-full bg-paint text-navy">⚓</span>
              {SITE.name}
            </Link>
            <nav className="hidden md:flex items-center gap-6 text-sm text-white/85">
              <Link href="/#work" className="hover:text-white">Our Work</Link>
              <Link href="/services/interior" className="hover:text-white">Interior</Link>
              <Link href="/services/exterior" className="hover:text-white">Exterior</Link>
              <Link href="/services/commercial" className="hover:text-white">Commercial</Link>
              <Link href="/#estimate" className="hover:text-white">Free Estimate</Link>
            </nav>
            <a href={telHref} className="rounded-full bg-paint px-4 py-2 text-sm font-semibold text-navy hover:bg-paint-dark">
              <span className="hidden sm:inline">Call </span>{SITE.phoneDisplay}
            </a>
          </div>
        </header>

        <main className="flex-1 pb-20 md:pb-0">{children}</main>

        <footer className="bg-navy-deep text-white/80">
          <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 md:grid-cols-3">
            <div>
              <p className="text-lg font-bold text-white">{SITE.name}</p>
              <p className="mt-2 text-sm">Serving the {SITE.area}.</p>
              <a href={telHref} className="mt-3 inline-block text-xl font-semibold text-paint">{SITE.phoneDisplay}</a>
            </div>
            <div className="text-sm">
              <p className="font-semibold text-white">Services</p>
              <ul className="mt-2 space-y-1">
                {(Object.keys(SERVICES) as (keyof typeof SERVICES)[]).map((k) => (
                  <li key={k}><Link href={`/services/${k}`} className="hover:text-white">{SERVICES[k].title}</Link></li>
                ))}
              </ul>
            </div>
            <div className="text-sm">
              <p className="font-semibold text-white">Why Anchor</p>
              <ul className="mt-2 space-y-1">{SITE.badges.map((b) => <li key={b}>✓ {b}</li>)}</ul>
            </div>
          </div>
          <p className="border-t border-white/10 py-4 text-center text-xs">© {SITE.name}. All rights reserved.</p>
        </footer>

        {/* Thumb-zone CTA bar on phones */}
        <div className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-3 gap-px border-t border-black/10 bg-black/10 md:hidden" style={{ paddingBottom: "env(safe-area-inset-bottom)" }}>
          <a href={telHref} className="flex min-h-14 items-center justify-center gap-1 bg-paint font-semibold text-navy">📞 Call</a>
          <a href={smsHref} className="flex min-h-14 items-center justify-center gap-1 bg-white font-semibold text-navy">💬 Text</a>
          <Link href="/#estimate" className="flex min-h-14 items-center justify-center gap-1 bg-navy font-semibold text-white">Free Estimate</Link>
        </div>

        <ChatWidget />
      </body>
    </html>
  );
}
