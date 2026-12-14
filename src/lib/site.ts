// Single source of truth for business facts. Only facts confirmed on anchorpainting.net.
export const SITE = {
  name: "Anchor Painting",
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://anchorpainting.net",
  phoneDisplay: "(310) 363-2956",
  phoneE164: "+13103632956",
  area: "Greater Los Angeles Area",
  city: "Los Angeles",
  region: "CA",
  tagline: "Color Your World Right",
  description:
    "Professional interior, exterior, and commercial painting in the Greater Los Angeles area. Licensed & insured, free estimates, satisfaction guaranteed. Call (310) 363-2956.",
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
