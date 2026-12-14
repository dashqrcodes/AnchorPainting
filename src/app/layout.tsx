import type { Metadata, Viewport } from "next";
import { Newsreader, Plus_Jakarta_Sans } from "next/font/google";
import Link from "next/link";
import "./globals.css";
import { SITE, SERVICES, telHref, smsHref } from "@/lib/site";
import { ChatWidget } from "@/components/ChatWidget";

const jakarta = Plus_Jakarta_Sans({ variable: "--font-jakarta", subsets: ["latin"], display: "swap" });
const newsreader = Newsreader({ variable: "--font-newsreader", subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: `${SITE.name} | House Painters in Los Angeles — Free Estimates`, template: `%s | ${SITE.name}` },
  description: SITE.description,
  alternates: { canonical: "/" },
  openGraph: { type: "website", siteName: SITE.name, locale: "en_US", url: "/", images: [{ url: "/team/owner.webp" }] },
  twitter: { card: "summary_large_image" },
  // Proposal stage: keep out of Google until the owner approves and the domain moves.
  robots: process.env.NEXT_PUBLIC_PROPOSAL === "1" ? { index: false, follow: false } : { index: true, follow: true },
};

export const viewport: Viewport = { themeColor: "#f5f5f7", width: "device-width", initialScale: 1, viewportFit: "cover" };

const localBusiness = {
  "@context": "https://schema.org",
  "@type": "HousePainter",
  "@id": `${SITE.url}/#business`,
  name: SITE.name,
  url: SITE.url,
  logo: `${SITE.url}/brand/logo-on-light.png`,
  image: `${SITE.url}/team/owner.webp`,
  telephone: SITE.phoneE164,
  description: SITE.description,
  slogan: SITE.tagline,
  priceRange: "$$",
  address: { "@type": "PostalAddress", addressLocality: SITE.city, addressRegion: SITE.region, addressCountry: "US" },
  areaServed: { "@type": "AdministrativeArea", name: SITE.area },
  hasOfferCatalog: {
    "@type": "OfferCatalog", name: "Painting services",
    itemListElement: Object.values(SERVICES).map((s) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: s.title } })),
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  const proposal = process.env.NEXT_PUBLIC_PROPOSAL === "1";
  return (
    <html lang="en" className={`${jakarta.variable} ${newsreader.variable} antialiased`}>
      <body className="min-h-dvh font-sans">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusiness).replace(/</g, "\\u003c") }} />
        {proposal && (
          <div className="bg-navy px-4 py-2 text-center text-[13px] text-white">
            Proposal preview for Anchor Painting · not public yet
          </div>
        )}
        <div className="mx-auto w-full max-w-[480px]">
          <header className="flex items-center justify-between px-4 pt-[calc(env(safe-area-inset-top)+8px)] pb-2">
            <Link href="/" aria-label="Anchor Painting home" className="block">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/brand/logo-on-light.webp" alt="Anchor Painting" width={720} height={237} className="h-10 w-auto" />
            </Link>
            <a href={telHref} className="inline-flex min-h-11 items-center rounded-full border border-hairline bg-surface px-4 text-[15px] font-semibold text-ink">
              Call
            </a>
          </header>

          <main className="pb-[calc(env(safe-area-inset-bottom)+96px)]">{children}</main>

          <footer className="px-6 pb-[calc(env(safe-area-inset-bottom)+104px)] pt-2 text-center text-[13px] text-ink-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/logo-on-light.webp" alt="" width={720} height={237} className="mx-auto mb-3 h-8 w-auto opacity-80" />
            <p>Serving the {SITE.area} · <a href={telHref} className="hover:text-ink">{SITE.phoneDisplay}</a></p>
            <nav className="mt-2 flex flex-wrap justify-center gap-x-4 gap-y-2">
              {(Object.keys(SERVICES) as (keyof typeof SERVICES)[]).map((k) => (
                <Link key={k} href={`/services/${k}`} className="hover:text-ink">{SERVICES[k].title}</Link>
              ))}
              <Link href="/#estimate" className="hover:text-ink">Free estimate</Link>
            </nav>
            <p className="mt-3">© {SITE.name}</p>
          </footer>
        </div>

        {/* Fixed CTA bar (dashmemories ctaBar pattern), thumb zone */}
        <div className="fixed inset-x-0 bottom-0 z-30 mx-auto max-w-[480px] border-t border-hairline bg-canvas px-4 pt-3 pb-[calc(env(safe-area-inset-bottom)+12px)]">
          <div className="grid grid-cols-[1fr_auto] gap-2">
            <a href={telHref} className="flex min-h-14 items-center justify-center rounded-[14px] bg-navy px-5 text-[19px] font-bold text-white active:bg-navy-pressed">
              Call {SITE.phoneDisplay}
            </a>
            <a href={smsHref} aria-label="Text Anchor Painting" className="flex min-h-14 items-center justify-center rounded-[14px] border border-hairline bg-field px-5 text-[17px] font-semibold text-ink">
              Text
            </a>
          </div>
        </div>

        <ChatWidget />
      </body>
    </html>
  );
}
