import type { Metadata } from "next";
import { CopyButton } from "./CopyButton";

export const metadata: Metadata = { title: "Pay your invoice", description: "Pay Anchor Painting with Zelle.", alternates: { canonical: "/pay" } };

const ZELLE = "(310) 363-2956";

export default function Pay() {
  return (
    <div className="px-4 pt-1 pb-10">
      <h1 className="headline text-[32px]">Pay your invoice</h1>
      <p className="pt-1 text-[17px] text-ink-2">Pay with Zelle from your own bank&apos;s app. No fees from us.</p>

      <section className="mt-5 rounded-[14px] border border-hairline bg-field p-5">
        <p className="text-[13px] font-semibold uppercase tracking-wide text-ink-2">Send with Zelle to</p>
        <p className="headline pt-1 text-[34px]">{ZELLE}</p>
        <CopyButton text="3103632956" />
      </section>

      <ol className="mt-5 grid gap-3 text-[17px]">
        {[
          "Open your bank's app and tap Zelle → Send.",
          `Enter ${ZELLE}.`,
          "Check the recipient name matches what Chavo gave you before sending.",
          "Add your job or invoice number in the memo.",
        ].map((t, i) => (
          <li key={t} className="flex gap-3"><span className="font-serif text-[22px] leading-none text-brush">{i + 1}</span>{t}</li>
        ))}
      </ol>

      <p className="mt-6 border-t border-hairline pt-4 text-[15px] text-ink-2">
        Zelle payments can&apos;t be reversed, so only send after your estimate is agreed. Prefer monthly payments? <span className="font-semibold text-ink">💳 Financing available</span> — ask Chavo.
      </p>
    </div>
  );
}
