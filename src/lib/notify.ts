import "server-only";

/** Free push alert to Chavo's phone via ntfy.sh (he subscribes to the secret topic in the ntfy app).
 *  No customer phone numbers in the alert: it only says a lead arrived and links to /admin. */
export async function notifyOwner(title: string, message: string) {
  const topic = process.env.NTFY_TOPIC;
  if (!topic) return;
  try {
    await fetch(`https://ntfy.sh/${topic}`, {
      method: "POST",
      headers: { Title: title, Tags: "house,art", Priority: "high", Click: `${process.env.NEXT_PUBLIC_SITE_URL || "https://anchor-painting.vercel.app"}/admin` },
      body: message,
      signal: AbortSignal.timeout(4000),
    });
  } catch (e) { console.error("notifyOwner", e); }
}
