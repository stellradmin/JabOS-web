import { Metadata } from "next";
import { AuthCard } from "@/components/auth/auth-card";
import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";

export const metadata: Metadata = {
  title: "Reset password",
  description:
    "Send a secure link to reset your JabOS password and get back to your gym operations.",
};

export default function ForgotPasswordPage() {
  return (
    <AuthCard
      title="Reset your password"
      description="Enter the email connected to your JabOS account and we’ll send instructions."
    >
      <ForgotPasswordForm />
    </AuthCard>
  );
}
