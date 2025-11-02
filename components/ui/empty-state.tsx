"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface EmptyStateProps {
  title: string;
  description?: React.ReactNode;
  icon?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
  tone?: "neutral" | "warm";
}

export function EmptyState({
  title,
  description,
  icon,
  action,
  className,
  tone = "neutral",
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-4 rounded-2xl border border-dashed px-8 py-10 text-center text-sm text-zinc-500",
        tone === "warm"
          ? "border-[rgba(255,186,140,0.5)] bg-[rgba(255,245,236,0.65)]"
          : "border-[hsl(var(--border))]/70 bg-white/70",
        className
      )}
    >
      {icon ? (
        <div className="flex h-14 w-14 items-center justify-center rounded-full border border-[hsl(var(--border))]/70 bg-white/80 text-xl text-orange-500 shadow-inner shadow-white/20">
          {icon}
        </div>
      ) : null}
      <div className="space-y-1">
        <h3 className="text-base font-semibold text-zinc-900">{title}</h3>
        {description ? (
          <p className="max-w-md text-sm text-zinc-600">{description}</p>
        ) : null}
      </div>
      {action ? <div className="flex flex-wrap justify-center gap-2">{action}</div> : null}
    </div>
  );
}
