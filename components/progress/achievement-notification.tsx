/**
 * Achievement Notification Component
 * Celebratory toast notification when members unlock achievements
 */

"use client";

import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import confetti from "canvas-confetti";

interface Achievement {
  id: string;
  name: string;
  description: string;
  icon?: string;
  xp_reward: number;
  trigger_type: string;
}

/**
 * Show celebration notification when achievement is unlocked
 */
export function showAchievementNotification(achievement: Achievement) {
  // Trigger confetti effect
  triggerConfetti();

  // Show custom toast with achievement details
  toast.custom(
    (t) => (
      <div className="w-full max-w-md rounded-lg border-2 border-yellow-300 bg-gradient-to-br from-yellow-50 to-amber-50 p-4 shadow-lg">
        <div className="flex items-start gap-3">
          {/* Achievement Icon */}
          <div className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-full bg-yellow-100 border-2 border-yellow-400 text-3xl shadow-sm animate-bounce">
            <span>{achievement.icon || "🏆"}</span>
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <p className="text-sm font-bold text-yellow-900 uppercase tracking-wide">
                Achievement Unlocked!
              </p>
              <span className="text-lg">🎉</span>
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-1">
              {achievement.name}
            </h3>
            <p className="text-sm text-gray-700 mb-2">
              {achievement.description}
            </p>
            <Badge className="bg-purple-600 hover:bg-purple-700 text-white font-bold">
              +{achievement.xp_reward} XP
            </Badge>
          </div>

          {/* Close button */}
          <button
            onClick={() => toast.dismiss(t)}
            className="flex-shrink-0 text-gray-400 hover:text-gray-600 transition-colors"
            aria-label="Close"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M12 4L4 12M4 4L12 12"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </div>
      </div>
    ),
    {
      duration: 6000, // Show for 6 seconds
      position: "top-center",
    }
  );
}

/**
 * Trigger confetti celebration effect
 */
function triggerConfetti() {
  // Only trigger confetti if canvas-confetti is available
  if (typeof window === "undefined" || !confetti) return;

  const count = 200;
  const defaults = {
    origin: { y: 0.7 },
    zIndex: 9999,
  };

  function fire(particleRatio: number, opts: any) {
    confetti({
      ...defaults,
      ...opts,
      particleCount: Math.floor(count * particleRatio),
    });
  }

  // Fire multiple confetti bursts for celebration effect
  fire(0.25, {
    spread: 26,
    startVelocity: 55,
  });

  fire(0.2, {
    spread: 60,
  });

  fire(0.35, {
    spread: 100,
    decay: 0.91,
    scalar: 0.8,
  });

  fire(0.1, {
    spread: 120,
    startVelocity: 25,
    decay: 0.92,
    scalar: 1.2,
  });

  fire(0.1, {
    spread: 120,
    startVelocity: 45,
  });
}

/**
 * Simple notification for XP gain (without confetti)
 */
export function showXPNotification(amount: number, reason: string) {
  const icon = getReasonIcon(reason);
  const message = getReasonMessage(reason);

  toast.success(
    <div className="flex items-center gap-2">
      <span className="text-xl">{icon}</span>
      <div>
        <p className="font-semibold">+{amount} XP</p>
        <p className="text-xs text-muted-foreground">{message}</p>
      </div>
    </div>,
    {
      duration: 3000,
    }
  );
}

/**
 * Level up notification
 */
export function showLevelUpNotification(newLevel: number, totalXP: number) {
  // Trigger confetti
  triggerConfetti();

  toast.custom(
    (t) => (
      <div className="w-full max-w-md rounded-lg border-2 border-purple-300 bg-gradient-to-br from-purple-50 to-indigo-50 p-4 shadow-lg">
        <div className="flex items-start gap-3">
          {/* Level Icon */}
          <div className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-full bg-purple-100 border-2 border-purple-400 text-3xl shadow-sm animate-bounce">
            <span>⭐</span>
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <p className="text-sm font-bold text-purple-900 uppercase tracking-wide">
                Level Up!
              </p>
              <span className="text-lg">🚀</span>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-1">
              Level {newLevel}
            </h3>
            <p className="text-sm text-gray-700">
              {totalXP.toLocaleString()} Total XP
            </p>
          </div>

          {/* Close button */}
          <button
            onClick={() => toast.dismiss(t)}
            className="flex-shrink-0 text-gray-400 hover:text-gray-600 transition-colors"
            aria-label="Close"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M12 4L4 12M4 4L12 12"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </div>
      </div>
    ),
    {
      duration: 5000,
      position: "top-center",
    }
  );
}

/**
 * Streak milestone notification
 */
export function showStreakMilestoneNotification(streakDays: number) {
  const icon = streakDays >= 90 ? "🔥🔥🔥" : streakDays >= 30 ? "🔥🔥" : "🔥";
  const message =
    streakDays >= 90
      ? "Legendary streak!"
      : streakDays >= 30
      ? "Epic streak!"
      : "On fire!";

  toast.success(
    <div className="flex items-center gap-3">
      <span className="text-3xl animate-pulse">{icon}</span>
      <div>
        <p className="font-bold text-orange-600">{streakDays}-Day Streak!</p>
        <p className="text-xs text-muted-foreground">{message}</p>
      </div>
    </div>,
    {
      duration: 4000,
    }
  );
}

/**
 * Get icon for XP reason
 */
function getReasonIcon(reason: string): string {
  switch (reason) {
    case "class_attendance":
      return "🎓";
    case "workout_log":
      return "💪";
    case "sparring_complete":
      return "🥊";
    case "streak_bonus":
      return "🔥";
    default:
      return "✨";
  }
}

/**
 * Get message for XP reason
 */
function getReasonMessage(reason: string): string {
  switch (reason) {
    case "class_attendance":
      return "Class completed";
    case "workout_log":
      return "Workout logged";
    case "sparring_complete":
      return "Sparring session";
    case "streak_bonus":
      return "Streak bonus";
    default:
      return "XP earned";
  }
}
