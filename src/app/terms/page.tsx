import { SiteFooter, SiteHeader } from "@/components/site-chrome";

export const metadata = { title: "Terms" };

// DRAFT — have this reviewed by a lawyer before launch.
export default function Terms() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-4 py-12 [&_h2]:mt-8 [&_h2]:text-3xl [&_h2]:font-bold [&_h2]:text-maroon-700 [&_p]:mt-3">
        <h1 className="text-5xl font-bold text-maroon-700">Terms of use</h1>
        <p className="text-muted">Draft for pilot — last updated December 2026</p>
        <h2>The service</h2>
        <p>DigiShagun provides a wedding page, a way to display your UPI details to guests, and a private ledger to record gifts. It is a record-keeping tool, not a payment service.</p>
        <h2>Payments between guests and families</h2>
        <p>Guest payments are made directly between the guest&apos;s and the family&apos;s banks via UPI. DigiShagun is not a party to these transfers, cannot reverse them, and is not responsible for payments sent to an incorrect UPI ID. Please double-check your UPI ID before publishing.</p>
        <h2>Gift records</h2>
        <p>Entries reported by guests are unverified until the family marks them received. The ledger is provided for convenience and is not a bank statement.</p>
        <h2>Plans and fees</h2>
        <p>Plans are a one-time fee per wedding, plus GST. We charge no commission on gifts.</p>
        <h2>Tax</h2>
        <p>We do not provide tax advice. Families are responsible for any tax or reporting obligations relating to gifts they receive.</p>
        <h2>Acceptable use</h2>
        <p>Don&apos;t use DigiShagun to collect money under false pretences, impersonate others, or upload content you don&apos;t have rights to. We may take down pages that do.</p>
      </main>
      <SiteFooter />
    </>
  );
}
