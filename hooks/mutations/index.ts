/**
 * React Query Mutation Hooks
 *
 * Centralized exports for all mutation hooks used throughout the application.
 * All hooks include error handling, loading states, and cache invalidation.
 */

// Bookings
export { useBookClass } from "./useBookClass";
export { useCancelBooking } from "./useCancelBooking";

// Classes
export { useCreateClass } from "./useCreateClass";
export { useUpdateClass } from "./useUpdateClass";
export { useDeleteClass } from "./useDeleteClass";

// Members
export { useInviteMember } from "./useInviteMember";

// Attendance
export { useCheckInMember } from "./useCheckInMember";
export { useBulkCheckIn } from "./useBulkCheckIn";

// Messages
export { useSendMessage } from "./useSendMessage";
export { useMarkMessageRead } from "./useMarkMessageRead";
export { useSendBulkMessage } from "./useSendBulkMessage";

// Announcements
export { useCreateAnnouncement } from "./useCreateAnnouncement";
export { usePinAnnouncement } from "./usePinAnnouncement";
export { useDeleteAnnouncement } from "./useDeleteAnnouncement";

// Settings
export { useUpdateProfile } from "./useUpdateProfile";
export { useNotificationSettings } from "./useNotificationSettings";

// Membership Plans
export { useCreateMembershipPlan } from "./useCreateMembershipPlan";
