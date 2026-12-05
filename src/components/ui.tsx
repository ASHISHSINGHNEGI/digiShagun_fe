"use client";

import Link from "next/link";
import {
  createContext, useCallback, useContext, useEffect, useId, useRef, useState,
  type ComponentProps, type ReactNode,
} from "react";
import type { GiftStatus } from "@/lib/types";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

// ---------------------------------------------------------------------------
// Buttons — min 48px tall so they're easy to tap.
// ---------------------------------------------------------------------------
type Variant = "primary" | "secondary" | "ghost" | "danger" | "gold";
type Size = "md" | "lg" | "sm";

const variants: Record<Variant, string> = {
  primary: "bg-maroon-700 text-white hover:bg-maroon-800 shadow-sm",
  gold: "bg-gold-500 text-white hover:bg-gold-700 shadow-sm",
  secondary: "bg-paper text-maroon-700 border border-line-strong hover:border-maroon-700 hover:bg-maroon-50",
  ghost: "text-maroon-700 hover:bg-maroon-50",
  danger: "bg-bad text-white hover:opacity-90",
};
const sizes: Record<Size, string> = {
  sm: "min-h-10 px-3.5 text-[0.95rem] rounded-xl",
  md: "min-h-12 px-5 text-base rounded-xl",
  lg: "min-h-14 px-7 text-lg rounded-2xl",
};

export function buttonClass(variant: Variant = "primary", size: Size = "md", extra?: string) {
  return cx(
    "inline-flex items-center justify-center gap-2 font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed select-none",
    variants[variant],
    sizes[size],
    extra,
  );
}

export function Button({
  variant = "primary", size = "md", loading, className, children, disabled, ...rest
}: ComponentProps<"button"> & { variant?: Variant; size?: Size; loading?: boolean }) {
  return (
    <button className={buttonClass(variant, size, className)} disabled={disabled || loading} {...rest}>
      {loading && <Spinner className="size-4" />}
      {children}
    </button>
  );
}

export function ButtonLink({
  variant = "primary", size = "md", className, ...rest
}: ComponentProps<typeof Link> & { variant?: Variant; size?: Size }) {
  return <Link className={buttonClass(variant, size, className)} {...rest} />;
}

// ---------------------------------------------------------------------------
// Form fields
// ---------------------------------------------------------------------------
export const inputClass =
  "w-full min-h-12 rounded-xl border border-line-strong bg-white px-4 text-base text-ink placeholder:text-muted/70 focus:border-maroon-700 focus:outline-none focus:ring-2 focus:ring-maroon-100 aria-[invalid=true]:border-bad";

export function Field({
  label, hint, error, children, optional, className,
}: {
  label: string;
  hint?: ReactNode;
  error?: string;
  optional?: boolean;
  className?: string;
  children: (props: { id: string; "aria-invalid": boolean; "aria-describedby"?: string }) => ReactNode;
}) {
  const id = useId();
  const describedBy = error ? `${id}-err` : hint ? `${id}-hint` : undefined;
  return (
    <div className={cx("flex flex-col gap-1.5", className)}>
      <label htmlFor={id} className="font-semibold text-ink">
        {label} {optional && <span className="font-normal text-muted">(optional)</span>}
      </label>
      {children({ id, "aria-invalid": !!error, "aria-describedby": describedBy })}
      {error ? (
        <p id={`${id}-err`} className="text-[0.95rem] text-bad" role="alert">{error}</p>
      ) : hint ? (
        <p id={`${id}-hint`} className="text-[0.92rem] text-muted">{hint}</p>
      ) : null}
    </div>
  );
}

export function Input(props: ComponentProps<"input">) {
  return <input {...props} className={cx(inputClass, props.className)} />;
}
export function Textarea(props: ComponentProps<"textarea">) {
  return <textarea rows={3} {...props} className={cx(inputClass, "py-3 leading-relaxed", props.className)} />;
}
export function Select(props: ComponentProps<"select">) {
  return <select {...props} className={cx(inputClass, "pr-10 appearance-auto", props.className)} />;
}

// ---------------------------------------------------------------------------
// Surfaces & feedback
// ---------------------------------------------------------------------------
export function Card({ className, ...rest }: ComponentProps<"div">) {
  return <div className={cx("rounded-[var(--radius-card)] border border-line bg-paper p-5 sm:p-6 shadow-[0_1px_2px_rgba(42,26,31,0.04)]", className)} {...rest} />;
}

export function Spinner({ className }: { className?: string }) {
  return (
    <svg className={cx("animate-spin", className ?? "size-5")} viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeOpacity="0.25" strokeWidth="3" />
      <path d="M22 12a10 10 0 0 0-10-10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export function PageLoader({ label = "Loading…" }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-3 py-20 text-muted" role="status">
      <Spinner /> {label}
    </div>
  );
}

export function Alert({ tone = "info", children, className }: { tone?: "info" | "error" | "success" | "warn"; children: ReactNode; className?: string }) {
  const tones = {
    info: "bg-gold-100 border-gold-300 text-ink",
    error: "bg-bad-bg border-bad/30 text-bad",
    success: "bg-ok-bg border-ok/30 text-ok",
    warn: "bg-wait-bg border-wait/30 text-wait",
  };
  return (
    <div role={tone === "error" ? "alert" : "status"} className={cx("rounded-xl border px-4 py-3 text-[0.98rem]", tones[tone], className)}>
      {children}
    </div>
  );
}

export function Badge({ children, className }: { children: ReactNode; className?: string }) {
  return <span className={cx("inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-sm font-semibold", className)}>{children}</span>;
}

const statusStyle: Record<GiftStatus, { cls: string; label: string; icon: ReactNode }> = {
  pending: {
    cls: "bg-wait-bg text-wait",
    label: "Awaiting confirmation",
    icon: <svg viewBox="0 0 16 16" className="size-3.5" aria-hidden><circle cx="8" cy="8" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.6"/><path d="M8 4.5V8l2.2 1.6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/></svg>,
  },
  verified: {
    cls: "bg-ok-bg text-ok",
    label: "Verified",
    icon: <svg viewBox="0 0 16 16" className="size-3.5" aria-hidden><path d="M3 8.5l3 3 7-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>,
  },
  manual: {
    cls: "bg-ok-bg text-ok",
    label: "Received",
    icon: <svg viewBox="0 0 16 16" className="size-3.5" aria-hidden><path d="M3 8.5l3 3 7-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>,
  },
  rejected: {
    cls: "bg-bad-bg text-bad",
    label: "Not received",
    icon: <svg viewBox="0 0 16 16" className="size-3.5" aria-hidden><path d="M4 4l8 8M12 4l-8 8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>,
  },
};

export function StatusBadge({ status }: { status: GiftStatus }) {
  const s = statusStyle[status];
  return <Badge className={s.cls}>{s.icon}{s.label}</Badge>;
}

export function EmptyState({ title, children, action }: { title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-[var(--radius-card)] border border-dashed border-line-strong bg-paper/60 px-6 py-12 text-center">
      <Diya className="size-10 text-gold-500" />
      <h3 className="text-2xl font-semibold text-ink">{title}</h3>
      {children && <div className="max-w-md text-muted">{children}</div>}
      {action}
    </div>
  );
}

/** Small diya (lamp) motif. */
export function Diya({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden fill="none">
      <path d="M24 6c3 5 5 8 5 11a5 5 0 0 1-10 0c0-3 2-6 5-11z" fill="currentColor" opacity="0.9" />
      <path d="M6 28h36c-2 7-9 12-18 12S8 35 6 28z" fill="currentColor" opacity="0.55" />
      <path d="M6 28h36" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

// ---------------------------------------------------------------------------
// Modal (native <dialog> for focus trapping and Esc to close)
// ---------------------------------------------------------------------------
export function Modal({
  open, onClose, title, children, wide,
}: { open: boolean; onClose: () => void; title: string; children: ReactNode; wide?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      className={cx(
        "m-auto w-[calc(100%-1.5rem)] rounded-[var(--radius-card)] border border-line bg-paper p-0 text-ink shadow-2xl backdrop:bg-ink/40",
        wide ? "max-w-2xl" : "max-w-lg",
      )}
    >
      {open && (
        <div className="p-5 sm:p-7">
          <div className="mb-4 flex items-start justify-between gap-4">
            <h2 className="text-2xl font-semibold">{title}</h2>
            <button onClick={onClose} className="-mr-2 -mt-1 rounded-lg p-2 text-muted hover:bg-maroon-50" aria-label="Close">
              <svg viewBox="0 0 20 20" className="size-5" aria-hidden><path d="M5 5l10 10M15 5L5 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
            </button>
          </div>
          {children}
        </div>
      )}
    </dialog>
  );
}

// ---------------------------------------------------------------------------
// Toasts
// ---------------------------------------------------------------------------
type Toast = { id: number; text: string; tone: "success" | "error" };
const ToastCtx = createContext<(text: string, tone?: Toast["tone"]) => void>(() => {});

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const push = useCallback((text: string, tone: Toast["tone"] = "success") => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, text, tone }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4000);
  }, []);
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex flex-col items-center gap-2 px-4" aria-live="polite">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={cx(
              "pointer-events-auto rounded-xl px-5 py-3 font-semibold shadow-lg",
              t.tone === "success" ? "bg-ink text-white" : "bg-bad text-white",
            )}
          >
            {t.text}
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}

export const useToast = () => useContext(ToastCtx);

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}
