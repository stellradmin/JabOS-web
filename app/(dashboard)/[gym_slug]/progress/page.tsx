/**
 * Member Progress Dashboard
 * Displays XP rings, level, streak, achievements, and recent activity
 */

import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth/session";
import {
  getMemberProgress,
  getOrganizationAchievements,
  getMemberAchievements,
  getXPTransactions,
  getSparringEligibility,
} from "@/server/actions/progress-actions";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/ui/page-header";
import { MetricCard } from "@/components/ui/metric-card";
import { Rings } from "@/components/progress/rings";
import { LevelBadge } from "@/components/progress/level-badge";
import { StreakIndicator } from "@/components/progress/streak-indicator";
import { AchievementGrid } from "@/components/progress/achievement-card";
import { NextUnlockCard } from "@/components/progress/next-unlock-card";
import { XPTransactionFeed } from "@/components/progress/xp-transaction-feed";
import { Button } from "@/components/ui/button";
import { Award, Target, TrendingUp, Zap } from "lucide-react";

/**
 * Calculate XP needed for next level
 * Formula: 100 * level^1.5
 */
function calculateXPForLevel(level: number): number {
  return Math.floor(100 * Math.pow(level, 1.5));
}

/**
 * Calculate progress to next level
 */
function calculateLevelProgress(totalXP: number, currentLevel: number) {
  let xpForCurrentLevel = 0;
  for (let i = 1; i < currentLevel; i++) {
    xpForCurrentLevel += calculateXPForLevel(i);
  }

  const xpForNextLevel = calculateXPForLevel(currentLevel);
  const xpInCurrentLevel = totalXP - xpForCurrentLevel;
  const progress = Math.min(100, Math.floor((xpInCurrentLevel / xpForNextLevel) * 100));
  const remaining = Math.max(0, xpForNextLevel - xpInCurrentLevel);

  return {
    xpForNextLevel,
    xpInCurrentLevel,
    progress,
    remaining,
  };
}

export default async function ProgressPage({
  params,
}: {
  params: Promise<{ gym_slug: string }>;
}) {
  const { gym_slug } = await params;
  const session = await getSession();

  if (!session) {
    redirect("/login");
  }

  if (session.organization.slug !== gym_slug) {
    redirect(`/${session.organization.slug}/progress`);
  }

  // Fetch all progress data
  const [progressResult, achievementsResult, earnedResult, transactionsResult, eligibilityResult] = await Promise.all([
    getMemberProgress(),
    getOrganizationAchievements(),
    getMemberAchievements(),
    getXPTransactions(undefined, 20),
    getSparringEligibility(),
  ]);

  if (!progressResult.success || !progressResult.data) {
    return (
      <div className="space-y-6">
        <PageHeader
          eyebrow="Progress"
          title="Your Progress"
          description="Track your training progress, achievements, and level."
        />
        <Card>
          <CardContent className="py-12">
            <p className="text-center text-muted-foreground">
              No progress data available yet. Start training to begin your journey!
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const progress = progressResult.data;
  const achievements = achievementsResult.success ? achievementsResult.data : [];
  const earnedAchievements = earnedResult.success ? earnedResult.data : [];
  const transactions = transactionsResult.success ? transactionsResult.data : [];
  const eligibility = eligibilityResult.success ? eligibilityResult.data : null;

  // Calculate ring progress (0-100 for each ring)
  const ringProgress = {
    strike: Math.min(100, progress.current_week_strike_xp || 0),
    defense: Math.min(100, progress.current_week_defense_xp || 0),
    sparring: Math.min(100, progress.current_week_sparring_xp || 0),
    conditioning: Math.min(100, progress.current_week_conditioning_xp || 0),
  };

  // Calculate level progress
  const levelProgress = calculateLevelProgress(
    progress.total_xp || 0,
    progress.current_level || 1
  );

  // Calculate summary metrics
  const totalXP = progress.total_xp || 0;
  const currentLevel = progress.current_level || 1;
  const streakDays = progress.streak_days || 0;
  const totalClasses = progress.total_classes || 0;
  const totalWorkouts = progress.total_workouts || 0;
  const totalSparring = progress.total_sparring || 0;

  // Find next achievement (closest to completion)
  const nextAchievement = achievements
    .filter((achievement: any) => {
      // Only show class_count, sparring_count, or workout_count achievements
      return (
        achievement.trigger_type === "class_count" ||
        achievement.trigger_type === "sparring_count" ||
        achievement.trigger_type === "workout_count"
      );
    })
    .map((achievement: any) => {
      const earned = earnedAchievements.some(
        (ea: any) => ea.achievements?.id === achievement.id
      );
      if (earned) return null;

      let currentValue = 0;
      if (achievement.trigger_type === "class_count") {
        currentValue = totalClasses;
      } else if (achievement.trigger_type === "sparring_count") {
        currentValue = totalSparring;
      } else if (achievement.trigger_type === "workout_count") {
        currentValue = totalWorkouts;
      }

      const progress = Math.min(
        100,
        Math.floor((currentValue / (achievement.trigger_value || 1)) * 100)
      );

      return {
        ...achievement,
        currentValue,
        progress,
      };
    })
    .filter(Boolean)
    .sort((a: any, b: any) => b.progress - a.progress)[0];

  const summaryCards = [
    {
      label: "Total XP",
      value: totalXP.toLocaleString(),
      trend: `Level ${currentLevel}`,
      trendTone: "neutral" as const,
      icon: <Zap className="h-4 w-4" />,
    },
    {
      label: "Training Streak",
      value: streakDays,
      trend: streakDays >= 7 ? "On fire! 🔥" : "Keep going!",
      trendTone: (streakDays >= 7 ? "positive" : "neutral") as const,
      icon: <Target className="h-4 w-4" />,
    },
    {
      label: "Achievements",
      value: earnedAchievements.length,
      trend: `${achievements.length} total available`,
      trendTone: "neutral" as const,
      icon: <Award className="h-4 w-4" />,
    },
    {
      label: "Activities",
      value: totalClasses + totalWorkouts + totalSparring,
      trend: `${totalClasses} classes • ${totalWorkouts} workouts`,
      trendTone: "neutral" as const,
      icon: <TrendingUp className="h-4 w-4" />,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Progress"
        title="Your Training Progress"
        description="Track your XP, level up, complete achievements, and dominate the rings."
        meta={
          <div className="flex flex-wrap items-center gap-2">
            <LevelBadge level={currentLevel} showLabel />
            {streakDays > 0 && <StreakIndicator streakDays={streakDays} showLabel animated />}
            <Badge variant="outline">
              {earnedAchievements.length}/{achievements.length} achievements
            </Badge>
          </div>
        }
      />

      {/* Summary metrics */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {summaryCards.map((metric) => (
          <MetricCard
            key={metric.label}
            label={metric.label}
            value={metric.value}
            trend={metric.trend}
            trendTone={metric.trendTone}
          />
        ))}
      </section>

      {/* Rings */}
      <Rings
        ringProgress={ringProgress}
        streakDays={streakDays}
        level={currentLevel}
        target={4}
      />

      {/* Level Progress & Next Achievement */}
      <div className="grid gap-4 lg:grid-cols-2">
        {/* Next Level Card */}
        <NextUnlockCard
          type="level"
          currentValue={levelProgress.xpInCurrentLevel}
          targetValue={levelProgress.xpForNextLevel}
          reward={`Level ${currentLevel + 1}`}
          title={`Level ${currentLevel + 1}`}
          description={`Earn ${levelProgress.remaining.toLocaleString()} more XP to reach the next level.`}
          estimatedTime={
            levelProgress.remaining < 100
              ? "Just a few more activities!"
              : levelProgress.remaining < 500
              ? "~1-2 weeks"
              : "~3-4 weeks"
          }
        />

        {/* Next Achievement Card */}
        {nextAchievement && (
          <NextUnlockCard
            type="achievement"
            currentValue={nextAchievement.currentValue}
            targetValue={nextAchievement.trigger_value}
            reward={`+${nextAchievement.xp_reward} XP`}
            title={nextAchievement.name}
            description={nextAchievement.description}
            estimatedTime={
              nextAchievement.progress >= 80
                ? "Almost there!"
                : nextAchievement.progress >= 50
                ? "Halfway there!"
                : "Keep training!"
            }
          />
        )}

        {/* Sparring Eligibility Card */}
        {eligibility && !eligibility.eligible && (
          <Card className="border-orange-200 bg-gradient-to-br from-orange-50 to-red-50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <span>🥊</span>
                Sparring Locked
              </CardTitle>
              <CardDescription>
                Complete these requirements to unlock sparring
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {eligibility.blockers.map((blocker: string, index: number) => (
                <div
                  key={index}
                  className="flex items-start gap-2 rounded-lg bg-white/70 px-3 py-2 text-sm"
                >
                  <span className="text-orange-500">⚠️</span>
                  <p className="text-gray-700">{blocker}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        )}
      </div>

      {/* Recent Activity & Achievements */}
      <div className="grid gap-4 lg:grid-cols-2">
        {/* XP Transaction Feed */}
        <XPTransactionFeed transactions={transactions} limit={10} />

        {/* Recent Achievements (if any) */}
        {earnedAchievements.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Recent Achievements</CardTitle>
              <CardDescription>Your latest unlocks</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {earnedAchievements.slice(0, 3).map((item: any) => (
                <div
                  key={item.id}
                  className="flex items-center gap-3 rounded-lg border border-yellow-200 bg-gradient-to-r from-yellow-50 to-amber-50 p-3"
                >
                  <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-yellow-100 border border-yellow-300 text-xl">
                    <span>{item.achievements?.icon || "🏆"}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-900 truncate">
                      {item.achievements?.name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      +{item.achievements?.xp_reward} XP
                    </p>
                  </div>
                  <Badge variant="secondary" className="bg-green-600 text-white flex-shrink-0">
                    ✓
                  </Badge>
                </div>
              ))}
            </CardContent>
          </Card>
        )}
      </div>

      {/* All Achievements */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">All Achievements</h2>
            <p className="text-sm text-muted-foreground">
              Unlock achievements by training and hitting milestones
            </p>
          </div>
        </div>
        <AchievementGrid
          achievements={achievements}
          earnedAchievements={earnedAchievements.map((ea: any) => ({
            achievement_id: ea.achievements?.id,
            earned_at: ea.earned_at,
          }))}
        />
      </div>
    </div>
  );
}
