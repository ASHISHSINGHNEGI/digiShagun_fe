# DigiShagun frontend

Web app for DigiShagun: a wedding page where guests send **Shagun by UPI straight to the family's bank**, and a **private gift ledger** for the couple and both families. Built with Next.js 16 (App Router, Cache Components) and Tailwind, installable as a PWA.

DigiShagun never holds money. Guests pay the family's UPI ID from their own UPI app.

The API lives in a separate repo (**DigiShagun backend**). This app forwards `/api/*` to it (see the rewrite in [next.config.ts](next.config.ts)), so the browser only talks to this app, the session cookie stays first-party and no CORS is needed. Types are kept in this repo ([src/lib/types.ts](src/lib/types.ts)); nothing is shared with the backend as a package.

## Run it locally

Prerequisites: Node 22+ and the backend running (by default on `http://127.0.0.1:4000`; see its README).

```bash
cp .env.example .env.local
npm install
npm run dev                   # http://localhost:3000
```

Sign up, create a wedding, add a UPI ID and an event, choose a plan, and publish. Then open `/w/<your-link>` on a phone to try the guest flow.

| Command | What |
|---|---|
| `npm run dev` | Dev server |
| `npm run build` / `npm start` | Production build / run |
| `npm run lint` | ESLint, including React-compiler rules |

## How the pieces fit

### Guest flow (no login)
1. The guest opens `/w/<slug>` (server-rendered), picks an amount, and optionally adds a name, blessing, event and phone.
2. On a phone, the gift is recorded as **pending** and the UPI app opens through a `upi://pay` link. On a computer, a QR code with the amount filled in is shown instead.
3. When the guest comes back and taps **Payment done**, the gift is marked guest-confirmed, which still isn't proof of payment.
4. A static "Scan & Pay with any UPI app" QR code and the UPI ID are always visible, together with a "Tell the family" path for guests who paid by scanning.

The guest flow is in [src/components/give-shagun.tsx](src/components/give-shagun.tsx). Wedding pages are `noindex`.

### Family dashboard (signed in, `/dashboard`)
| Tab | What it does |
|---|---|
| Overview | Setup checklist, received vs awaiting totals, received by event, digital vs cash split, running total over time, latest blessings |
| Gift ledger | Filters, bulk **Mark received**, add cash/cheque/gift items, edit, delete, CSV export (from the API), PDF register (client-side jsPDF) |
| Page & events | Details, theme, cover photo, UPI ID with live QR preview, suggested amounts, events (up to the plan limit), publish |
| Share | Copy link, WhatsApp/SMS with a pre-filled message, page QR as PNG, printable Shagun card for the venue |
| Thank-yous | Templates with `{name}` `{amount}` `{event}` `{couple}`; send through the family's own WhatsApp/SMS, then recorded as thanked |
| Guests | Private guest list, RSVP, paste or CSV import |
| Family | One-time invite links (7 days) for the other family or a planner, seat limits, remove / leave |
| Plan | Razorpay Checkout (or pilot activation), upgrades only |
| Activity | Audit log of every important change and who made it |

[src/proxy.ts](src/proxy.ts) sends signed-out visitors on `/dashboard` and `/invite` to the login page; the backend still checks access on every request.

## Configuration

| Variable | Notes |
|---|---|
| `API_URL` | Where the backend is, used server-side and by the `/api` rewrite. Default `http://127.0.0.1:4000` |
| `NEXT_PUBLIC_APP_URL` | Public URL of this app, used in share links and QR codes |

## Before a public launch

- **NPCI branding:** replace the placeholder in [src/components/upi-mark.tsx](src/components/upi-mark.tsx) with the official BHIM/UPI logo from NPCI's brand kit (at least 10% of the QR height).
- **UPI intent links:** some UPI apps restrict pre-filled-amount links to personal (non-merchant) UPI IDs. The guest flow already falls back to "copy the UPI ID and pay manually" and to the QR code. Test with GPay, PhonePe, Paytm and BHIM on real phones.
- **Legal:** the privacy notice and terms are marked DRAFT. They need a lawyer's review for DPDP 2023, GST invoicing and the refund policy.
- **Fonts:** jsPDF's built-in fonts have no ₹ glyph or Devanagari, so the PDF prints "Rs." and Hindi names won't render. Embed a Unicode font (for example Noto Sans) if needed.

## Not built yet (P1 from the spec)
Guest gifts through Razorpay payment links, custom domains, Hindi localisation, analytics (PostHog), and error monitoring (Sentry).
