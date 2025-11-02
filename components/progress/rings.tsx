/**
 * Rings Component
 * 4 circular progress rings showing weekly training progress across categories
 */

"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { LevelBadge } from "./level-badge";
import { StreakIndicator } from "./streak-indicator";

interface RingProgress {
  strike: number;
  defense: number;
  sparring: number;
  conditioning: number;
}

interface RingsProps {
  ringProgress: RingProgress;
  streakDays?: number;
  level?: number;
  target?: number; // Classes needed to complete each ring (default 4)
  showLabels?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
}

interface RingConfig {
  name: string;
  color: string;
  strokeColor: string;
  bgColor: string;
  icon: string;
}

const RING_CONFIGS: Record<keyof RingProgress, RingConfig> = {
  strike: {
    name: "Strike",
    color: "text-red-500",
    strokeColor: "#ef4444",
    bgColor: "bg-red-50",
    icon: "👊",
  },
  defense: {
    name: "Defense",
    color: "text-blue-500",
    strokeColor: "#3b82f6",
    bgColor: "bg-blue-50",
    icon: "🛡️",
  },
  sparring: {
    name: "Sparring",
    color: "text-purple-500",
    strokeColor: "#a855f7",
    bgColor: "bg-purple-50",
    icon: "🥊",
  },
  conditioning: {
    name: "Conditioning",
    color: "text-green-500",
    strokeColor: "#22c55e",
    bgColor: "bg-green-50",
    icon: "💪",
  },
};

/**
 * Single circular progress ring
 */
function CircularRing({
  progress,
  config,
  size = 120,
  strokeWidth = 12,
}: {
  progress: number;
  config: RingConfig;
  size?: number;
  strokeWidth?: number;
}) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (progress / 100) * circumference;
  const center = size / 2;

  return (
    <svg width={size} height={size} className="transform -rotate-90">
      {/* Background circle */}
      <circle
        cx={center}
        cy={center}
        r={radius}
        fill="none"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        className="text-gray-200"
      />
      {/* Progress circle */}
      <circle
        cx={center}
        cy={center}
        r={radius}
        fill="none"
        stroke={config.strokeColor}
        strokeWidth={strokeWidth}
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        strokeLinecap="round"
        className="transition-all duration-500 ease-out"
      />
    </svg>
  );
}

/**
 * Individual ring card with tooltip
 */
function RingCard({
  ringType,
  progress,
  target = 4,
  size = "md",
}: {
  ringType: keyof RingProgress;
  progress: number;
  target?: number;
  size?: "sm" | "md" | "lg";
}) {
  const config = RING_CONFIGS[ringType];
  const [isHovered, setIsHovered] = useState(false);

  // Calculate classes completed and needed
  const classesCompleted = Math.floor((progress / 100) * target);
  const classesNeeded = Math.max(0, target - classesCompleted);

  // Determine ring size based on size prop
  const ringSize = size === "sm" ? 80 : size === "lg" ? 160 : 120;
  const strokeWidth = size === "sm" ? 8 : size === "lg" ? 16 : 12;
  const iconSize = size === "sm" ? "text-2xl" : size === "lg" ? "text-5xl" : "text-4xl";

  return (
    <div
      className="relative flex flex-col items-center gap-2"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Ring with icon overlay */}
      <div className="relative">
        <CircularRing
          progress={progress}
          config={config}
          size={ringSize}
          strokeWidth={strokeWidth}
        />
        {/* Icon in center */}
        <div
          className="absolute inset-0 flex items-center justify-center"
          style={{ fontSize: iconSize === "text-2xl" ? "1.5rem" : iconSize === "text-5xl" ? "3rem" : "2.5rem" }}
        >
          <span>{config.icon}</span>
        </div>
        {/* Percentage label */}
        <div className="absolute -bottom-2 left-1/2 -translate-x-1/2">
          <span
            className={cn(
              "inline-flex items-center justify-center rounded-full px-2 py-0.5 text-xs font-bold text-white shadow-sm",
              progress >= 100 ? "bg-gradient-to-r from-green-500 to-emerald-600" : "bg-gray-700"
            )}
          >
            {progress}%
          </span>
        </div>
      </div>

      {/* Label */}
      <div className="text-center">
        <p className={cn("font-semibold", config.color, size === "sm" ? "text-sm" : "text-base")}>
          {config.name}
        </p>
        <p className="text-xs text-muted-foreground">
          {classesCompleted}/{target} classes
        </p>
      </div>

      {/* Tooltip on hover */}
      {isHovered && (
        <div className="absolute -top-16 left-1/2 -translate-x-1/2 z-10 w-48 rounded-lg bg-gray-900 px-3 py-2 text-xs text-white shadow-lg">
          {progress >= 100 ? (
            <p className="font-semibold text-green-400">✓ Ring Complete!</p>
          ) : (
            <>
              <p className="font-semibold">{classesNeeded} more {ringType} {classesNeeded === 1 ? "class" : "classes"}</p>
              <p className="text-gray-300 mt-1">to complete this ring</p>
            </>
          )}
          <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-gray-900 transform rotate-45" />
        </div>
      )}
    </div>
  );
}

/**
 * Main Rings Component
 */
export function Rings({
  ringProgress,
  streakDays,
  level,
  target = 4,
  showLabels = true,
  size = "md",
  className,
}: RingsProps) {
  const totalProgress = Math.floor(
    (ringProgress.strike +
      ringProgress.defense +
      ringProgress.sparring +
      ringProgress.conditioning) /
      4
  );

  const completedRings = [
    ringProgress.strike >= 100,
    ringProgress.defense >= 100,
    ringProgress.sparring >= 100,
    ringProgress.conditioning >= 100,
  ].filter(Boolean).length;

  return (
    <Card className={cn("", className)}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              Weekly Progress
              {level && <LevelBadge level={level} size="sm" />}
            </CardTitle>
            <CardDescription>
              {completedRings}/4 rings complete
              {streakDays !== undefined && streakDays > 0 && (
                <span className="ml-2">•</span>
              )}
              {streakDays !== undefined && streakDays > 0 && (
                <span className="ml-2">
                  <StreakIndicator streakDays={streakDays} size="sm" />
                </span>
              )}
            </CardDescription>
          </div>
          {/* Overall progress */}
          <div className="text-right">
            <p className="text-2xl font-bold">{totalProgress}%</p>
            <p className="text-xs text-muted-foreground">Overall</p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {/* Rings grid */}
        <div
          className={cn(
            "grid gap-6",
            size === "sm" ? "grid-cols-4" : "grid-cols-2 md:grid-cols-4"
          )}
        >
          <RingCard
            ringType="strike"
            progress={ringProgress.strike}
            target={target}
            size={size}
          />
          <RingCard
            ringType="defense"
            progress={ringProgress.defense}
            target={target}
            size={size}
          />
          <RingCard
            ringType="sparring"
            progress={ringProgress.sparring}
            target={target}
            size={size}
          />
          <RingCard
            ringType="conditioning"
            progress={ringProgress.conditioning}
            target={target}
            size={size}
          />
        </div>

        {/* Completion message */}
        {completedRings === 4 && (
          <div className="mt-6 rounded-lg bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 p-4 text-center">
            <p className="text-lg font-bold text-green-700">
              🎉 All Rings Complete!
            </p>
            <p className="text-sm text-green-600 mt-1">
              You crushed this week's training goals!
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

/**
 * Compact Rings Widget (for dashboard)
 */
export function RingsCompact({
  ringProgress,
  level,
  className,
}: {
  ringProgress: RingProgress;
  level?: number;
  className?: string;
}) {
  return <Rings ringProgress={ringProgress} level={level} size="sm" showLabels={false} className={className} />;
}
