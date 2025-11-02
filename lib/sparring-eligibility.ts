/**
 * Sparring Eligibility Service
 * Multi-gate check for sparring access: membership plan + experience level + coach approval
 */

import { createClient } from "@/lib/supabase/server";
import { ExperienceLevel } from "@/types";

// =============================================================================
// TYPES
// =============================================================================

export interface SparringEligibilityResult {
  eligible: boolean;
  blockers: string[];
  requirements: {
    membershipPlan: {
      passed: boolean;
      message: string;
    };
    experienceLevel: {
      passed: boolean;
      message: string;
    };
    coachApproval: {
      passed: boolean;
      message: string;
    };
  };
  meta?: {
    membershipPlanName?: string;
    experienceLevel?: ExperienceLevel;
    approvedBy?: string;
    approvedAt?: string;
    approvalNotes?: string;
  };
}

// =============================================================================
// ELIGIBILITY CHECK FUNCTION
// =============================================================================

/**
 * Check if a member is eligible for sparring
 * Multi-gate system:
 *  1. Membership plan must allow sparring
 *  2. Experience level must be intermediate or higher
 *  3. Coach must have approved sparring access
 */
export async function checkSparringEligibility(memberId: string): Promise<SparringEligibilityResult> {
  const supabase = await createClient();

  // Fetch member details with all related data
  const { data: memberData, error: memberError } = await supabase
    .from("users")
    .select(
      `
      id,
      organization_id,
      member_profiles (
        experience_level,
        sparring_eligible,
        sparring_approved_by,
        sparring_approved_at,
        sparring_approval_notes
      ),
      member_subscriptions!inner (
        status,
        membership_plans (
          name,
          allows_sparring
        )
      )
    `
    )
    .eq("id", memberId)
    .single();

  if (memberError || !memberData) {
    return {
      eligible: false,
      blockers: ["Unable to verify member eligibility"],
      requirements: {
        membershipPlan: { passed: false, message: "Data unavailable" },
        experienceLevel: { passed: false, message: "Data unavailable" },
        coachApproval: { passed: false, message: "Data unavailable" },
      },
    };
  }

  const profile = memberData.member_profiles;
  const subscription = memberData.member_subscriptions?.[0];
  const plan = subscription?.membership_plans;

  // Initialize results
  const blockers: string[] = [];
  const requirements = {
    membershipPlan: { passed: false, message: "" },
    experienceLevel: { passed: false, message: "" },
    coachApproval: { passed: false, message: "" },
  };

  // =============================================================================
  // GATE 1: Membership Plan
  // =============================================================================
  if (!subscription || subscription.status !== "active") {
    requirements.membershipPlan.passed = false;
    requirements.membershipPlan.message = "No active membership";
    blockers.push("No active membership found");
  } else if (!plan?.allows_sparring) {
    requirements.membershipPlan.passed = false;
    requirements.membershipPlan.message = `Plan "${plan?.name || "Current plan"}" does not include sparring`;
    blockers.push(`Your ${plan?.name || "current"} membership plan does not include sparring access`);
  } else {
    requirements.membershipPlan.passed = true;
    requirements.membershipPlan.message = `Plan "${plan.name}" includes sparring`;
  }

  // =============================================================================
  // GATE 2: Experience Level
  // =============================================================================
  const experienceLevel = profile?.experience_level as ExperienceLevel | undefined;

  if (!experienceLevel) {
    requirements.experienceLevel.passed = false;
    requirements.experienceLevel.message = "Experience level not set";
    blockers.push("Experience level must be set in your profile");
  } else if (experienceLevel === "beginner") {
    requirements.experienceLevel.passed = false;
    requirements.experienceLevel.message = "Beginner level (requires intermediate or higher)";
    blockers.push("Sparring requires intermediate or higher experience level");
  } else {
    requirements.experienceLevel.passed = true;
    requirements.experienceLevel.message = `${capitalizeFirst(experienceLevel)} level approved`;
  }

  // =============================================================================
  // GATE 3: Coach Approval
  // =============================================================================
  if (!profile?.sparring_eligible) {
    requirements.coachApproval.passed = false;
    requirements.coachApproval.message = "Coach approval required";
    blockers.push("A coach must approve your sparring access");
  } else {
    requirements.coachApproval.passed = true;
    requirements.coachApproval.message = "Coach approved";
  }

  // =============================================================================
  // FINAL ELIGIBILITY
  // =============================================================================
  const eligible =
    requirements.membershipPlan.passed &&
    requirements.experienceLevel.passed &&
    requirements.coachApproval.passed;

  // Fetch coach name if approved
  let approvedByName: string | undefined;
  if (profile?.sparring_approved_by) {
    const { data: coachData } = await supabase
      .from("users")
      .select("email, member_profiles(bio)")
      .eq("id", profile.sparring_approved_by)
      .single();

    if (coachData) {
      approvedByName = coachData.email.split("@")[0]; // Use email prefix as fallback
    }
  }

  return {
    eligible,
    blockers,
    requirements,
    meta: {
      membershipPlanName: plan?.name,
      experienceLevel: experienceLevel,
      approvedBy: approvedByName,
      approvedAt: profile?.sparring_approved_at || undefined,
      approvalNotes: profile?.sparring_approval_notes || undefined,
    },
  };
}

/**
 * Quick check if member can request sparring (used in UI)
 */
export async function canRequestSparring(memberId: string): Promise<boolean> {
  const result = await checkSparringEligibility(memberId);
  return result.eligible;
}

/**
 * Get eligibility blockers as user-friendly messages
 */
export function getEligibilityMessages(result: SparringEligibilityResult): string[] {
  if (result.eligible) {
    return ["You are eligible for sparring!"];
  }

  return result.blockers;
}

/**
 * Get progress towards sparring eligibility (for UI)
 */
export function getSparringProgress(result: SparringEligibilityResult): {
  completed: number;
  total: number;
  percentage: number;
} {
  const gates = [
    result.requirements.membershipPlan.passed,
    result.requirements.experienceLevel.passed,
    result.requirements.coachApproval.passed,
  ];

  const completed = gates.filter(Boolean).length;
  const total = gates.length;
  const percentage = Math.floor((completed / total) * 100);

  return { completed, total, percentage };
}

/**
 * Check if member is blocked only by coach approval
 * (useful for showing "Request Approval" vs "Upgrade Plan")
 */
export function isAwaitingCoachApproval(result: SparringEligibilityResult): boolean {
  return (
    !result.eligible &&
    result.requirements.membershipPlan.passed &&
    result.requirements.experienceLevel.passed &&
    !result.requirements.coachApproval.passed
  );
}

// =============================================================================
// UTILITY FUNCTIONS
// =============================================================================

function capitalizeFirst(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/**
 * Get sparring eligibility status icon
 */
export function getEligibilityIcon(eligible: boolean): string {
  return eligible ? "✅" : "🚫";
}

/**
 * Get eligibility color for UI
 */
export function getEligibilityColor(eligible: boolean): "green" | "red" | "yellow" {
  return eligible ? "green" : "red";
}

/**
 * Format approval date for display
 */
export function formatApprovalDate(dateString: string | undefined): string {
  if (!dateString) return "Not approved";

  const date = new Date(dateString);
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}
