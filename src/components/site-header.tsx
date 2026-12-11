"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CloseIcon, MenuIcon } from "./icons";
import { Logo } from "./logo";

const navLinks = [
  { href: "/#why-use", label: "क्यों उपयोग करें" },
  { href: "/#how-it-works", label: "How it works" },
  { href: "/#pricing", label: "Pricing" },
  { href: "/#faq", label: "FAQ" },
];

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  return (
    <header className="sticky top-0 z-30 bg-parchment border-b border-light-outline-variant">
      <div className="max-w-[1280px] mx-auto px-gutter-md py-gutter-sm md:py-gutter-md flex items-center justify-between gap-gutter-sm md:gap-gutter-lg">
        <Logo showSubtitle />

        <nav aria-label="Primary" className="flex items-center gap-gutter-sm md:gap-gutter-lg">
          {navLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="hidden md:inline font-label text-label-lg text-light-on-surface-variant hover:text-light-primary transition-colors duration-150 ease-out whitespace-nowrap"
            >
              {item.label}
            </Link>
          ))}

          <Link
            href="/login"
            className="hidden sm:inline font-label text-label-lg text-light-primary hover:text-light-primary-container transition-colors duration-150 ease-out whitespace-nowrap"
          >
            Sign in
          </Link>

          <Link
            href="/signup"
            className="inline-flex items-center justify-center px-gutter-md py-gutter-xs md:py-gutter-sm min-h-[40px] md:min-h-[44px] rounded-[10px] bg-light-primary-container text-light-on-primary-container hover:bg-light-primary transition-colors duration-150 ease-out shrink-0 font-label text-label-sm md:text-label-lg whitespace-nowrap"
          >
            Get started
          </Link>

          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-primary-nav"
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-lowest text-light-primary border border-light-outline-variant hover:bg-parchment-card transition-colors duration-150 cursor-pointer"
          >
            {menuOpen ? <CloseIcon className="size-5" /> : <MenuIcon className="size-5" />}
          </button>
        </nav>
      </div>

      {menuOpen && (
        <div
          id="mobile-primary-nav"
          className="md:hidden border-t border-light-outline-variant bg-parchment px-gutter-md py-gutter-md"
        >
          <nav aria-label="Mobile" className="flex flex-col gap-gutter-xs">
            {navLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="rounded-[10px] px-gutter-md py-gutter-sm font-label text-label-lg text-light-on-surface-variant hover:bg-parchment-card hover:text-light-primary transition-colors"
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/login"
              onClick={() => setMenuOpen(false)}
              className="sm:hidden rounded-[10px] px-gutter-md py-gutter-sm font-label text-label-lg text-light-primary hover:bg-parchment-card transition-colors"
            >
              Sign in
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
