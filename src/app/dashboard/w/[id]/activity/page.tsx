"use client";

import useSWR from "swr";
import { Alert, Card, PageLoader } from "@/components/ui";
import { useWedding } from "@/components/wedding-context";
import { fetcher } from "@/lib/api";
import { dateTime, inr } from "@/lib/format";
import { STATUS_LABEL } from "@/lib/site";
import type { ActivityItem } from "@/lib/types";

function describe(a: ActivityItem): string {
  const d = a.details as Record<string, string | number | boolean | null>;
  const amt = typeof d.amount === "number" ? inr(d.amount) : "";
  switch (a.action) {
    case "wedding.created": return "Created the wedding";
    case "gift.created": return `Added a gift of ${amt}`;
    case "gift.reported_by_guest": return `A guest reported Shagun of ${amt}`;
    case "gift.guest_confirmed": return "A guest confirmed they completed the UPI payment";
    case "gift.status_changed": return `Changed a gift${amt ? ` of ${amt}` : ""} from “${STATUS_LABEL[String(d.from)] ?? d.from}” to “${STATUS_LABEL[String(d.to)] ?? d.to}”`;
    case "gift.bulk_status": return `Marked ${d.count} gifts as “${STATUS_LABEL[String(d.to)] ?? d.to}”`;
    case "gift.amount_changed": return `Corrected a gift amount from ${inr(Number(d.from))} to ${inr(Number(d.to))}`;
    case "gift.deleted": return `Removed a gift of ${amt}${d.giverName ? ` from ${d.giverName}` : ""}`;
    case "ledger.exported": return "Downloaded the ledger (CSV)";
    case "thank_you.sent": return `Sent a thank-you by ${d.channel}`;
    case "plan.activated": return `Activated the ${d.plan} plan`;
    case "page.published": return "Published the wedding page";
    case "page.unpublished": return "Took the wedding page offline";
    case "upi.changed": return `Changed the UPI ID${d.to ? ` to ${d.to}` : ""}`;
    case "invite.created": return `Created a family invite${d.label ? ` for ${d.label}` : ""}`;
    case "member.joined": return "Joined the wedding";
    case "member.left": return "Left the wedding";
    case "member.removed": return "Removed a family member";
    case "member.promoted_owner": return "A family member became the owner";
    case "guests.imported": return `Imported ${d.count} guests`;
    default: return a.action;
  }
}

export default function ActivityPage() {
  const { id } = useWedding();
  const { data, error } = useSWR<{ activity: ActivityItem[] }>(`/weddings/${id}/activity`, fetcher);
  if (error) return <Alert tone="error">{error.message}</Alert>;
  if (!data) return <PageLoader />;
  return (
    <div className="flex flex-col gap-5">
      <div>
        <h2 className="text-3xl font-bold">Activity</h2>
        <p className="text-muted">Every important change, who made it and when — so nothing goes missing between families.</p>
      </div>
      <Card className="p-0">
        <ul className="divide-y divide-line">
          {data.activity.map((a) => (
            <li key={a.id} className="flex flex-wrap justify-between gap-2 px-5 py-3">
              <span><b>{a.actor ?? (a.action.startsWith("gift.") && !a.actor ? "Guest" : "System")}</b> · {describe(a)}</span>
              <span className="text-muted">{dateTime(a.createdAt)}</span>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
