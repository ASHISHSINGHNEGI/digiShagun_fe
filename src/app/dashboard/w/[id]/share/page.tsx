"use client";

import { useState } from "react";
import { QrCode, qrPngDataUrl } from "@/components/qr";
import { UpiMark } from "@/components/upi-mark";
import { Alert, Button, ButtonLink, Card, Field, Textarea, copyText, useToast } from "@/components/ui";
import { useWedding } from "@/components/wedding-context";
import { coupleNames, dateLong } from "@/lib/format";
import { weddingUrl } from "@/lib/site";
import { upiUri } from "@/lib/upi";

export default function SharePage() {
  const { id, wedding: w } = useWedding();
  const toast = useToast();
  const url = weddingUrl(w.slug);
  const [text, setText] = useState(
    `🪔 ${coupleNames(w)} are getting married${w.weddingDate ? ` on ${dateLong(w.weddingDate)}` : ""}!\n\nSee the celebrations and send your blessings here:\n${url}`,
  );

  if (!w.isLive) {
    return (
      <Alert tone="warn">
        Your page isn&apos;t live yet, so guests can&apos;t open it. <ButtonLink href={`/dashboard/w/${id}/page#publish`} size="sm" className="ml-2">Finish setup</ButtonLink>
      </Alert>
    );
  }

  const enc = encodeURIComponent(text);
  async function downloadQr() {
    const a = document.createElement("a");
    a.href = await qrPngDataUrl(url);
    a.download = `digishagun-${w.slug}-qr.png`;
    a.click();
  }

  return (
    <>
    <div className="flex flex-col gap-6 print:hidden">
      <h2 className="text-3xl font-bold">Share your page</h2>

      <Card>
        <h3 className="text-2xl font-semibold">Your link</h3>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <code className="break-all rounded-xl bg-ivory px-4 py-3 text-lg">{url}</code>
          <Button variant="secondary" onClick={async () => toast((await copyText(url)) ? "Link copied" : "Couldn't copy — select and copy it", "success")}>Copy link</Button>
        </div>
      </Card>

      <Card>
        <h3 className="text-2xl font-semibold">Send on WhatsApp or SMS</h3>
        <p className="mb-3 text-muted">Edit the message if you like, then choose how to send. You pick the chats — we never message anyone for you.</p>
        <Field label="Message">{(p) => <Textarea {...p} rows={5} value={text} onChange={(e) => setText(e.target.value)} />}</Field>
        <div className="mt-4 flex flex-wrap gap-3">
          <a href={`https://wa.me/?text=${enc}`} target="_blank" rel="noopener" className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-[#1f8a4c] px-5 font-semibold text-white hover:opacity-90">
            Share on WhatsApp
          </a>
          <a href={`sms:?&body=${enc}`} className="inline-flex min-h-12 items-center rounded-xl border border-line-strong bg-paper px-5 font-semibold text-maroon-700 hover:bg-maroon-50">
            Send as SMS
          </a>
          <Button variant="ghost" onClick={async () => toast((await copyText(text)) ? "Message copied" : "Couldn't copy")}>Copy message</Button>
        </div>
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="flex flex-col items-center text-center">
          <h3 className="text-2xl font-semibold">QR for your invitation card</h3>
          <p className="mb-4 text-muted">Opens your wedding page. Print it on your e-invite or card.</p>
          <QrCode value={url} size={200} label="QR code for the wedding page" />
          <Button variant="secondary" className="mt-4" onClick={downloadQr}>Download QR (PNG)</Button>
        </Card>
        <Card className="flex flex-col items-center text-center">
          <h3 className="text-2xl font-semibold">Printable Shagun card</h3>
          <p className="mb-4 text-muted">For the gift table at the venue — guests scan to pay by UPI directly.</p>
          <Button onClick={() => window.print()}>Print card</Button>
        </Card>
      </div>
    </div>

      {/* Printed card: only visible when printing */}
      <div className="hidden print:block">
        <div className="mx-auto mt-6 max-w-md rounded-3xl border-2 border-gold-500 p-10 text-center">
          <p className="text-sm uppercase tracking-[0.3em] text-gold-700">Shagun</p>
          <h1 className="mt-2 font-display text-5xl font-bold text-maroon-700">{coupleNames(w)}</h1>
          <p className="mt-2 text-lg">Your blessings mean the world to us</p>
          <div className="mt-6 flex justify-center">
            <QrCode value={upiUri({ vpa: w.upiId!, name: w.upiPayeeName, note: `Shagun ${coupleNames(w)}` })} size={260} label="UPI QR" />
          </div>
          <div className="mt-3 flex justify-center"><UpiMark className="text-lg" /></div>
          <p className="mt-2 text-xl font-semibold">Scan &amp; Pay with any UPI app</p>
          <p className="text-lg">UPI ID: {w.upiId}</p>
          <p className="mt-6 text-sm text-muted">Payments go directly to {w.upiPayeeName ?? "the family"}&apos;s bank account.</p>
          <p className="mt-1 text-sm text-muted">Leave a note for the couple: {url}</p>
        </div>
      </div>
    </>
  );
}
