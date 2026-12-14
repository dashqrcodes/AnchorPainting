import { PRICING } from "@/lib/site";

export type Scope = { kind: "interior" | "exterior"; area_sqft: number; condition: "good" | "fair" | "poor"; summary: string };
export type Quote = Scope & { low: number; high: number };

const round = (n: number) => Math.round(n / 50) * 50;

export function priceScope(s: Scope): Quote {
  const area = Math.min(Math.max(s.area_sqft, 60), 6000);
  const r = PRICING[s.kind];
  const m = PRICING.condition[s.condition] ?? 1;
  return { ...s, area_sqft: Math.round(area), low: Math.max(PRICING.minimum, round(area * r.low * m)), high: Math.max(PRICING.minimum + 300, round(area * r.high * m)) };
}

const SCHEMA = {
  type: "object", additionalProperties: false,
  required: ["kind", "area_sqft", "condition", "summary"],
  properties: {
    kind: { type: "string", enum: ["interior", "exterior"] },
    area_sqft: { type: "number", description: "Estimated floor area in sq ft of the space to paint: the room for interior, the whole house/building footprint times stories for exterior." },
    condition: { type: "string", enum: ["good", "fair", "poor"], description: "Surface condition / prep needed." },
    summary: { type: "string", description: "One short line describing what you see, e.g. 'Bedroom, ~150 sq ft, patched drywall'." },
  },
};

/** Reads the photo with a vision model and returns a priced ballpark, or null on any failure. */
export async function quoteFromPhoto(key: string, jpegBase64: string): Promise<Quote | null> {
  try {
    const r = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "gpt-5.4-mini",
        input: [{ role: "user", content: [
          { type: "input_text", text: "You estimate painting jobs in Los Angeles. From this photo, judge whether it's an interior or exterior job, estimate the floor area in sq ft of the space a painter would paint, and the surface condition. Be realistic, not generous." },
          { type: "input_image", image_url: `data:image/jpeg;base64,${jpegBase64}` },
        ] }],
        text: { format: { type: "json_schema", name: "scope", schema: SCHEMA, strict: true } },
      }),
    });
    const j = await r.json();
    if (!r.ok) { console.error("quote openai", r.status, j.error?.message); return null; }
    const text = j.output?.flatMap((o: { content?: { type: string; text?: string }[] }) => o.content ?? []).find((c: { type: string }) => c.type === "output_text")?.text;
    return text ? priceScope(JSON.parse(text) as Scope) : null;
  } catch (e) { console.error("quote", e); return null; }
}
