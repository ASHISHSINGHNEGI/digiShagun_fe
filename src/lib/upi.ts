export const VPA_RE = /^[A-Za-z0-9._-]{2,256}@[A-Za-z][A-Za-z0-9.-]{1,63}$/;

/**
 * NPCI UPI deep link. Opens the guest's UPI app with the payee pre-filled.
 * Money goes straight from the guest's bank to the family's — DigiShagun never touches it.
 */
export function upiUri(p: { vpa: string; name?: string | null; amount?: number | null; note?: string | null }): string {
  const q = new URLSearchParams();
  q.set("pa", p.vpa);
  if (p.name) q.set("pn", p.name.slice(0, 50));
  if (p.amount && p.amount > 0) q.set("am", p.amount.toFixed(2));
  q.set("cu", "INR");
  if (p.note) q.set("tn", p.note.replace(/[^\w\s&.,!-]/g, "").slice(0, 50));
  // URLSearchParams encodes spaces as '+', which some UPI apps show literally.
  return `upi://pay?${q.toString().replace(/\+/g, "%20")}`;
}

export function isLikelyMobile(): boolean {
  if (typeof navigator === "undefined") return false;
  return /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
}
