"use client";

import { cn } from "@/lib/utils";

export interface ProgressProps extends React.HTMLAttributes<HTMLDivElement> {
  value: number;
}

export function Progress({ value, className, ...props }: ProgressProps) {
  const normalized = Math.min(100, Math.max(0, value));
  return (
    <div
      className={cn(
        "relative h-2 w-full overflow-hidden rounded-full bg-zinc-200",
        className
      )}
      {...props}
    >
      <div
        className="h-full w-full origin-left rounded-full bg-gradient-to-r from-orange-500 to-red-500 transition-transform"
        style={{ transform: `translateX(${normalized - 100}%)` }}
      />
    </div>
  );
}
