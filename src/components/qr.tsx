"use client";

import QRCode from "qrcode";
import { useEffect, useState } from "react";

/** Client-side QR (SVG). The SVG comes from the qrcode library, not user HTML. */
export function QrCode({ value, size = 220, className, label }: { value: string; size?: number; className?: string; label: string }) {
  const [svg, setSvg] = useState<string | null>(null);
  useEffect(() => {
    let live = true;
    QRCode.toString(value, { type: "svg", margin: 1, errorCorrectionLevel: "M", color: { dark: "#2a1a1fff", light: "#ffffffff" } })
      .then((s) => live && setSvg(s))
      .catch(() => live && setSvg(null));
    return () => { live = false; };
  }, [value]);
  return (
    <div
      role="img"
      aria-label={label}
      className={className}
      style={{ width: size, height: size }}
      dangerouslySetInnerHTML={svg ? { __html: svg } : undefined}
    />
  );
}

export async function qrPngDataUrl(value: string, size = 1024): Promise<string> {
  return QRCode.toDataURL(value, { width: size, margin: 2, errorCorrectionLevel: "M", color: { dark: "#2a1a1f", light: "#ffffff" } });
}
