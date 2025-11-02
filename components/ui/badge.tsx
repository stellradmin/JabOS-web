"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.08em] transition-colors",
  {
    variants: {
      variant: {
        default:
          "border border-[hsl(var(--primary))]/40 bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] shadow-[0_8px_20px_-18px_rgba(250,82,11,0.75)]",
        secondary:
          "border border-[hsl(var(--border-strong))]/60 bg-[rgba(254,243,237,0.9)] text-[hsl(var(--secondary-foreground))]",
        outline:
          "border border-[hsl(var(--border-strong))]/70 bg-white/80 text-zinc-600 backdrop-blur-sm",
        success:
          "border border-[hsl(var(--success))]/35 bg-[hsl(var(--success))]/12 text-[hsl(var(--success))]",
        warning:
          "border border-[hsl(var(--warning))]/35 bg-[hsl(var(--warning))]/16 text-[hsl(var(--warning))]",
        destructive:
          "border border-[hsl(var(--destructive))]/40 bg-[hsl(var(--destructive))]/18 text-[hsl(var(--destructive))]",
        neutral:
          "border border-zinc-200 bg-white/70 text-zinc-500 backdrop-blur-sm",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, variant, ...props }, ref) => (
    <span
      ref={ref}
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  )
);

Badge.displayName = "Badge";

export { badgeVariants };
