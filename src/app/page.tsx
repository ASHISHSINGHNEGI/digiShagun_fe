import Link from "next/link";
import { HeroCard } from "@/components/hero-card";
import {
  AddIcon,
  AutoAwesomeIcon,
  CheckCircleIcon,
  CloseIcon,
  VerifiedIcon,
  WarningIcon,
} from "@/components/icons";
import { Pricing } from "@/components/pricing";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";

const steps = [
  {
    title: "Create your wedding page",
    body: "Add couple names, events — Mehendi, Sangeet, Pheras — venues, your UPI ID, and a warm welcome note for guests.",
  },
  {
    title: "Share the link or QR",
    body: "Send on WhatsApp invites or print the Shubh Vivah QR card at the venue. Guests pay with GPay, PhonePe, Paytm, or BHIM.",
  },
  {
    title: "See every blessing",
    body: "One private ledger shows who gave what, for which ceremony. Mark UPI gifts confirmed, add cash envelopes, and send thank-yous.",
  },
];

const features = [
  [
    "Money goes straight to you",
    "Guests pay your UPI ID directly. No wallet, no middleman, no commission on Shagun — ever.",
  ],
  [
    "Made for every age",
    "Large text, big buttons, and Hindi/English clarity so Nani and Dadaji can give their blessings without help.",
  ],
  [
    "Honest records",
    "Gifts guests report stay “awaiting confirmation” until you verify the credit in your bank and mark them received.",
  ],
  [
    "Cash envelopes too (नकद लिफ़ाफ़े भी)",
    "Count physical cash envelopes after the function and add them in seconds — your family ledger has everything.",
  ],
  [
    "Both families, one plan",
    "Invite parents from both the bride and groom's side to share the same dashboard at no extra cost.",
  ],
  [
    "WhatsApp thank-you notes",
    "Ready-made, personal thank-you messages in English or Hindi that you can send on WhatsApp with one tap.",
  ],
];

const faqs = [
  [
    "Does DigiShagun hold or touch our money?",
    "Never. Every UPI Shagun goes directly from your guest's bank account (GPay, PhonePe, Paytm, BHIM) to your family's UPI ID with 0% commission.",
  ],
  [
    "How does this help with the ₹10 / ₹20 / ₹50 note shortage?",
    "Guests can send ₹11, ₹51, ₹101, or ₹501 digitally in 5 seconds, so you never have to stand in bank queues or pay ₹1,400–₹1,500 in the black market for ₹1,000 worth of ₹10 notes.",
  ],
  [
    "Can we still accept cash envelopes (नकद लिफ़ाफ़े) and record them?",
    "Yes! Elders who prefer giving cash envelopes at the mandap can do so as always, and you can log those envelopes in the same DigiShagun ledger in seconds.",
  ],
  [
    "How do we know a gift really arrived?",
    "Your bank sends an instant UPI credit alert, and entries stay marked “awaiting confirmation” until your family confirms receipt in one tap. Only received gifts count in your totals.",
  ],
  [
    "Do guests need to download an app or sign up?",
    "No app or sign-up required. Guests simply open your wedding link or scan the QR code and pay using their existing UPI app.",
  ],
  [
    "Who can see the gift ledger, and can guests abroad send Shagun?",
    "Only you and the family members you invite can view the ledger. Guests only see the invitation and UPI payment details. Anyone with an Indian UPI app (including NRIs with UPI on international numbers) can pay in rupees.",
  ],
];

export default function Home() {
  return (
    <div id="top" className="min-h-screen flex flex-col">
      <SiteHeader />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="max-w-[1280px] mx-auto px-gutter-md py-gutter-xl md:py-section">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg lg:gap-gutter-xl items-center">
            {/* Left Copy */}
            <div className="lg:col-span-7 flex flex-col items-start gap-gutter-md md:gap-gutter-lg">
              <span className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-gold-soft text-on-gold-soft">
                <AutoAwesomeIcon className="size-4 shrink-0" />
                <span className="font-label text-label-sm">शुभ शगुन · Shagun, the digital way</span>
              </span>

              <h1 className="font-display text-display-lg-mobile md:text-display-lg text-light-primary text-balance">
                Blessings from near and far, beautifully recorded.
              </h1>

              <p className="font-body text-body-md md:text-body-lg text-light-on-surface-variant max-w-prose text-pretty">
                A wedding page your guests will love, direct UPI Shagun straight to your bank, and one private family ledger for both digital blessings and cash envelopes (
                <span className="text-light-primary font-medium">नकद लिफ़ाफ़े</span>).
              </p>

              <div className="w-full sm:w-auto flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-gutter-sm md:gap-gutter-md">
                <Link
                  href="/signup"
                  className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-md min-h-[48px] rounded-[10px] bg-light-primary-container text-light-on-primary-container hover:bg-light-primary transition-colors duration-150 ease-out font-label text-label-lg whitespace-nowrap"
                >
                  Create your wedding page
                </Link>

                <a
                  href="#why-use"
                  className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-md min-h-[48px] rounded-[10px] bg-light-surface-container-lowest text-light-primary border border-light-outline-variant hover:bg-parchment-card transition-colors duration-150 ease-out font-label text-label-lg whitespace-nowrap"
                >
                  क्यों उपयोग करें · Why use this
                </a>
              </div>

              <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums text-balance">
                One-time plan per wedding · 0% commission · GPay, PhonePe, Paytm &amp; BHIM
              </p>
            </div>

            {/* Right Wedding Card Preview */}
            <div className="lg:col-span-5">
              <HeroCard />
            </div>
          </div>
        </section>

        {/* Why to Use This (Hindi + English Indian Market Section) */}
        <section id="why-use" className="bg-parchment-card border-y border-light-outline-variant py-gutter-xl md:py-section">
          <div className="max-w-[1280px] mx-auto px-gutter-md flex flex-col gap-gutter-lg md:gap-gutter-xl">
            <div className="flex flex-col md:items-center md:text-center gap-gutter-xs md:gap-gutter-sm max-w-3xl md:mx-auto">
              <span className="font-label text-label-sm md:text-label-lg text-light-secondary">
                क्यों उपयोग करें · WHY USE DIGISHAGUN
              </span>
              <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-primary text-balance">
                शगुन डिजिटल, हिसाब पूरा — अब छुट्टे नोटों की चिंता नहीं
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                आजकल शादी-ब्याह में ₹10, ₹20, ₹50 और ₹100 के नए नोट बैंक या RBI से भी आसानी से नहीं मिलते। ब्लैक मार्केट में ₹1,000 के नोटों के लिए ₹1,400 से ₹1,500 तक देने पड़ते हैं। DigiShagun परिवारों को इस अतिरिक्त खर्च से बचाता है।
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md md:gap-gutter-lg items-stretch">
              {/* Problem Card */}
              <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md md:p-gutter-lg flex flex-col gap-gutter-sm md:gap-gutter-md">
                <header className="flex items-center gap-gutter-sm">
                  <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-error-container text-light-on-error-container shrink-0">
                    <WarningIcon className="size-5" />
                  </span>
                  <div className="flex flex-col">
                    <h3 className="font-title text-title-md md:text-title-lg text-light-error md:text-light-on-surface">
                      पुरानी परेशानी · The Paper Note Hassle
                    </h3>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      Why families lose money before the wedding
                    </p>
                  </div>
                </header>

                <ul className="flex flex-col gap-gutter-sm md:gap-gutter-md">
                  <li className="flex items-start gap-gutter-sm">
                    <CloseIcon className="size-5 text-light-error mt-0.5 shrink-0" />
                    <p className="font-body text-body-sm md:text-body-md text-light-on-surface-variant tabular-nums">
                      <strong className="text-light-on-surface font-semibold">Lack of paper currency:</strong> Weeks spent visiting banks and RBI counters searching for ₹10, ₹20, ₹50, and ₹100 notes.
                    </p>
                  </li>
                  <li className="flex items-start gap-gutter-sm">
                    <CloseIcon className="size-5 text-light-error mt-0.5 shrink-0" />
                    <p className="font-body text-body-sm md:text-body-md text-light-on-surface-variant tabular-nums">
                      <strong className="text-light-on-surface font-semibold">Black-market markup:</strong> Paying ₹1,400–₹1,500 in black just to buy ₹1,000 worth of ₹10 notes.
                    </p>
                  </li>
                  <li className="flex items-start gap-gutter-sm">
                    <CloseIcon className="size-5 text-light-error mt-0.5 shrink-0" />
                    <p className="font-body text-body-sm md:text-body-md text-light-on-surface-variant">
                      <strong className="text-light-on-surface font-semibold">Scattered records:</strong> Torn envelopes (लिफ़ाफ़े) and handwritten diaries that are hard for both families to reconcile.
                    </p>
                  </li>
                </ul>
              </article>

              {/* Solution Card */}
              <article className="h-full bg-light-surface-container-lowest border-2 border-light-primary rounded-md p-gutter-md md:p-gutter-lg flex flex-col gap-gutter-sm md:gap-gutter-md">
                <header className="flex items-center gap-gutter-sm">
                  <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-gold-soft text-on-gold-soft shrink-0">
                    <VerifiedIcon className="size-5" />
                  </span>
                  <div className="flex flex-col">
                    <h3 className="font-title text-title-md md:text-title-lg text-light-primary">
                      DigiShagun समाधान · Both Digital &amp; Cash
                    </h3>
                    <p className="font-body text-body-sm text-light-secondary">
                      Zero black-market cost, complete family ledger
                    </p>
                  </div>
                </header>

                <ul className="flex flex-col gap-gutter-sm md:gap-gutter-md">
                  <li className="flex items-start gap-gutter-sm">
                    <CheckCircleIcon className="size-5 text-light-tertiary mt-0.5 shrink-0" />
                    <p className="font-body text-body-sm md:text-body-md text-light-on-surface-variant tabular-nums">
                      <strong className="text-light-on-surface font-semibold">₹0 extra fee:</strong> Guests send ₹11, ₹51, ₹101, or ₹501 directly to your bank via UPI — no black-market note buying needed.
                    </p>
                  </li>
                  <li className="flex items-start gap-gutter-sm">
                    <CheckCircleIcon className="size-5 text-light-tertiary mt-0.5 shrink-0" />
                    <p className="font-body text-body-sm md:text-body-md text-light-on-surface-variant">
                      <strong className="text-light-on-surface font-semibold">Cash + Digital together:</strong> नकद लिफ़ाफ़े भी स्वीकार करें और डिजिटल शगुन के साथ एक ही रजिस्टर में दर्ज करें।
                    </p>
                  </li>
                  <li className="flex items-start gap-gutter-sm">
                    <CheckCircleIcon className="size-5 text-light-tertiary mt-0.5 shrink-0" />
                    <p className="font-body text-body-sm md:text-body-md text-light-on-surface-variant">
                      <strong className="text-light-on-surface font-semibold">Built for Indian elders:</strong> Clear Hindi &amp; English labels so Nani, Dadaji, and relatives everywhere can bless with confidence.
                    </p>
                  </li>
                </ul>
              </article>
            </div>
          </div>
        </section>

        {/* How it works */}
        <section id="how-it-works" className="max-w-[1280px] mx-auto px-gutter-md py-gutter-xl md:py-section flex flex-col gap-gutter-md md:gap-gutter-xl">
          <div className="md:text-center flex flex-col gap-gutter-xs">
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-primary">
              How it works
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant">
              तीन आसान कदम · Ready in under 2 minutes
            </p>
          </div>

          <ol className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md md:gap-gutter-lg items-stretch">
            {steps.map((step, i) => (
              <li
                key={step.title}
                className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md md:p-gutter-lg flex flex-col gap-gutter-xs md:gap-gutter-md"
              >
                <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-primary-container text-light-on-primary-container font-headline text-title-md tabular-nums">
                  {i + 1}
                </span>
                <h3 className="font-headline text-headline-sm text-light-on-surface">
                  {step.title}
                </h3>
                <p className="font-body text-body-sm md:text-body-md text-light-on-surface-variant text-pretty">
                  {step.body}
                </p>
              </li>
            ))}
          </ol>
        </section>

        {/* An occasion, not a transaction */}
        <section className="bg-parchment-card border-y border-light-outline-variant py-gutter-xl md:py-section">
          <div className="max-w-[1280px] mx-auto px-gutter-md flex flex-col gap-gutter-lg md:gap-gutter-xl">
            <div className="md:text-center flex flex-col gap-gutter-xs">
              <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-primary">
                An occasion, not a transaction
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant">
                परिवार और संस्कारों के लिए बनाया गया
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md md:gap-gutter-lg items-stretch">
              {features.map(([title, body]) => (
                <article
                  key={title}
                  className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md md:p-gutter-lg flex flex-col gap-gutter-xs"
                >
                  <h3 className="font-title text-title-md md:text-title-lg text-light-on-surface">
                    {title}
                  </h3>
                  <p className="font-body text-body-sm md:text-body-md text-light-on-surface-variant">
                    {body}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Simple, one-time pricing */}
        <section id="pricing" className="max-w-[1280px] mx-auto px-gutter-md py-gutter-xl md:py-section flex flex-col items-center gap-gutter-lg md:gap-gutter-xl">
          <div className="text-center flex flex-col gap-gutter-xs max-w-xl">
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-primary">
              Simple, one-time pricing
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant">
              One plan per wedding — both families share it. No subscription. 0% commission on Shagun.
            </p>
          </div>

          <Pricing />
        </section>

        {/* FAQ */}
        <section id="faq" className="bg-parchment-card border-t border-light-outline-variant py-gutter-xl md:py-section">
          <div className="max-w-[1280px] mx-auto px-gutter-md flex flex-col items-center gap-gutter-lg md:gap-gutter-xl">
            <div className="text-center flex flex-col gap-gutter-xs">
              <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-primary">
                Questions families ask
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant">
                परिवारों के आम सवाल
              </p>
            </div>

            <div className="w-full max-w-3xl flex flex-col gap-gutter-sm">
              {faqs.map(([question, answer], idx) => (
                <details
                  key={question}
                  open={idx === 0}
                  className="group bg-light-surface-container-lowest border border-light-outline-variant rounded-md px-gutter-md md:px-gutter-lg py-gutter-sm md:py-gutter-md"
                >
                  <summary className="flex items-center justify-between gap-gutter-sm md:gap-gutter-md list-none cursor-pointer marker:hidden">
                    <span className="font-title text-title-md text-light-on-surface">{question}</span>
                    <AddIcon className="size-5 text-light-secondary shrink-0 transition-transform duration-150 group-open:rotate-45" />
                  </summary>
                  <div className="pt-gutter-xs md:pt-gutter-sm">
                    <p className="font-body text-body-sm md:text-body-md text-light-on-surface-variant">
                      {answer}
                    </p>
                  </div>
                </details>
              ))}
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
