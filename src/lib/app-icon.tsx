import { ImageResponse } from "next/og";

/** PNG app icon (diya on maroon) for the PWA manifest. */
export function appIcon(size: number, padding = 0) {
  const s = size - padding * 2;
  return new ImageResponse(
    (
      <div style={{ width: size, height: size, display: "flex", alignItems: "center", justifyContent: "center", background: "#7a1f2b" }}>
        <svg width={s} height={s} viewBox="0 0 40 40">
          <path d="M20 8c2.6 4.2 4.2 6.8 4.2 9.3a4.2 4.2 0 0 1-8.4 0C15.8 14.8 17.4 12.2 20 8z" fill="#e3c77f" />
          <path d="M9 23h22c-1.3 5-5.6 8.5-11 8.5S10.3 28 9 23z" fill="#fffdf8" />
        </svg>
      </div>
    ),
    { width: size, height: size },
  );
}
