"use client";

import * as React from "react";
import { requestPasswordReset } from "@/server/actions/auth-actions";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";

export function ForgotPasswordForm() {
  const [error, setError] = React.useState<string | null>(null);
  const [success, setSuccess] = React.useState<string | null>(null);
  const [isPending, startTransition] = React.useTransition();

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    const email = String(formData.get("email") || "");

    setError(null);
    setSuccess(null);

    startTransition(async () => {
      const result = await requestPasswordReset({ email });
      if (result?.error) {
        setError(result.error);
      } else {
        setSuccess(
          "Check your inbox for a secure link to reset your password."
        );
        form.reset();
      }
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error ? <Alert variant="destructive">{error}</Alert> : null}
      {success ? <Alert variant="success">{success}</Alert> : null}
      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          name="email"
          type="email"
          placeholder="owner@yourgym.com"
          required
          disabled={isPending}
        />
      </div>
      <Button
        type="submit"
        className="w-full bg-gradient-to-br from-orange-500 to-red-500"
        disabled={isPending}
      >
        {isPending ? "Sending link..." : "Send reset link"}
      </Button>
    </form>
  );
}
