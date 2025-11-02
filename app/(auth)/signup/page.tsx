import { Metadata } from "next";
import { AuthCard } from "@/components/auth/auth-card";
import { SignupForm } from "@/components/auth/signup-form";

export const metadata: Metadata = {
  title: "Create account",
  description:
    "Start your JabOS trial and give your boxing gym the operating system it deserves.",
};

export default function SignupPage() {
  return (
    <AuthCard
      title="Create your JabOS account"
      description="You’ll unlock a 14-day free trial. No credit card required."
    >
      <SignupForm />
    </AuthCard>
  );
}
