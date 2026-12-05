import type { Gift, Wedding, WeddingEvent } from "./types";
import { METHOD_LABEL, STATUS_LABEL } from "./site";

// jsPDF's built-in fonts have no ₹ glyph, so the PDF writes "Rs.".
const rs = (n: number) => `Rs. ${new Intl.NumberFormat("en-IN").format(n)}`;

/** A ceremonial-looking gift register, generated in the browser. */
export async function downloadLedgerPdf(wedding: Wedding, events: WeddingEvent[], gifts: Gift[]) {
  const [{ jsPDF }, { autoTable }] = await Promise.all([import("jspdf"), import("jspdf-autotable")]);
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const W = doc.internal.pageSize.getWidth();
  const maroon: [number, number, number] = [122, 31, 43];
  const gold: [number, number, number] = [184, 137, 46];
  const eventName = new Map(events.map((e) => [e.id, e.name]));

  const received = gifts.filter((g) => g.status === "manual" || g.status === "verified");
  const pending = gifts.filter((g) => g.status === "pending");
  const sum = (a: Gift[]) => a.reduce((t, g) => t + g.amount, 0);

  // Header
  doc.setFillColor(251, 246, 238);
  doc.rect(0, 0, W, 150, "F");
  doc.setDrawColor(...gold);
  doc.setLineWidth(1.2);
  doc.rect(24, 24, W - 48, doc.internal.pageSize.getHeight() - 48);
  doc.setTextColor(...gold);
  doc.setFont("times", "normal");
  doc.setFontSize(11);
  doc.text("SHAGUN REGISTER", W / 2, 62, { align: "center", charSpace: 3 });
  doc.setTextColor(...maroon);
  doc.setFont("times", "bold");
  doc.setFontSize(30);
  doc.text(`${wedding.partnerOne} & ${wedding.partnerTwo}`, W / 2, 98, { align: "center" });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  doc.setTextColor(90, 70, 75);
  const sub = [wedding.weddingDate ? new Date(`${wedding.weddingDate}T00:00:00`).toDateString() : null, wedding.city]
    .filter(Boolean).join("  ·  ");
  if (sub) doc.text(sub, W / 2, 120, { align: "center" });

  // Totals
  doc.setFontSize(12);
  doc.setTextColor(42, 26, 31);
  doc.text(`Received: ${rs(sum(received))}  (${received.length} gifts)`, 48, 180);
  doc.text(`Awaiting confirmation: ${rs(sum(pending))}  (${pending.length})`, 48, 198);
  if (events.length) {
    const parts = events
      .map((e) => [e.name, sum(received.filter((g) => g.eventId === e.id))] as const)
      .filter(([, v]) => v > 0)
      .map(([n, v]) => `${n}: ${rs(v)}`);
    if (parts.length) doc.text(doc.splitTextToSize(`By event — ${parts.join("   ")}`, W - 96), 48, 216);
  }

  autoTable(doc, {
    startY: 240,
    margin: { left: 40, right: 40 },
    head: [["#", "Date", "From", "Event", "Method", "Amount", "Status", "Blessing"]],
    body: [...gifts]
      .sort((a, b) => a.giftedAt.localeCompare(b.giftedAt))
      .map((g, i) => [
        String(i + 1),
        new Date(g.giftedAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" }),
        g.giverName ?? "Anonymous",
        g.eventId ? (eventName.get(g.eventId) ?? "") : "",
        METHOD_LABEL[g.method] + (g.itemDescription ? ` (${g.itemDescription})` : ""),
        g.amount ? rs(g.amount) : "—",
        STATUS_LABEL[g.status],
        g.message ?? "",
      ]),
    styles: { font: "helvetica", fontSize: 9, cellPadding: 5, textColor: [42, 26, 31], lineColor: [232, 220, 203], lineWidth: 0.5 },
    headStyles: { fillColor: maroon, textColor: 255, fontStyle: "bold" },
    alternateRowStyles: { fillColor: [253, 250, 244] },
    columnStyles: { 0: { cellWidth: 22 }, 5: { halign: "right", fontStyle: "bold" }, 7: { cellWidth: 120 } },
    didDrawPage: () => {
      const h = doc.internal.pageSize.getHeight();
      doc.setFontSize(8);
      doc.setTextColor(140, 120, 120);
      doc.text(`Generated on ${new Date().toLocaleDateString("en-IN")} with DigiShagun · Private family record`, W / 2, h - 32, { align: "center" });
    },
  });

  doc.save(`shagun-register-${wedding.slug}.pdf`);
}
