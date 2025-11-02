"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface AuthCardProps {
  title: string;
  description?: string;
  children: React.ReactNode;
}

export function AuthCard({ title, description, children }: AuthCardProps) {
  return (
    <Card className="border-zinc-200 shadow-md">
      <CardHeader>
        <CardTitle className="text-2xl font-semibold text-zinc-900">
          {title}
        </CardTitle>
        {description ? (
          <p className="text-sm text-zinc-600">{description}</p>
        ) : null}
      </CardHeader>
      <CardContent className="space-y-5">{children}</CardContent>
    </Card>
  );
}
