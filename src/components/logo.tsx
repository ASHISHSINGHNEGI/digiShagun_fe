import Link from "next/link";
import { VolunteerActivismIcon } from "./icons";

export function Logo({
  href = "/",
  light = false,
  showSubtitle = false,
}: {
  href?: string;
  light?: boolean;
  showSubtitle?: boolean;
}) {
  return (
    <Link href={href} className="inline-flex items-center gap-gutter-sm shrink-0" aria-label="DigiShagun home">
      <span
        className={`inline-flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-[10px] ${
          light
            ? "bg-light-on-primary text-light-primary-container"
            : "bg-light-primary-container text-light-on-primary-container"
        }`}
      >
        <VolunteerActivismIcon className="size-5" />
      </span>
      <span className="flex items-center gap-gutter-xs">
        <span
          className={`font-headline text-title-md sm:text-title-lg ${
            light ? "text-white" : "text-light-primary"
          }`}
        >
          DigiShagun
        </span>
        {showSubtitle && (
          <span
            className={`hidden sm:inline font-label text-label-sm ${
              light ? "text-white/80" : "text-light-secondary"
            }`}
          >
            · शुभ शगुन
          </span>
        )}
      </span>
    </Link>
  );
}
