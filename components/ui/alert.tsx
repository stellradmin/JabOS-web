"use client";

import { cn } from "@/lib/utils";

export interface AlertProps
  extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "success" | "destructive" | "warning";
}

const variantClasses: Record<
  NonNullable<AlertProps["variant"]>,
  string
> = {
  default: "bg-zinc-100 text-zinc-800",
  success: "bg-emerald-100 text-emerald-800",
  destructive: "bg-red-100 text-red-800",
  warning: "bg-amber-100 text-amber-800",
};

export function Alert({
  className,
  variant = "default",
  ...props
}: AlertProps) {
  return (
    <div
      role="status"
      className={cn(
        "w-full rounded-md px-3 py-2 text-sm",
        variantClasses[variant],
        className
      )}
      {...props}
    />
  );
}
