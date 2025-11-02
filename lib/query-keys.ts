/**
 * Centralized Query Keys Factory for React Query
 *
 * This factory pattern ensures consistent cache key naming across the application
 * and makes it easy to invalidate related queries.
 *
 * Usage:
 * - Use these keys in useQuery and useMutation hooks
 * - Invalidate queries using queryClient.invalidateQueries(queryKeys.classes.all)
 */

export const queryKeys = {
  // Classes & Scheduling
  classes: {
    all: ['classes'] as const,
    byOrg: (orgId: string) => ['classes', orgId] as const,
    detail: (id: string) => ['classes', 'detail', id] as const,
    instances: (classId: string) => ['classes', 'instances', classId] as const,
  },

  // Members
  members: {
    all: ['members'] as const,
    byOrg: (orgId: string) => ['members', orgId] as const,
    detail: (id: string) => ['members', 'detail', id] as const,
    profile: (id: string) => ['members', 'profile', id] as const,
  },

  // Bookings
  bookings: {
    all: ['bookings'] as const,
    byClass: (classInstanceId: string) => ['bookings', 'class', classInstanceId] as const,
    byMember: (memberId: string) => ['bookings', 'member', memberId] as const,
  },

  // Attendance
  attendance: {
    all: ['attendance'] as const,
    byClass: (classInstanceId: string) => ['attendance', 'class', classInstanceId] as const,
    byMember: (memberId: string) => ['attendance', 'member', memberId] as const,
    stats: (orgId: string) => ['attendance', 'stats', orgId] as const,
  },

  // Messages
  messages: {
    all: ['messages'] as const,
    byUser: (userId: string) => ['messages', 'user', userId] as const,
    conversation: (userId1: string, userId2: string) =>
      ['messages', 'conversation', userId1, userId2] as const,
    unreadCount: (userId: string) => ['messages', 'unread', userId] as const,
  },

  // Announcements
  announcements: {
    all: ['announcements'] as const,
    byOrg: (orgId: string) => ['announcements', orgId] as const,
    detail: (id: string) => ['announcements', 'detail', id] as const,
  },

  // Settings
  settings: {
    organization: (orgId: string) => ['settings', 'organization', orgId] as const,
    user: (userId: string) => ['settings', 'user', userId] as const,
    notifications: (userId: string) => ['settings', 'notifications', userId] as const,
  },

  // Membership Plans
  membershipPlans: {
    all: ['membership-plans'] as const,
    byOrg: (orgId: string) => ['membership-plans', orgId] as const,
    detail: (id: string) => ['membership-plans', 'detail', id] as const,
  },

  // Sparring
  sparring: {
    all: ['sparring'] as const,
    matches: (orgId: string) => ['sparring', 'matches', orgId] as const,
    requests: (userId: string) => ['sparring', 'requests', userId] as const,
  },

  // Workouts
  workouts: {
    all: ['workouts'] as const,
    byUser: (userId: string) => ['workouts', 'user', userId] as const,
    detail: (id: string) => ['workouts', 'detail', id] as const,
  },

  // Timer Presets
  timerPresets: {
    all: ['timer-presets'] as const,
    byOrg: (orgId: string) => ['timer-presets', orgId] as const,
  },

  // Billing & Subscriptions
  billing: {
    subscription: (orgId: string) => ['billing', 'subscription', orgId] as const,
    invoices: (orgId: string) => ['billing', 'invoices', orgId] as const,
    paymentMethods: (orgId: string) => ['billing', 'payment-methods', orgId] as const,
  },

  // Stats & Analytics
  stats: {
    organization: (orgId: string) => ['stats', 'organization', orgId] as const,
    attendance: (orgId: string, period: string) => ['stats', 'attendance', orgId, period] as const,
    revenue: (orgId: string, period: string) => ['stats', 'revenue', orgId, period] as const,
  },

  // Progress & Gamification
  progress: {
    all: ['progress'] as const,
    detail: (memberId: string) => ['progress', 'detail', memberId] as const,
    transactions: (memberId: string, limit: number) => ['progress', 'transactions', memberId, limit] as const,
    memberAchievements: (memberId: string) => ['progress', 'achievements', 'member', memberId] as const,
    orgAchievements: () => ['progress', 'achievements', 'org'] as const,
    sparringEligibility: (memberId: string) => ['progress', 'sparring-eligibility', memberId] as const,
    leaderboard: (category: string, period: string) => ['progress', 'leaderboard', category, period] as const,
  },
} as const;

/**
 * Alias for backwards compatibility
 */
export const progressKeys = queryKeys.progress;

/**
 * Helper to invalidate all queries for a specific organization
 * Useful when switching between organizations or on logout
 */
export function getOrgQueryKeys(orgId: string) {
  return [
    queryKeys.classes.byOrg(orgId),
    queryKeys.members.byOrg(orgId),
    queryKeys.announcements.byOrg(orgId),
    queryKeys.attendance.stats(orgId),
    queryKeys.membershipPlans.byOrg(orgId),
    queryKeys.sparring.matches(orgId),
    queryKeys.timerPresets.byOrg(orgId),
    queryKeys.settings.organization(orgId),
    queryKeys.billing.subscription(orgId),
    queryKeys.stats.organization(orgId),
  ];
}

/**
 * Helper to invalidate all queries for a specific user
 * Useful on logout or when user data changes
 */
export function getUserQueryKeys(userId: string) {
  return [
    queryKeys.messages.byUser(userId),
    queryKeys.messages.unreadCount(userId),
    queryKeys.settings.user(userId),
    queryKeys.settings.notifications(userId),
    queryKeys.sparring.requests(userId),
    queryKeys.workouts.byUser(userId),
  ];
}
