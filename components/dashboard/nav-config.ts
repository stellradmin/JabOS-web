import {
  Activity,
  AlertTriangle,
  Bell,
  CalendarCheck,
  ChartSpline,
  FileText,
  MessageCircle,
  Settings,
  SquareStack,
  Timer,
  Users,
  Swords,
} from "lucide-react";

export interface DashboardNavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

export const dashboardNavItems: DashboardNavItem[] = [
  { label: "Overview", href: "", icon: SquareStack },
  { label: "Schedule", href: "schedule", icon: CalendarCheck },
  { label: "Members", href: "members", icon: Users },
  { label: "Attendance", href: "attendance", icon: Activity },
  { label: "Workouts", href: "workouts", icon: FileText },
  { label: "Timer", href: "timer", icon: Timer },
  { label: "Sparring", href: "sparring", icon: Swords },
  { label: "Messages", href: "messages", icon: MessageCircle },
  { label: "Announcements", href: "announcements", icon: Bell },
  { label: "Analytics", href: "analytics", icon: ChartSpline },
  { label: "Churn Rescue", href: "churn", icon: AlertTriangle },
  { label: "Settings", href: "settings", icon: Settings },
];
