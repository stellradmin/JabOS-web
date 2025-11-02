import { z } from "zod";

/**
 * Environment variable validation schema
 * Validates all required environment variables at application startup
 */
const envSchema = z.object({
  // Public variables (accessible in browser)
  NEXT_PUBLIC_SUPABASE_URL: z.string().url(),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1),
  NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY: z.string().min(1),
  NEXT_PUBLIC_APP_URL: z.string().url(),

  // Server-only variables (never exposed to browser)
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1),
  STRIPE_SECRET_KEY: z.string().min(1),
  STRIPE_WEBHOOK_SECRET: z.string().min(1),

  // Stripe Product IDs
  STRIPE_PRODUCT_STARTER: z.string().optional(),
  STRIPE_PRODUCT_GROWTH: z.string().optional(),
  STRIPE_PRODUCT_PRO: z.string().optional(),

  // Email configuration
  RESEND_API_KEY: z.string().min(1),
  RESEND_FROM_EMAIL: z.string().email(),

  // Security
  CSRF_SECRET: z.string().min(32),
  JWT_SECRET: z.string().min(32),

  // Application environment
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),

  // Optional: Analytics and monitoring
  NEXT_PUBLIC_VERCEL_ANALYTICS_ID: z.string().optional(),
  SENTRY_DSN: z.string().url().optional(),
  NEXT_PUBLIC_SENTRY_DSN: z.string().url().optional(),
});

/**
 * Validate environment variables and return typed env object
 * Throws error if validation fails
 */
function validateEnv() {
  try {
    const parsed = envSchema.safeParse(process.env);

    if (!parsed.success) {
      console.error("❌ Invalid environment variables:", parsed.error.flatten().fieldErrors);
      throw new Error("Invalid environment variables");
    }

    return parsed.data;
  } catch (error) {
    console.error("❌ Environment validation failed:", error);
    throw error;
  }
}

/**
 * Validated environment variables
 * Use this instead of process.env for type safety
 */
export const env = validateEnv();

/**
 * Type export for environment variables
 */
export type Env = z.infer<typeof envSchema>;
