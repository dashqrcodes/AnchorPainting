// Single source of truth for business facts. Only facts confirmed on anchorpainting.net.
export const SITE = {
  name: "Anchor Painting",
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://anchorpainting.net",
  phoneDisplay: "(310) 363-2956",
  phoneE164: "+13103632956",
  area: "Greater Southern California Area",
  city: "Los Angeles",
  region: "CA",
  tagline: "Color Your World Right",
  description:
    "Professional interior, exterior, and commercial painting across Greater Southern California. Licensed & insured, free estimates, satisfaction guaranteed. Call (310) 363-2956.",
  badges: ["Licensed & Insured", "Free Estimates", "Satisfaction Guaranteed"],
} as const;

export type ServiceKey = "interior" | "exterior" | "commercial";

export const SERVICES: Record<ServiceKey, { title: string; blurb: string; items: string[] }> = {
  interior: {
    title: "Interior Painting",
    blurb: "Walls, ceilings, trim, doors and cabinets — clean lines, protected floors, flawless finish.",
    items: ["Full room painting", "Color consultation", "Cabinet refinishing", "Accent walls", "Trim & molding", "New construction packages"],
  },
  exterior: {
    title: "Exterior Painting",
    blurb: "Stucco, siding, wood and brick prepped right so the finish lasts in the California sun.",
    items: ["Stucco, siding, wood & brick", "Pressure washing", "Trim & fascia", "Deck & fence staining", "Garage doors", "Stucco repair & paint"],
  },
  commercial: {
    title: "Commercial Painting",
    blurb: "Offices, storefronts, multi-unit and restaurants — scheduled around your business, including overnight.",
    items: ["Office & retail", "Facades & storefronts", "Warehouse & industrial", "Multi-unit residential", "Restaurant & hospitality", "Maintenance programs"],
  },
};

export const telHref = `tel:${SITE.phoneE164}`;
export const smsHref = `sms:${SITE.phoneE164}`;

/** Ballpark pricing for the AI quote (USD per sq ft of floor area). Sources: Angi LA interior $3–6/sq ft;
 *  FacadeColorizer LA stucco exterior $3.50–7/sq ft (2026). Chavo should replace with his own rates. */
export const PRICING = {
  interior: { low: 3, high: 6 },
  exterior: { low: 3.5, high: 7 },
  condition: { good: 1, fair: 1.1, poor: 1.25 } as Record<string, number>,
  minimum: 450,
};
