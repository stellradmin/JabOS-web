/**
 * Type definitions for JabOS application
 */

import { Database } from "./database.types";

// Export database types
export type { Database };

// Utility type for extracting table row types
export type Tables<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Row"];

// Common types
export type Organization = Tables<"organizations">;

// User roles
export type UserRole = "owner" | "coach" | "member";

// Subscription tiers
export type SubscriptionTier = "starter" | "growth" | "pro" | "enterprise";

// Subscription statuses
export type SubscriptionStatus = "trialing" | "active" | "past_due" | "canceled" | "paused";

// Class types
export type ClassType =
  | "technique"
  | "sparring"
  | "conditioning"
  | "open_gym"
  | "beginners"
  | "advanced"
  | "private";

// Booking statuses
export type BookingStatus = "confirmed" | "waitlist" | "canceled" | "attended" | "no_show";

// Workout types
export type WorkoutType =
  | "shadowbox"
  | "heavy_bag"
  | "speed_bag"
  | "double_end_bag"
  | "sparring"
  | "mitt_work"
  | "conditioning"
  | "technique"
  | "jump_rope"
  | "strength_training"
  | "cardio"
  | "other";

// Experience levels
export type ExperienceLevel = "beginner" | "intermediate" | "advanced" | "pro";

// Weight classes
export type WeightClass =
  | "flyweight"
  | "super_flyweight"
  | "bantamweight"
  | "super_bantamweight"
  | "featherweight"
  | "super_featherweight"
  | "lightweight"
  | "super_lightweight"
  | "welterweight"
  | "super_welterweight"
  | "middleweight"
  | "super_middleweight"
  | "light_heavyweight"
  | "cruiserweight"
  | "heavyweight"
  | "super_heavyweight";

// Stance types
export type Stance = "orthodox" | "southpaw" | "switch";

// API response types
export interface ApiResponse<T = unknown> {
  data?: T;
  error?: ApiError;
  success: boolean;
}

export interface ApiError {
  message: string;
  code?: string;
  details?: unknown;
}

// Pagination
export interface PaginationParams {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Form types
export interface LoginFormData {
  email: string;
  password: string;
}

export interface SignupFormData {
  email: string;
  password: string;
  fullName: string;
  organizationName?: string;
}

export interface CreateOrganizationFormData {
  name: string;
  email: string;
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
  zipCode?: string;
}

// Session types
export interface UserSession {
  user: {
    id: string;
    email: string;
    fullName: string;
    role: UserRole;
    organizationId: string;
  };
  organization: {
    id: string;
    name: string;
    slug: string;
    subscriptionTier: SubscriptionTier;
    subscriptionStatus: SubscriptionStatus;
  };
}
