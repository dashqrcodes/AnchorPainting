import { z } from "zod";
import { body, fail, ok } from "@/lib/api";

// Free, keyless, commercial-OK sources: US Census Geocoder + National Weather Service (api.weather.gov).
const S = z.object({ address: z.string().trim().min(5, "Enter a street address").max(200) });
const UA = { "User-Agent": "anchor-painting-dashboard (anchorpainting.net)", Accept: "application/geo+json" };
const hits = new Map<string, { n: number; t: number }>();

type Period = { name: string; startTime: string; isDaytime: boolean; temperature: number; windSpeed: string; shortForecast: string; probabilityOfPrecipitation: { value: number | null } };

export async function POST(req: Request) {
  try {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    const h = hits.get(ip); const now = Date.now();
    if (h && now - h.t < 60_000 && h.n >= 10) return ok({ error: "Slow down a little and try again in a minute." }, 429);
    hits.set(ip, h && now - h.t < 60_000 ? { n: h.n + 1, t: h.t } : { n: 1, t: now });

    const { address } = await body(req, S);
    const g = await fetch(`https://geocoding.geo.census.gov/geocoder/locations/onelineaddress?${new URLSearchParams({ address, benchmark: "Public_AR_Current", format: "json" })}`, { cache: "no-store" });
    const m = (await g.json())?.result?.addressMatches?.[0];
    if (!m) return ok({ error: "Couldn't find that address. Include street, city and ZIP." }, 404);
    const lat = +m.coordinates.y.toFixed(4), lon = +m.coordinates.x.toFixed(4);

    const p = await fetch(`https://api.weather.gov/points/${lat},${lon}`, { headers: UA, cache: "no-store" });
    const url = (await p.json())?.properties?.forecast;
    const periods: Period[] = url ? (await (await fetch(url, { headers: UA, cache: "no-store" })).json())?.properties?.periods ?? [] : [];

    const days = periods.filter((x) => x.isDaytime).slice(0, 7).map((d) => {
      const night = periods.find((x) => !x.isDaytime && x.startTime > d.startTime);
      const rain = d.probabilityOfPrecipitation?.value ?? 0;
      const low = night?.temperature ?? null;
      const wind = Math.max(...(d.windSpeed.match(/\d+/g) ?? ["0"]).map(Number));
      // Rule of thumb for exterior latex: 50°F+ while painting and drying, low rain chance, not too windy.
      const verdict = d.temperature >= 55 && (low ?? 50) >= 45 && rain <= 20 && wind <= 15 ? "Good" : d.temperature >= 50 && rain <= 40 && wind <= 20 ? "OK" : "Skip";
      return { name: d.name, high: d.temperature, low, rain, wind: d.windSpeed, forecast: d.shortForecast, verdict };
    });
    return ok({ address: m.matchedAddress, lat, lon, days });
  } catch (e) { return fail(e); }
}
