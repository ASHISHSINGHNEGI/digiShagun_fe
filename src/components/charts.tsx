"use client";

import { useState } from "react";
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import { dateShort, inr, inrCompact } from "@/lib/format";
import type { GiftSummary } from "@/lib/types";

// Validated categorical palette (see globals.css --color-chart-*). Fixed order, never cycled.
const C1 = "#a3333f";
const C2 = "#b37400";
const C3 = "#007e9e";
const GRID = "#ece3d6";
const INK = "#2a1a1f";
const MUTED = "#6b5a5e";

function TipBox({ title, rows }: { title: string; rows: [string, string][] }) {
  return (
    <div className="rounded-xl border border-line bg-paper px-3.5 py-2.5 text-[0.95rem] shadow-lg">
      <p className="font-semibold text-ink">{title}</p>
      {rows.map(([k, v]) => (
        <p key={k} className="text-muted">{k}: <span className="font-semibold text-ink">{v}</span></p>
      ))}
    </div>
  );
}

/** Single series → no legend; the card title names it. Value at each bar tip. */
export function GiftsByEventChart({ data }: { data: GiftSummary["byEvent"] }) {
  const rows = data.filter((d) => d.received > 0).map((d) => ({ ...d, label: d.name }));
  const height = Math.max(140, rows.length * 48 + 30);
  return (
    <div style={{ height }} role="img" aria-label={`Received Shagun by event: ${rows.map((r) => `${r.name} ${inr(r.received)}`).join(", ")}`}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={rows} layout="vertical" margin={{ top: 4, right: 72, bottom: 4, left: 8 }} barCategoryGap={12}>
          <CartesianGrid horizontal={false} stroke={GRID} strokeWidth={1} />
          <XAxis type="number" tickFormatter={inrCompact} tick={{ fill: MUTED, fontSize: 14 }} axisLine={false} tickLine={false} allowDecimals={false} />
          <YAxis type="category" dataKey="label" width={110} tick={{ fill: INK, fontSize: 15 }} axisLine={false} tickLine={false} />
          <Tooltip
            cursor={{ fill: "rgba(163,51,63,0.06)" }}
            content={({ active, payload }) => {
              const p = payload?.[0]?.payload as (typeof rows)[number] | undefined;
              if (!active || !p) return null;
              return <TipBox title={p.name} rows={[["Received", inr(p.received)], ["Gifts", String(p.count)], ["Awaiting confirmation", inr(p.pending)]]} />;
            }}
          />
          <Bar dataKey="received" fill={C1} barSize={22} radius={[0, 4, 4, 0]} isAnimationActive={false}>
            <LabelList dataKey="received" position="right" formatter={(v) => inr(Number(v))} style={{ fill: INK, fontSize: 14, fontWeight: 600 }} />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

/** Single series area: 2px line, ~10% wash, crosshair tooltip, end value labelled. */
export function ReceivedOverTimeChart({ data }: { data: GiftSummary["byDay"] }) {
  const rows = data.reduce<{ date: string; total: number; cumulative: number }[]>(
    (acc, d) => [...acc, { ...d, cumulative: (acc.at(-1)?.cumulative ?? 0) + d.total }],
    [],
  );
  const running = rows.at(-1)?.cumulative ?? 0;
  return (
    <div className="h-60" role="img" aria-label={`Total received over time, reaching ${inr(running)}`}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={rows} margin={{ top: 24, right: 16, bottom: 0, left: 0 }}>
          <CartesianGrid vertical={false} stroke={GRID} strokeWidth={1} />
          <XAxis dataKey="date" tickFormatter={(d: string) => dateShort(d).replace(/ \d{4}$/, "")} tick={{ fill: MUTED, fontSize: 14 }} axisLine={false} tickLine={false} minTickGap={24} />
          <YAxis tickFormatter={inrCompact} tick={{ fill: MUTED, fontSize: 14 }} axisLine={false} tickLine={false} width={56} allowDecimals={false} />
          <Tooltip
            cursor={{ stroke: MUTED, strokeWidth: 1 }}
            content={({ active, payload }) => {
              const p = payload?.[0]?.payload as (typeof rows)[number] | undefined;
              if (!active || !p) return null;
              return <TipBox title={dateShort(p.date)} rows={[["Received that day", inr(p.total)], ["Running total", inr(p.cumulative)]]} />;
            }}
          />
          <Area
            type="monotone" dataKey="cumulative" stroke={C1} strokeWidth={2} fill={C1} fillOpacity={0.1}
            dot={false} activeDot={{ r: 5, stroke: "#fffdf8", strokeWidth: 2, fill: C1 }} isAnimationActive={false}
          >
            <LabelList
              dataKey="cumulative"
              content={({ x, y, index, value }) =>
                index === rows.length - 1 ? (
                  <text x={Number(x)} y={Number(y) - 10} textAnchor="end" fill={INK} fontSize={14} fontWeight={600}>{inr(Number(value))}</text>
                ) : null
              }
            />
          </Area>
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

/**
 * Part-to-whole of received money: one segmented bar with 2px surface gaps,
 * a legend that always names each part, and a hover tooltip per segment.
 */
export function MethodSplit({ digital, cash, other }: { digital: number; cash: number; other: number }) {
  const [hover, setHover] = useState<number | null>(null);
  const total = digital + cash + other;
  const parts = [
    { label: "UPI & bank transfer", value: digital, color: C1 },
    { label: "Cash & cheque", value: cash, color: C2 },
    { label: "Other", value: other, color: C3 },
  ].filter((p) => p.value > 0);
  if (!total) return <p className="text-muted">Nothing received yet.</p>;
  return (
    <div>
      <div className="relative">
        <div className="flex h-6 gap-[2px] overflow-hidden rounded-[4px] bg-paper" role="img" aria-label={parts.map((p) => `${p.label} ${inr(p.value)}`).join(", ")}>
          {parts.map((p, i) => (
            <div
              key={p.label}
              style={{ width: `${(p.value / total) * 100}%`, background: p.color, opacity: hover === null || hover === i ? 1 : 0.55 }}
              onMouseEnter={() => setHover(i)}
              onMouseLeave={() => setHover(null)}
              className="h-full min-w-[3px] transition-opacity"
            />
          ))}
        </div>
        {hover !== null && parts[hover] && (
          <div className="absolute left-0 top-8 z-10">
            <TipBox title={parts[hover].label} rows={[["Amount", inr(parts[hover].value)], ["Share", `${Math.round((parts[hover].value / total) * 100)}%`]]} />
          </div>
        )}
      </div>
      <ul className="mt-4 flex flex-col gap-2">
        {parts.map((p) => (
          <li key={p.label} className="flex items-center justify-between gap-3">
            <span className="flex items-center gap-2.5">
              <span className="size-3.5 rounded-[3px]" style={{ background: p.color }} aria-hidden />
              {p.label}
            </span>
            <span className="font-semibold tabular-nums">
              {inr(p.value)} <span className="font-normal text-muted">· {Math.round((p.value / total) * 100)}%</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
