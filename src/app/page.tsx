import { Pricing } from "@/components/pricing";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { ButtonLink, Diya } from "@/components/ui";

const steps = [
  {
    title: "Create your wedding page",
    body: "Add your names, events — Mehendi, Sangeet, Pheras — venues, a photo and a few words for your guests.",
  },
  {
    title: "Share the link or QR",
    body: "Send it on WhatsApp or print the QR on your card. Guests scan with any UPI app — GPay, PhonePe, Paytm, BHIM.",
  },
  {
    title: "See every blessing",
    body: "A private ledger shows who gave what, for which event. Mark gifts received, add cash envelopes, export, and say thank you.",
  },
];

const features = [
  ["Money goes straight to you", "Guests pay your UPI ID directly. No wallet, no middleman, no commission on Shagun — ever."],
  ["Made for every age", "Large text, big buttons and simple steps, so Nani and Dadaji can give their blessings without help."],
  ["Honest records", "Gifts guests report stay “awaiting confirmation” until you see the money and mark them received."],
  ["Cash envelopes too", "Count the envelopes after the function and add them in seconds — your ledger has everything."],
  ["Both families, one plan", "Invite parents from both sides to share the same dashboard at no extra cost."],
  ["Thank-you notes", "Ready-made, personal thank-you messages you can send on WhatsApp with one tap."],
];

const faqs = [
  ["Does DigiShagun hold or touch our money?", "No. Guests pay your own UPI ID from their own UPI app. The money moves bank to bank through UPI. We only keep the record of who sent blessings."],
  ["How do we know a gift really arrived?", "When a guest sends Shagun through the page, it appears as “awaiting confirmation”. Once you see it in your bank app, tap “Mark received”. Only received gifts count in your totals."],
  ["Can guests abroad send Shagun?", "Yes — anyone with an Indian UPI app (including NRIs with UPI on international numbers) can scan and pay in rupees."],
  ["Who can see the gift ledger?", "Only you and the family members you invite. Guests see the invitation and the payment details — never the ledger or anyone else's gift."],
  ["Do guests need to sign up?", "No. Guests just open the link or scan the QR. Name and message are optional."],
  ["Is there a fee on each gift?", "Never. You pay once for your wedding plan. Shagun is 100% yours."],
];

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main>
        {/* Hero */}
        <section className="relative overflow-hidden">
          <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 pb-16 pt-12 md:grid-cols-[1.1fr_0.9fr] md:pt-20">
            <div>
              <p className="mb-4 inline-flex items-center gap-2 rounded-full bg-gold-100 px-3 py-1 font-semibold text-gold-700">
                <Diya className="size-5" /> Shagun, the digital way
              </p>
              <h1 className="text-5xl font-bold leading-[1.05] text-maroon-700 sm:text-6xl">
                Blessings from near and far, beautifully recorded.
              </h1>
              <p className="mt-5 max-w-xl text-xl text-muted">
                A wedding page your guests will love, UPI Shagun that goes straight to your bank, and a private ledger of
                every gift — for the couple and both families.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <ButtonLink href="/signup" size="lg">Create your wedding page</ButtonLink>
                <ButtonLink href="/#how" size="lg" variant="secondary">How it works</ButtonLink>
              </div>
              <p className="mt-4 text-muted">One-time price per wedding. No commission on gifts.</p>
            </div>

            {/* Invitation preview */}
            <div className="ornate mx-auto w-full max-w-sm rounded-[1.75rem] p-7 text-center shadow-xl" aria-hidden>
              <p className="text-sm uppercase tracking-[0.3em] text-gold-700">Shubh Vivah</p>
              <p className="mt-3 font-display text-5xl font-bold text-maroon-700">Riya</p>
              <p className="font-display text-3xl text-gold-500">&amp;</p>
              <p className="font-display text-5xl font-bold text-maroon-700">Aryan</p>
              <div className="divider-motif my-5"><Diya className="size-6" /></div>
              <p className="font-semibold">Saturday, 14 February 2027</p>
              <p className="text-muted">Jaipur</p>
              <div className="mt-6 rounded-2xl bg-maroon-700 px-5 py-4 text-white">
                <p className="font-display text-2xl">Give Shagun</p>
                <p className="text-sm text-white/80">Scan &amp; Pay with any UPI app</p>
              </div>
              <div className="mt-4 flex justify-center gap-2">
                {["₹501", "₹1,100", "₹2,100"].map((a) => (
                  <span key={a} className="rounded-full border border-gold-300 bg-gold-100 px-3 py-1 font-semibold text-gold-700">{a}</span>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* How it works */}
        <section id="how" className="border-y border-line bg-paper py-16">
          <div className="mx-auto max-w-6xl px-4">
            <h2 className="text-center text-4xl font-bold text-maroon-700">How it works</h2>
            <ol className="mt-10 grid gap-6 md:grid-cols-3">
              {steps.map((s, i) => (
                <li key={s.title} className="rounded-[var(--radius-card)] border border-line bg-ivory p-6">
                  <span className="flex size-11 items-center justify-center rounded-full bg-maroon-700 font-display text-2xl font-bold text-white">{i + 1}</span>
                  <h3 className="mt-4 text-2xl font-semibold">{s.title}</h3>
                  <p className="mt-2 text-muted">{s.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Features */}
        <section className="py-16">
          <div className="mx-auto max-w-6xl px-4">
            <h2 className="text-center text-4xl font-bold text-maroon-700">An occasion, not a transaction</h2>
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {features.map(([t, b]) => (
                <div key={t} className="rounded-[var(--radius-card)] border border-line bg-paper p-6">
                  <h3 className="text-2xl font-semibold text-ink">{t}</h3>
                  <p className="mt-2 text-muted">{b}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Pricing */}
        <section id="pricing" className="border-y border-line bg-paper py-16">
          <div className="mx-auto max-w-6xl px-4">
            <h2 className="text-center text-4xl font-bold text-maroon-700">Simple, one-time pricing</h2>
            <p className="mx-auto mt-3 max-w-xl text-center text-muted">
              One plan per wedding — both families share it. No subscription. No commission on Shagun.
            </p>
            <div className="mt-10"><Pricing /></div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="py-16">
          <div className="mx-auto max-w-3xl px-4">
            <h2 className="text-center text-4xl font-bold text-maroon-700">Questions families ask</h2>
            <div className="mt-8 flex flex-col gap-3">
              {faqs.map(([q, a]) => (
                <details key={q} className="group rounded-2xl border border-line bg-paper px-5 py-4">
                  <summary className="cursor-pointer list-none text-lg font-semibold marker:hidden">
                    <span className="flex items-center justify-between gap-4">
                      {q}
                      <span className="text-2xl text-gold-500 transition-transform group-open:rotate-45" aria-hidden>+</span>
                    </span>
                  </summary>
                  <p className="mt-3 text-muted">{a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
