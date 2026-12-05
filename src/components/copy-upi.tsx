"use client";

import { copyText, useToast } from "./ui";

export function CopyUpiButton({ upiId }: { upiId: string }) {
  const toast = useToast();
  return (
    <button
      className="min-h-11 rounded-xl border border-line-strong px-4 font-semibold hover:bg-[var(--accent-soft)]"
      onClick={async () => toast((await copyText(upiId)) ? "UPI ID copied" : "Couldn't copy — press and hold to select it")}
    >
      Copy UPI ID
    </button>
  );
}
