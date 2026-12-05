/**
 * UPI wordmark placeholder. NPCI's QR display guidelines ask for the official
 * BHIM/UPI logo (at least 10% of the QR's height). Replace this component's
 * contents with the official artwork from NPCI's brand kit before launch.
 */
export function UpiMark({ className = "" }: { className?: string }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md border border-line-strong bg-white px-2 py-0.5 font-sans text-sm font-extrabold tracking-wide ${className}`}
      aria-label="UPI"
    >
      <span className="text-[#097939]">UPI</span>
      <svg viewBox="0 0 12 14" className="h-3.5 w-3" aria-hidden>
        <path d="M2 1l5 6-5 6z" fill="#097939" />
        <path d="M6 1l5 6-5 6z" fill="#ed752e" />
      </svg>
    </span>
  );
}
