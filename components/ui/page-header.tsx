"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

type PageHeaderVariant = "surface" | "plain";

export interface PageHeaderProps {
  title: string;
  description?: React.ReactNode;
  eyebrow?: string;
  meta?: React.ReactNode;
  actions?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
  variant?: PageHeaderVariant;
}

export function PageHeader({
  title,
  description,
  eyebrow,
  meta,
  actions,
  children,
  className,
  variant = "surface",
}: PageHeaderProps) {
  if (variant === "plain") {
    return (
      <section className={cn("flex flex-col gap-4", className)}>
        <div className="space-y-2">
          {eyebrow ? (
            <span className="text-xs font-semibold uppercase tracking-[0.24em] text-orange-500">
              {eyebrow}
            </span>
          ) : null}
          <h2 className="text-2xl font-semibold text-zinc-950 md:text-3xl">
            {title}
          </h2>
          {description ? (
            <p className="max-w-2xl text-sm text-zinc-600 md:text-base">
              {description}
            </p>
          ) : null}
        </div>
        {(meta || actions) && (
          <div className="flex flex-wrap items-center gap-3 text-sm text-zinc-500">
            {meta}
            {actions ? (
              <div className="flex flex-wrap items-center gap-2">{actions}</div>
            ) : null}
          </div>
        )}
        {children}
      </section>
    );
  }

  return (
    <section
      className={cn(
        "relative overflow-hidden rounded-2xl border border-[hsl(var(--border))]/70 bg-white/85 px-6 py-6 shadow-[0_20px_55px_-32px_rgba(15,23,42,0.42)] ring-1 ring-inset ring-white/75 backdrop-blur-xl",
        className
      )}
    >
      <div className="pointer-events-none absolute inset-0 opacity-75">
        <div className="absolute -right-16 -top-20 h-48 w-48 rounded-full bg-gradient-to-br from-[rgba(255,186,140,0.45)] via-[rgba(254,200,164,0.35)] to-[rgba(255,158,110,0.35)] blur-3xl" />
        <div className="absolute -bottom-24 -left-12 h-44 w-44 rounded-full bg-gradient-to-br from-[rgba(255,222,199,0.4)] via-[rgba(255,200,170,0.35)] to-transparent blur-3xl" />
      </div>
      <div className="relative flex flex-col gap-5 md:flex-row md:items-start md:justify-between">
        <div className="space-y-2">
          {eyebrow ? (
            <span className="text-xs font-semibold uppercase tracking-[0.24em] text-orange-500">
              {eyebrow}
            </span>
          ) : null}
          <h2 className="text-2xl font-semibold text-zinc-950 md:text-3xl">
            {title}
          </h2>
          {description ? (
            <p className="max-w-2xl text-sm text-zinc-600 md:text-base">
              {description}
            </p>
          ) : null}
        </div>
        {(meta || actions) && (
          <div className="flex w-full flex-col items-start gap-3 text-sm text-zinc-500 md:w-auto md:items-end md:text-right">
            {meta}
            {actions ? (
              <div className="flex flex-wrap items-center justify-end gap-2">
                {actions}
              </div>
            ) : null}
          </div>
        )}
      </div>
      {children ? <div className="relative mt-5">{children}</div> : null}
    </section>
  );
}
