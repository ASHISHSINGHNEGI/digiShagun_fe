import { cacheLife } from "next/cache";
import Link from "next/link";
import { VolunteerActivismIcon } from "./icons";
export { SiteHeader } from "./site-header";

export function SiteFooter() {
  return (
    <footer className="mt-auto bg-parchment border-t border-light-outline-variant">
      <div className="max-w-[1280px] mx-auto px-gutter-md py-gutter-lg md:py-gutter-xl flex flex-col gap-gutter-lg">
        <div className="flex flex-col md:flex-row items-center md:items-start justify-between gap-gutter-md md:gap-gutter-xl text-center md:text-left">
          <div className="flex flex-col items-center md:items-start gap-gutter-sm max-w-sm">
            <div className="flex items-center gap-gutter-sm">
              <span className="inline-flex items-center justify-center w-8 h-8 rounded-[10px] bg-light-primary-container text-light-on-primary-container">
                <VolunteerActivismIcon className="size-4" />
              </span>
              <span className="font-headline text-title-md md:text-title-lg text-light-primary">
                DigiShagun · शुभ शगुन
              </span>
            </div>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Shagun goes straight from your guests&apos; bank to yours through UPI. DigiShagun never holds money.
            </p>
          </div>

          <nav
            aria-label="Footer"
            className="flex flex-wrap items-center justify-center md:justify-end gap-x-gutter-lg gap-y-gutter-sm"
          >
            <Link href="/#why-use" className="font-body text-body-sm text-light-on-surface-variant hover:text-light-primary transition-colors">
              क्यों उपयोग करें
            </Link>
            <Link href="/#pricing" className="font-body text-body-sm text-light-on-surface-variant hover:text-light-primary transition-colors">
              Pricing
            </Link>
            <Link href="/#faq" className="font-body text-body-sm text-light-on-surface-variant hover:text-light-primary transition-colors">
              FAQ
            </Link>
            <Link href="/privacy" className="font-body text-body-sm text-light-on-surface-variant hover:text-light-primary transition-colors">
              Privacy
            </Link>
            <Link href="/terms" className="font-body text-body-sm text-light-on-surface-variant hover:text-light-primary transition-colors">
              Terms
            </Link>
            <a href="mailto:hello@digishagun.in" className="font-body text-body-sm text-light-on-surface-variant hover:text-light-primary transition-colors">
              Contact
            </a>
          </nav>
        </div>

        <div className="border-t border-light-outline-variant pt-gutter-md text-center">
          <p className="font-body text-body-sm text-light-on-surface-variant">
            © <Year /> DigiShagun. Made with love for Indian weddings.
          </p>
        </div>
      </div>
    </footer>
  );
}

async function Year() {
  "use cache";
  cacheLife("days");
  return <>{new Date().getFullYear()}</>;
}
