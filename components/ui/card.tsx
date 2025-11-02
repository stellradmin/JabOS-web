"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export type CardProps = React.HTMLAttributes<HTMLDivElement>;

export function Card({ className, ...props }: CardProps) {
  return (
    <div
      className={cn(
        "group/card relative flex flex-col rounded-2xl border border-[hsl(var(--border))]/70 bg-white/90 shadow-[0_18px_45px_-28px_rgba(15,23,42,0.45)] ring-1 ring-inset ring-white/80 backdrop-blur-sm transition-shadow duration-300 ease-out hover:shadow-[0_22px_55px_-24px_rgba(15,23,42,0.5)] dark:border-zinc-800/70 dark:bg-zinc-900/90",
        className
      )}
      {...props}
    />
  );
}

export function CardHeader({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "flex flex-col gap-2 border-b border-[hsl(var(--border))]/75 px-6 py-5 dark:border-zinc-800/75",
        className
      )}
      {...props}
    />
  );
}

export function CardTitle({
  className,
  ...props
}: React.HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h3
      className={cn("text-lg font-semibold leading-none tracking-tight", className)}
      {...props}
    />
  );
}

export function CardDescription({
  className,
  ...props
}: React.HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p className={cn("text-sm text-zinc-500 dark:text-zinc-400", className)} {...props} />
  );
}

export function CardContent({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("px-6 py-5", className)} {...props} />;
}

export function CardFooter({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("flex items-center border-t border-[hsl(var(--border))]/65 px-6 py-5 dark:border-zinc-800/75", className)}
      {...props}
    />
  );
}
