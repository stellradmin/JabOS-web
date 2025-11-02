"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

type TrendTone = "positive" | "negative" | "neutral";

export interface MetricCardProps {
  label: string;
  value: React.ReactNode;
  hint?: React.ReactNode;
  trend?: React.ReactNode;
  trendTone?: TrendTone;
  icon?: React.ReactNode;
  highlight?: boolean;
  className?: string;
}

const toneMap: Record<TrendTone, string> = {
  positive: "text-emerald-600",
  negative: "text-red-500",
  neutral: "text-zinc-500",
};

export function MetricCard({
  label,
  value,
  hint,
  trend,
  trendTone = "neutral",
  icon,
  highlight = false,
  className,
}: MetricCardProps) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-2xl border border-[hsl(var(--border))]/70 bg-white/90 p-5 shadow-[0_18px_45px_-30px_rgba(15,23,42,0.45)] ring-1 ring-inset ring-white/80 backdrop-blur-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_24px_55px_-28px_rgba(15,23,42,0.5)]",
        highlight
          ? "border-[rgba(255,186,140,0.55)] ring-[rgba(254,240,227,0.75)]"
          : "border-[hsl(var(--border))]/70",
        className
      )}
    >
      <div className="pointer-events-none absolute -right-20 -top-24 h-44 w-44 rounded-full bg-gradient-to-br from-[rgba(255,205,170,0.36)] via-[rgba(255,182,140,0.32)] to-transparent blur-3xl" />
      <div className="relative flex flex-col gap-5">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-zinc-500">
              {label}
            </p>
            <div className="text-3xl font-semibold text-zinc-950 md:text-4xl">
              {value}
            </div>
            {hint ? (
              <p className="text-xs text-zinc-500 md:text-sm">{hint}</p>
            ) : null}
          </div>
          {icon ? (
            <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[hsl(var(--border))]/70 bg-white/80 text-orange-500 shadow-inner shadow-white/30">
              {icon}
            </div>
          ) : null}
        </div>
        {trend ? (
          <div className={cn("text-xs font-medium", toneMap[trendTone])}>
            {trend}
          </div>
        ) : null}
      </div>
    </div>
  );
}
