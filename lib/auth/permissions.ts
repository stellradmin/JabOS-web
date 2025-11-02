/**
 * Permission Checking Utilities
 */

import type { UserRole } from "@/types";

export const PERMISSIONS = {
  // Organization management
  MANAGE_ORGANIZATION: ["owner"],
  VIEW_ANALYTICS: ["owner"],
  MANAGE_BILLING: ["owner"],

  // User management
  MANAGE_USERS: ["owner", "coach"],
  INVITE_MEMBERS: ["owner", "coach"],
  REMOVE_MEMBERS: ["owner"],

  // Class management
  CREATE_CLASSES: ["owner", "coach"],
  EDIT_CLASSES: ["owner", "coach"],
  DELETE_CLASSES: ["owner"],
  VIEW_CLASS_ROSTER: ["owner", "coach"],

  // Booking management
  MANAGE_ALL_BOOKINGS: ["owner", "coach"],
  CANCEL_ANY_BOOKING: ["owner", "coach"],

  // Attendance
  MARK_ATTENDANCE: ["owner", "coach"],
  VIEW_ATTENDANCE_REPORTS: ["owner", "coach"],

  // Messaging
  MESSAGE_ALL_MEMBERS: ["owner", "coach"],
  SEND_ANNOUNCEMENTS: ["owner", "coach"],

  // Member features
  BOOK_CLASSES: ["owner", "coach", "member"],
  LOG_WORKOUTS: ["owner", "coach", "member"],
  REQUEST_SPARRING: ["owner", "coach", "member"],
  SEND_MESSAGES: ["owner", "coach", "member"],
} as const;

export function hasPermission(
  userRole: UserRole,
  permission: keyof typeof PERMISSIONS
): boolean {
  const allowedRoles = PERMISSIONS[permission];
  return (allowedRoles as readonly string[]).includes(userRole);
}

export function requirePermission(
  userRole: UserRole,
  permission: keyof typeof PERMISSIONS
): void {
  if (!hasPermission(userRole, permission)) {
    throw new Error(`Permission denied: ${permission}`);
  }
}

// Role hierarchy helpers
export function isOwner(role: UserRole): boolean {
  return role === "owner";
}

export function isCoach(role: UserRole): boolean {
  return role === "coach";
}

export function isStaff(role: UserRole): boolean {
  return role === "owner" || role === "coach";
}

export function isMember(role: UserRole): boolean {
  return role === "member";
}
