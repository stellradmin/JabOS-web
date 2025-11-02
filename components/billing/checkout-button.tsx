"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createCheckoutSession } from "@/server/actions/billing-actions";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

interface CheckoutButtonProps {
  tier: "starter" | "growth" | "pro";
  children?: React.ReactNode;
  className?: string;
  variant?: "default" | "outline" | "secondary";
}

export function CheckoutButton({
  tier,
  children,
  className,
  variant = "default",
}: CheckoutButtonProps) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleCheckout = async () => {
    setLoading(true);

    try {
      const result = await createCheckoutSession({ tier });

      if (result.error) {
        toast.error(result.error);
        setLoading(false);
        return;
      }

      if (result.data?.url) {
        // Redirect to Stripe Checkout
        window.location.href = result.data.url;
      } else {
        toast.error("Failed to create checkout session");
        setLoading(false);
      }
    } catch (error) {
      console.error("Checkout error:", error);
      toast.error("An error occurred. Please try again.");
      setLoading(false);
    }
  };

  return (
    <Button
      variant={variant}
      className={className}
      onClick={handleCheckout}
      disabled={loading}
    >
      {loading ? "Loading..." : children || "Start 14-Day Free Trial"}
    </Button>
  );
}
