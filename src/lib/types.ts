// Frontend copy of the API's response shapes (kept independent of the backend on purpose).

export type Role = "owner" | "collaborator";
export type GiftStatus = "pending" | "verified" | "manual" | "rejected";
export type GiftMethod = "upi" | "cash" | "cheque" | "bank_transfer" | "gift_item" | "other";
export type Theme = "maroon" | "marigold" | "emerald";
export type PlanId = "essentials" | "premium" | "platinum";

export interface User {
  id: string;
  email: string;
  fullName: string;
  phone: string | null;
  createdAt: string;
}

export interface Wedding {
  id: string;
  slug: string;
  partnerOne: string;
  partnerTwo: string;
  headline: string | null;
  message: string | null;
  weddingDate: string | null;
  city: string | null;
  coverImageUrl: string | null;
  theme: Theme;
  upiId: string | null;
  upiPayeeName: string | null;
  suggestedAmounts: number[];
  isPublished: boolean;
  isLive: boolean;
  plan: PlanId | null;
  planName: string | null;
  planStatus: "inactive" | "active" | "expired";
  planActivatedAt: string | null;
  planExpiresAt: string | null;
  createdAt: string;
  updatedAt: string;
  myRole?: Role;
}

export interface Limits {
  events: number;
  guests: number;
  seats: number;
  months: number;
}

export interface WeddingDetail {
  wedding: Wedding;
  limits: Limits;
  usage: { events: number; guests: number; seats: number };
}

export interface WeddingEvent {
  id: string;
  name: string;
  startsAt: string | null;
  venue: string | null;
  address: string | null;
  mapUrl: string | null;
  dressCode: string | null;
  sortOrder?: number;
}

export interface Gift {
  id: string;
  eventId: string | null;
  guestId: string | null;
  giverName: string | null;
  giverPhone: string | null;
  amount: number;
  currency: "INR";
  message: string | null;
  method: GiftMethod;
  itemDescription: string | null;
  source: "guest" | "host" | "gateway";
  status: GiftStatus;
  guestConfirmed: boolean;
  transactionRef: string | null;
  giftedAt: string;
  verifiedAt: string | null;
  createdAt: string;
  thankedAt?: string | null;
}

export interface GiftSummary {
  receivedTotal: number;
  receivedCount: number;
  pendingTotal: number;
  pendingCount: number;
  pendingGuestSaidPaid: number;
  rejectedCount: number;
  giftItemCount: number;
  averageGift: number;
  digitalTotal: number;
  cashTotal: number;
  otherTotal: number;
  byEvent: { eventId: string; name: string; received: number; pending: number; count: number }[];
  byDay: { date: string; total: number }[];
  recent: Gift[];
}

export interface Guest {
  id: string;
  name: string;
  phone: string | null;
  email: string | null;
  side: "bride" | "groom" | "both" | null;
  relation: string | null;
  rsvp: "unknown" | "yes" | "no" | "maybe";
  notes: string | null;
  createdAt: string;
}

export interface Member {
  userId: string;
  role: Role;
  fullName: string;
  email: string | null;
  joinedAt: string;
  isMe: boolean;
}

export interface Invite {
  id: string;
  token: string;
  label: string | null;
  expiresAt: string;
  acceptedAt: string | null;
  createdAt: string;
}

export interface Plan {
  id: PlanId;
  name: string;
  priceInr: number;
  listPriceInr: number;
  pricePaise: number;
  gstPaise: number;
  totalPaise: number;
  events: number;
  guests: number;
  seats: number;
  months: number;
  features: string[];
}

export interface PlansResponse {
  plans: Plan[];
  discountPercent: number;
  checkout: "razorpay" | "pilot" | "unavailable";
}

export interface ActivityItem {
  id: string;
  action: string;
  details: Record<string, unknown>;
  actor: string | null;
  createdAt: string;
}

export interface PublicWedding {
  slug: string;
  partnerOne: string;
  partnerTwo: string;
  headline: string | null;
  message: string | null;
  weddingDate: string | null;
  city: string | null;
  coverImageUrl: string | null;
  theme: Theme;
  upiId: string;
  upiPayeeName: string | null;
  suggestedAmounts: number[];
  events: WeddingEvent[];
}
