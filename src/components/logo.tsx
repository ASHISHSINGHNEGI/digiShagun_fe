import Link from "next/link";

export function Logo({ href = "/", light = false }: { href?: string; light?: boolean }) {
  return (
    <Link href={href} className="inline-flex items-center gap-2.5" aria-label="DigiShagun home">
      <svg viewBox="0 0 40 40" className="size-9" aria-hidden>
        <rect width="40" height="40" rx="11" fill={light ? "#fffdf8" : "#7a1f2b"} />
        <path d="M20 8c2.6 4.2 4.2 6.8 4.2 9.3a4.2 4.2 0 0 1-8.4 0C15.8 14.8 17.4 12.2 20 8z" fill="#e3c77f" />
        <path d="M9 23h22c-1.3 5-5.6 8.5-11 8.5S10.3 28 9 23z" fill={light ? "#7a1f2b" : "#fffdf8"} />
      </svg>
      <span className={`font-display text-2xl font-bold tracking-wide ${light ? "text-white" : "text-maroon-700"}`}>
        DigiShagun
      </span>
    </Link>
  );
}
