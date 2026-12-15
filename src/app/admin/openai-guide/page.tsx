import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Set up your AI account", robots: { index: false, follow: false } };

const STEPS: [string, React.ReactNode][] = [
  ["Create your account", <>Go to <a className="underline" href="https://platform.openai.com/signup" target="_blank" rel="noreferrer">platform.openai.com</a> and sign up with your business email.</>],
  ["Verify your business", <>Open <a className="underline" href="https://platform.openai.com/settings/organization/general" target="_blank" rel="noreferrer">Settings → Organization</a> and tap <b>Verify Organization</b>. OpenAI requires this before its picture models work. Have your ID ready, and take a clear photo: OpenAI may not let you retry. Access can take ~15 minutes to turn on.</>],
  ["Add a card and credit", <>In <b>Settings → Billing</b>, add your card and buy credit. <b>$20</b> covers about 400 customer previews.</>],
  ["Set a spending limit", <>In <b>Settings → Limits</b>, set a monthly budget (we suggest $20). It stops charges at your cap, so there are no surprises.</>],
  ["Create your key", <>Open <a className="underline" href="https://platform.openai.com/api-keys" target="_blank" rel="noreferrer">API keys</a> → <b>Create new secret key</b>. Name it &ldquo;Anchor website&rdquo;. Copy it — it starts with <code>sk-</code> and is shown only once.</>],
  ["Hand it over safely", <>Give the key to David privately (in person or a quick call). <b>Don&apos;t text or email it</b> — anyone who has it can spend your credit. He plugs it in and your site starts using your account.</>],
];

export default function Guide() {
  return (
    <div className="px-4 pt-1 pb-10">
      <p className="text-[13px] font-semibold uppercase tracking-wide text-brush">About 10 minutes</p>
      <h1 className="headline text-[32px]">Set up your AI account</h1>
      <p className="pt-2 text-[17px] text-ink-2">
        The &ldquo;see your project and what it can cost&rdquo; tool uses OpenAI. Each customer preview costs about <b>4–6¢</b>, billed to your own OpenAI account.
      </p>
      <ol className="mt-5 divide-y divide-hairline border-y border-hairline">
        {STEPS.map(([t, d], i) => (
          <li key={t} className="flex gap-4 py-4">
            <span className="font-serif text-[26px] leading-none text-brush">{i + 1}</span>
            <div><p className="font-semibold">{t}</p><p className="pt-1 text-[15px] text-ink-2">{d}</p></div>
          </li>
        ))}
      </ol>
      <p className="pt-4 text-[13px] text-ink-2">If a preview fails after setup, the verification may still be turning on. Wait 15 minutes and try again.</p>
      <Link href="/admin" className="mt-6 flex min-h-14 items-center justify-center rounded-[14px] bg-navy text-[19px] font-bold text-white">Back to my page</Link>
    </div>
  );
}
