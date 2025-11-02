"use client";

import * as React from "react";
import { useTransition } from "react";
import { LogOut } from "lucide-react";
import { logout } from "@/server/actions/auth-actions";
import { Button } from "@/components/ui/button";

export function LogoutButton() {
  const [isPending, startTransition] = useTransition();

  return (
    <Button
      variant="ghost"
      size="sm"
      className="gap-2 rounded-lg text-xs font-semibold text-zinc-500 hover:bg-zinc-100/80"
      disabled={isPending}
      onClick={() => {
        startTransition(async () => {
          await logout();
        });
      }}
    >
      <LogOut className="h-4 w-4" />
      Sign out
    </Button>
  );
}
