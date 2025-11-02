"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export function Table({
  className,
  ...props
}: React.HTMLAttributes<HTMLTableElement>) {
  return (
    <div className="w-full overflow-x-auto rounded-2xl border border-[hsl(var(--border))]/70 bg-white/90 shadow-[0_20px_45px_-34px_rgba(15,23,42,0.45)] ring-1 ring-inset ring-white/75 backdrop-blur">
      <table
        className={cn(
          "min-w-full divide-y divide-[hsl(var(--border))]/70 text-sm text-zinc-900",
          className
        )}
        {...props}
      />
    </div>
  );
}

export function TableHeader({
  className,
  ...props
}: React.HTMLAttributes<HTMLTableSectionElement>) {
  return (
    <thead
      className={cn(
        "bg-white/70 text-left text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500 backdrop-blur",
        className
      )}
      {...props}
    />
  );
}

export function TableBody({
  className,
  ...props
}: React.HTMLAttributes<HTMLTableSectionElement>) {
  return (
    <tbody
      className={cn(
        "divide-y divide-[hsl(var(--border))]/65 text-sm text-zinc-600",
        className
      )}
      {...props}
    />
  );
}

export function TableRow({
  className,
  ...props
}: React.HTMLAttributes<HTMLTableRowElement>) {
  return (
    <tr
      className={cn(
        "transition-colors hover:bg-[rgba(252,232,220,0.25)]",
        className
      )}
      {...props}
    />
  );
}

export function TableHead({
  className,
  ...props
}: React.ThHTMLAttributes<HTMLTableCellElement>) {
  return (
    <th
      className={cn(
        "px-4 py-3 font-semibold text-zinc-500 first:rounded-l-xl last:rounded-r-xl",
        className
      )}
      {...props}
    />
  );
}

export function TableCell({
  className,
  ...props
}: React.TdHTMLAttributes<HTMLTableCellElement>) {
  return (
    <td
      className={cn(
        "px-4 py-4 align-top text-sm text-zinc-600",
        className
      )}
      {...props}
    />
  );
}
