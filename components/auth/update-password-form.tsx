"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { updatePassword } from "@/server/actions/auth-actions";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";

export function UpdatePasswordForm() {
  const [error, setError] = React.useState<string | null>(null);
  const [success, setSuccess] = React.useState<string | null>(null);
  const [isPending, startTransition] = React.useTransition();
  const router = useRouter();

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    const password = String(formData.get("password") || "");
    const confirmPassword = String(formData.get("confirmPassword") || "");

    setError(null);
    setSuccess(null);

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    startTransition(async () => {
      const result = await updatePassword({ password, confirmPassword });
      if (result?.error) {
        setError(result.error);
      } else {
        setSuccess("Password updated successfully. Redirecting to dashboard…");
        form.reset();
        setTimeout(() => router.push("/"), 1200);
      }
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error ? <Alert variant="destructive">{error}</Alert> : null}
      {success ? <Alert variant="success">{success}</Alert> : null}
      <div className="space-y-2">
        <Label htmlFor="password">New password</Label>
        <Input
          id="password"
          name="password"
          type="password"
          placeholder="Enter a new password"
          required
          minLength={8}
          disabled={isPending}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="confirmPassword">Confirm password</Label>
        <Input
          id="confirmPassword"
          name="confirmPassword"
          type="password"
          placeholder="Confirm your new password"
          required
          minLength={8}
          disabled={isPending}
        />
      </div>
      <Button
        type="submit"
        className="w-full bg-gradient-to-br from-orange-500 to-red-500"
        disabled={isPending}
      >
        {isPending ? "Updating..." : "Update password"}
      </Button>
    </form>
  );
}
