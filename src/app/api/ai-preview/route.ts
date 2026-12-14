import { ok } from "@/lib/api";
import { quoteFromPhoto } from "@/lib/quote";

// Visitor "see it painted" preview. Calls OpenAI image edit; the photo is not stored.
// Cost guard: per-IP and per-instance daily caps (best-effort; fine for the proposal mockup).
const perIp = new Map<string, { n: number; day: string }>();
let global = { n: 0, day: "" };
const IP_CAP = 3, DAY_CAP = 40, MAX_BYTES = 3_000_000;

const PROMPT =
  "Edit this photo to show the same space after a professional paint job by Anchor Painting. Keep the exact camera angle, framing, layout, furniture, objects, people's absence or presence, and lighting identical. Only change painted surfaces: walls (or exterior siding/stucco) freshly painted in a clean, modern warm white or a tasteful neutral that suits the space, trim and doors crisp semi-gloss white, all patches, stains, peeling and scuffs gone, crisp clean edges. Photorealistic, no text, no logos.";

export async function POST(req: Request) {
  const key = process.env.OPENAI_API_KEY;
  if (!key) return ok({ error: "AI preview is offline right now." }, 503);

  const day = new Date().toISOString().slice(0, 10);
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const u = perIp.get(ip);
  const used = u && u.day === day ? u.n : 0;
  if (global.day !== day) global = { n: 0, day };
  if (used >= IP_CAP) return ok({ error: "You've used today's 3 free previews. Book your free estimate to see more." }, 429);
  if (global.n >= DAY_CAP) return ok({ error: "AI previews are busy today. Please try again tomorrow." }, 429);

  let file: File | null = null;
  try { const f = (await req.formData()).get("photo"); file = f instanceof File ? f : null; } catch {}
  if (!file || !/^image\/(jpeg|png|webp)$/.test(file.type) || file.size > MAX_BYTES || file.size < 1000)
    return ok({ error: "Please upload a JPG or PNG photo." }, 400);

  perIp.set(ip, { n: used + 1, day });
  global.n++;

  const f = new FormData();
  f.append("model", "gpt-image-2");
  f.append("prompt", PROMPT);
  f.append("size", "auto");
  f.append("quality", "medium");
  f.append("image", file, `photo.${file.type.split("/")[1]}`);
  const quoteP = file.arrayBuffer().then((b) => quoteFromPhoto(key, Buffer.from(b).toString("base64")));
  try {
    const r = await fetch("https://api.openai.com/v1/images/edits", { method: "POST", headers: { Authorization: `Bearer ${key}` }, body: f });
    const j = await r.json();
    if (!r.ok || !j.data?.[0]?.b64_json) {
      console.error("ai-preview openai", r.status, j.error?.message);
      perIp.set(ip, { n: used, day }); global.n--;
      return ok({ error: "We couldn't create a preview for that photo. Try another one." }, 502);
    }
    return ok({ image: `data:image/png;base64,${j.data[0].b64_json}`, quote: await quoteP });
  } catch (e) {
    console.error("ai-preview", e);
    perIp.set(ip, { n: used, day }); global.n--;
    return ok({ error: "Something went wrong. Please try again." }, 502);
  }
}
