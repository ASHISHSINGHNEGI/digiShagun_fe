"use client";

import Link from "next/link";
import { useState } from "react";
import { FlareIcon, QrCodeScannerIcon } from "./icons";

const AMOUNTS = ["₹101", "₹501", "₹1,100", "₹2,100"] as const;

export function HeroCard() {
  const [selected, setSelected] = useState<string>("₹1,100");
  const [hasPicked, setHasPicked] = useState(false);

  return (
    <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg md:p-gutter-xl shadow-[0_12px_32px_rgba(91,2,17,0.08)] flex flex-col items-center text-center gap-gutter-md">
      <span className="font-label text-label-sm tracking-widest uppercase text-light-secondary">
        SHUBH VIVAH · शुभ विवाह
      </span>

      {/* Desktop / Tablet stacked couple names */}
      <div className="hidden sm:flex flex-col items-center gap-gutter-xs">
        <h2 className="font-headline text-headline-lg text-light-primary">Riya</h2>
        <span className="font-headline text-headline-sm text-light-secondary">&amp;</span>
        <h2 className="font-headline text-headline-lg text-light-primary">Aryan</h2>
      </div>

      {/* Mobile compact couple heading */}
      <div className="flex sm:hidden flex-col items-center gap-gutter-xs">
        <h2 className="font-headline text-headline-lg-mobile text-light-primary">Riya &amp; Aryan</h2>
        <p className="font-body text-body-sm text-light-on-surface-variant">Sun, 14 Feb 2027 · Jaipur</p>
      </div>

      <div className="hidden sm:flex w-full items-center gap-gutter-sm">
        <div className="flex-1 h-px bg-light-outline-variant" />
        <FlareIcon className="size-4 text-light-secondary" />
        <div className="flex-1 h-px bg-light-outline-variant" />
      </div>

      <div className="hidden sm:flex flex-col gap-gutter-xs">
        <p className="font-title text-title-md text-light-on-surface">Sunday, 14 February 2027</p>
        <p className="font-body text-body-sm text-light-on-surface-variant">Jaipur, Rajasthan</p>
      </div>

      <Link
        href="/signup"
        className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-md min-h-[48px] sm:min-h-[52px] rounded-[10px] bg-light-primary-container text-light-on-primary-container hover:bg-light-primary transition-colors duration-150 ease-out"
      >
        <QrCodeScannerIcon className="size-5 shrink-0" />
        <span className="font-label text-label-lg tabular-nums whitespace-nowrap">
          {hasPicked ? `Give ${selected} Shagun via UPI` : `Give ${selected} Shagun`}
        </span>
      </Link>

      <div className="flex flex-wrap items-center justify-center gap-gutter-sm" role="group" aria-label="Select Shagun amount">
        {AMOUNTS.map((amt) => {
          const active = selected === amt;
          return (
            <button
              key={amt}
              type="button"
              aria-pressed={active}
              onClick={() => {
                setSelected(amt);
                setHasPicked(true);
              }}
              className={`inline-flex items-center justify-center px-gutter-md py-gutter-xs rounded-full transition-colors duration-150 tabular-nums cursor-pointer ${
                active
                  ? "bg-light-primary-container text-light-on-primary-container"
                  : "bg-gold-soft text-on-gold-soft hover:bg-light-secondary-container"
              }`}
            >
              <span className="font-label text-label-sm sm:text-label-lg">{amt}</span>
            </button>
          );
        })}
      </div>

      <p className="hidden sm:block font-body text-body-sm text-light-on-surface-variant">
        Direct to family bank · No ₹10/₹20 note hunt needed
      </p>
    </article>
  );
}
