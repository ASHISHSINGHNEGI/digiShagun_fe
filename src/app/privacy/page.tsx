import { SiteFooter, SiteHeader } from "@/components/site-chrome";

export const metadata = { title: "Privacy notice" };

// DRAFT — have this reviewed by a lawyer for DPDP Act 2023 compliance before launch.
export default function Privacy() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-4 py-12 [&_h2]:mt-8 [&_h2]:text-3xl [&_h2]:font-bold [&_h2]:text-maroon-700 [&_p]:mt-3 [&_li]:mt-1.5 [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:pl-6">
        <h1 className="text-5xl font-bold text-maroon-700">Privacy notice</h1>
        <p className="text-muted">Draft for pilot — last updated December 2026</p>

        <h2>What we collect and why</h2>
        <ul>
          <li><b>Family accounts:</b> name, email, optional phone, password (stored only as a secure hash) — to let you manage your wedding.</li>
          <li><b>Wedding page:</b> names, dates, venues, photos, message and the UPI ID you choose to show — to build the invitation your guests see.</li>
          <li><b>Guests:</b> no account needed. If a guest chooses to, they share their name, a blessing and phone number with the family. Guests may give anonymously.</li>
          <li><b>Guest list:</b> contacts you add yourself, private to your wedding&apos;s family members.</li>
        </ul>

        <h2>Money</h2>
        <p>
          DigiShagun never receives, holds or moves guests&apos; money. Guests pay the family&apos;s UPI ID from their own UPI app. We never see UPI PINs,
          bank account numbers or card details. Plan purchases are processed by Razorpay, an RBI-authorised payment aggregator.
        </p>

        <h2>Who can see what</h2>
        <ul>
          <li>The public wedding page shows only invitation details and the UPI ID — never the guest list or anyone&apos;s gift.</li>
          <li>The gift ledger, guest list and activity log are visible only to family members invited to that wedding.</li>
          <li>We do not sell personal data or use it for advertising.</li>
        </ul>

        <h2>Your rights</h2>
        <p>
          You can view and correct your data in the app, export your gift ledger, and delete your account at any time from <b>Account &amp; privacy</b>.
          Deleting your account removes weddings you own alone and all their data. Guests can ask the family — or us — to remove their entry.
        </p>

        <h2>How long we keep data</h2>
        <p>
          Draft weddings that never start a plan are deleted after 90 days. When a plan ends, the page goes offline; the family keeps access to their ledger until they delete it.
        </p>

        <h2>Contact</h2>
        <p>Grievance officer / questions: <a className="font-semibold text-maroon-700 underline" href="mailto:privacy@digishagun.in">privacy@digishagun.in</a></p>
      </main>
      <SiteFooter />
    </>
  );
}
