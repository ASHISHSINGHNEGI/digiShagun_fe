export const APP_URL = (process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000").replace(/\/$/, "");
export const weddingUrl = (slug: string) => `${APP_URL}/w/${slug}`;

export const METHOD_LABEL: Record<string, string> = {
  upi: "UPI",
  cash: "Cash",
  cheque: "Cheque",
  bank_transfer: "Bank transfer",
  gift_item: "Gift item",
  other: "Other",
};

export const STATUS_LABEL: Record<string, string> = {
  pending: "Awaiting confirmation",
  verified: "Verified",
  manual: "Received",
  rejected: "Not received",
};
