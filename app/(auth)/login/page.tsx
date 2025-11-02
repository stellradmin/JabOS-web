import { Metadata } from "next";
import { AuthCard } from "@/components/auth/auth-card";
import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Access your JabOS dashboard to manage classes, members, and payments.",
};

export default function LoginPage() {
  return (
    <AuthCard
      title="Welcome back"
      description="Sign in to keep your classes running on time and your fighters progressing."
    >
      <LoginForm />
    </AuthCard>
  );
}
