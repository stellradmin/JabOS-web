"use client";

import * as React from "react";
import Link from "next/link";
import { signup } from "@/server/actions/auth-actions";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";

export function SignupForm() {
  const [error, setError] = React.useState<string | null>(null);
  const [success, setSuccess] = React.useState<string | null>(null);
  const [isPending, startTransition] = React.useTransition();

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);

    const payload = {
      email: String(formData.get("email") || ""),
      password: String(formData.get("password") || ""),
      fullName: String(formData.get("fullName") || ""),
      organizationName: formData.get("organizationName")
        ? String(formData.get("organizationName"))
        : undefined,
    };

    setError(null);
    setSuccess(null);

    startTransition(async () => {
      const result = await signup(payload);
      if (result?.error) {
        setError(result.error);
      } else {
        setSuccess(
          "Account created. Check your email to verify and continue setting up your gym."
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
        <Label htmlFor="fullName">Full name</Label>
        <Input
          id="fullName"
          name="fullName"
          placeholder="Maria Diaz"
          required
          disabled={isPending}
          autoComplete="name"
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="email">Work email</Label>
        <Input
          id="email"
          name="email"
          type="email"
          placeholder="owner@yourgym.com"
          required
          disabled={isPending}
          autoComplete="email"
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="password">Password</Label>
        <Input
          id="password"
          name="password"
          type="password"
          placeholder="Create a secure password"
          required
          disabled={isPending}
          autoComplete="new-password"
          minLength={8}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="organizationName">Gym name</Label>
        <Input
          id="organizationName"
          name="organizationName"
          placeholder="Iron City Boxing"
          disabled={isPending}
        />
      </div>
      <Button
        type="submit"
        className="w-full bg-gradient-to-br from-orange-500 to-red-500"
        disabled={isPending}
      >
        {isPending ? "Creating account..." : "Create account"}
      </Button>
      <p className="text-sm text-zinc-600">
        Already using JabOS?{" "}
        <Link href="/login" className="font-medium text-orange-600 hover:text-orange-700">
          Sign in instead
        </Link>
      </p>
    </form>
  );
}
