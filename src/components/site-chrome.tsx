import { cacheLife } from "next/cache";
import Link from "next/link";
import { Logo } from "./logo";
import { ButtonLink } from "./ui";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-line/70 bg-ivory/90 backdrop-blur">
      <div className="mx-auto flex h-18 max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <Logo />
        <nav className="flex items-center gap-2 sm:gap-4">
          <Link href="/#pricing" className="hidden px-2 font-semibold text-muted hover:text-maroon-700 sm:block">Pricing</Link>
          <Link href="/#faq" className="hidden px-2 font-semibold text-muted hover:text-maroon-700 sm:block">FAQ</Link>
          <Link href="/login" className="px-2 font-semibold text-maroon-700">Sign in</Link>
          <ButtonLink href="/signup" size="sm">Get started</ButtonLink>
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-line bg-paper">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:flex-row sm:items-start sm:justify-between">
        <div className="max-w-sm">
          <Logo />
          <p className="mt-3 text-muted">
            Shagun goes straight from your guests&apos; bank to yours through UPI. DigiShagun never holds money.
          </p>
        </div>
        <nav className="flex flex-wrap gap-x-6 gap-y-2 font-semibold text-muted">
          <Link href="/#pricing" className="hover:text-maroon-700">Pricing</Link>
          <Link href="/privacy" className="hover:text-maroon-700">Privacy</Link>
          <Link href="/terms" className="hover:text-maroon-700">Terms</Link>
          <a href="mailto:hello@digishagun.in" className="hover:text-maroon-700">Contact</a>
        </nav>
      </div>
      <p className="pb-8 text-center text-sm text-muted">© <Year /> DigiShagun. Made with love for Indian weddings.</p>
    </footer>
  );
}

async function Year() {
  "use cache";
  cacheLife("days");
  return <>{new Date().getFullYear()}</>;
}
