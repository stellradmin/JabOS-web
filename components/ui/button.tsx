"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold tracking-[-0.01em] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--ring))]/70 focus-visible:ring-offset-2 focus-visible:ring-offset-[hsl(var(--background))] disabled:pointer-events-none disabled:opacity-55 active:translate-y-[1px]",
  {
    variants: {
      variant: {
        default:
          "bg-gradient-to-br from-[hsl(var(--primary))] via-[hsl(var(--primary-soft))] to-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] shadow-[0_14px_36px_-22px_rgba(250,82,11,0.8)] hover:shadow-[0_18px_44px_-18px_rgba(250,82,11,0.65)]",
        secondary:
          "border border-[hsl(var(--border))] bg-[rgba(255,249,244,0.95)] text-[hsl(var(--secondary-foreground))] shadow-[inset_0_0_0_1px_rgba(255,148,82,0.12)] hover:bg-[rgba(255,244,236,0.98)]",
        destructive:
          "bg-[hsl(var(--destructive))] text-[hsl(var(--destructive-foreground))] shadow-[0_12px_32px_-20px_rgba(220,38,38,0.7)] hover:bg-[hsl(var(--destructive))]/90",
        outline:
          "border border-[hsl(var(--border-strong))] bg-white/95 text-zinc-900 shadow-[inset_0_0_0_1px_rgba(148,163,184,0.18)] hover:bg-zinc-50",
        ghost:
          "bg-transparent text-zinc-700 hover:bg-zinc-100/80 dark:text-zinc-100 dark:hover:bg-zinc-800/70",
        link: "text-[hsl(var(--primary))] underline-offset-4 hover:underline",
        subtle:
          "border border-transparent bg-white/70 text-zinc-700 shadow-[inset_0_0_0_1px_rgba(148,163,184,0.18)] hover:bg-white",
      },
      size: {
        default: "h-10 px-4",
        sm: "h-8 rounded-md px-3 text-xs",
        lg: "h-12 rounded-xl px-6 text-base",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(buttonVariants({ variant, size }), className)}
        {...props}
      />
    );
  }
);

Button.displayName = "Button";

export { buttonVariants };
