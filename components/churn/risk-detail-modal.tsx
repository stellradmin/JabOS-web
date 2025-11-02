"use client";

import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertTriangle,
  TrendingDown,
  Calendar,
  Activity,
  Mail,
  Phone,
  MessageSquare,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import { getInterventionHistory } from "@/server/actions/churn-actions";

interface RiskDetailModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  member: {
    member_id: string;
    risk_score: number;
    risk_band: "low" | "medium" | "high";
    days_since_last_activity: number;
    attendance_drop_rate: number;
    engagement_score: number;
    next_expected_visit: string;
    calculated_at: string;
    users: {
      id: string;
      full_name: string;
      email: string;
      avatar_url?: string;
      member_profiles?: {
        experience_level?: string;
        weight_class?: string;
        total_classes_attended?: number;
        total_sparring_sessions?: number;
        current_streak_days?: number;
      };
    };
  };
  onSendNudge: () => void;
  onMarkSafe: () => void;
}

export function RiskDetailModal({
  open,
  onOpenChange,
  member,
  onSendNudge,
  onMarkSafe,
}: RiskDetailModalProps) {
  const [interventions, setInterventions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const user = member.users;
  const profile = user.member_profiles;

  useEffect(() => {
    if (open) {
      loadInterventionHistory();
    }
  }, [open, member.member_id]);

  async function loadInterventionHistory() {
    setLoading(true);
    const result = await getInterventionHistory(member.member_id);
    if (result.success && result.data) {
      setInterventions(result.data);
    }
    setLoading(false);
  }

  // Calculate risk factor breakdown
  const riskFactors = [
    {
      label: "Days Inactive",
      value: member.days_since_last_activity,
      weight: member.days_since_last_activity >= 14 ? 40 : member.days_since_last_activity >= 7 ? 25 : 15,
      severity: member.days_since_last_activity >= 14 ? "high" : member.days_since_last_activity >= 7 ? "medium" : "low",
    },
    {
      label: "Attendance Drop",
      value: `${member.attendance_drop_rate.toFixed(0)}%`,
      weight: member.attendance_drop_rate > 50 ? 30 : member.attendance_drop_rate > 25 ? 20 : 10,
      severity: member.attendance_drop_rate > 50 ? "high" : member.attendance_drop_rate > 25 ? "medium" : "low",
    },
    {
      label: "Low Engagement",
      value: member.engagement_score,
      weight: member.engagement_score < 30 ? 30 : member.engagement_score < 50 ? 20 : 10,
      severity: member.engagement_score < 30 ? "high" : member.engagement_score < 50 ? "medium" : "low",
    },
  ];

  const riskColor =
    member.risk_band === "high"
      ? "destructive"
      : member.risk_band === "medium"
      ? "default"
      : "secondary";

  const getInterventionIcon = (type: string) => {
    switch (type) {
      case "email":
        return <Mail className="h-4 w-4" />;
      case "phone_call":
        return <Phone className="h-4 w-4" />;
      case "coach_message":
        return <MessageSquare className="h-4 w-4" />;
      default:
        return <Mail className="h-4 w-4" />;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "sent":
      case "delivered":
      case "read":
        return <CheckCircle2 className="h-4 w-4 text-green-600" />;
      case "failed":
        return <XCircle className="h-4 w-4 text-destructive" />;
      default:
        return <Activity className="h-4 w-4 text-muted-foreground" />;
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3">
            <Avatar className="h-12 w-12">
              <AvatarImage src={user.avatar_url} />
              <AvatarFallback>{user.full_name?.charAt(0) || "?"}</AvatarFallback>
            </Avatar>
            <div>
              <h3 className="text-xl font-bold">{user.full_name}</h3>
              <p className="text-sm text-muted-foreground font-normal">
                {profile?.experience_level || "No level"} •{" "}
                {profile?.weight_class || "No class"}
              </p>
            </div>
          </DialogTitle>
          <DialogDescription>
            Detailed churn risk analysis and intervention history
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Risk Score Overview */}
          <Card className="p-4">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-muted-foreground" />
                <h4 className="font-semibold">Risk Assessment</h4>
              </div>
              <Badge variant={riskColor}>{member.risk_band} risk</Badge>
            </div>

            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="font-medium">Overall Risk Score</span>
                  <span className="font-bold">{member.risk_score}/100</span>
                </div>
                <div className="w-full bg-secondary rounded-full h-3">
                  <div
                    className={`h-3 rounded-full transition-all ${
                      member.risk_band === "high"
                        ? "bg-destructive"
                        : member.risk_band === "medium"
                        ? "bg-yellow-500"
                        : "bg-green-500"
                    }`}
                    style={{ width: `${member.risk_score}%` }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-xs text-muted-foreground">Last Visit</p>
                    <p className="text-sm font-medium">
                      {member.days_since_last_activity} days ago
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <TrendingDown className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-xs text-muted-foreground">
                      Expected Return
                    </p>
                    <p className="text-sm font-medium">
                      {new Date(member.next_expected_visit).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </Card>

          {/* Risk Factor Breakdown */}
          <Card className="p-4">
            <h4 className="font-semibold mb-3">Risk Factors</h4>
            <div className="space-y-3">
              {riskFactors.map((factor, index) => (
                <div key={index} className="space-y-1">
                  <div className="flex justify-between text-sm">
                    <span className="font-medium">{factor.label}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-muted-foreground">
                        {factor.value}
                      </span>
                      <Badge
                        variant={
                          factor.severity === "high"
                            ? "destructive"
                            : factor.severity === "medium"
                            ? "default"
                            : "secondary"
                        }
                        className="text-xs"
                      >
                        +{factor.weight} pts
                      </Badge>
                    </div>
                  </div>
                  <div className="w-full bg-secondary rounded-full h-2">
                    <div
                      className={`h-2 rounded-full ${
                        factor.severity === "high"
                          ? "bg-destructive"
                          : factor.severity === "medium"
                          ? "bg-yellow-500"
                          : "bg-green-500"
                      }`}
                      style={{ width: `${(factor.weight / 40) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Member Stats */}
          <Card className="p-4">
            <h4 className="font-semibold mb-3">Member Statistics</h4>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <p className="text-xs text-muted-foreground">Classes Attended</p>
                <p className="text-2xl font-bold">
                  {profile?.total_classes_attended || 0}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">
                  Sparring Sessions
                </p>
                <p className="text-2xl font-bold">
                  {profile?.total_sparring_sessions || 0}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Current Streak</p>
                <p className="text-2xl font-bold">
                  {profile?.current_streak_days || 0}
                  <span className="text-sm text-muted-foreground ml-1">
                    days
                  </span>
                </p>
              </div>
            </div>
          </Card>

          {/* Intervention History */}
          <Card className="p-4">
            <h4 className="font-semibold mb-3">Intervention History</h4>
            {loading ? (
              <div className="space-y-2">
                {[...Array(3)].map((_, i) => (
                  <Skeleton key={i} className="h-16 w-full" />
                ))}
              </div>
            ) : interventions.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">
                No interventions yet
              </p>
            ) : (
              <div className="space-y-3">
                {interventions.slice(0, 5).map((intervention) => (
                  <div
                    key={intervention.id}
                    className="flex items-start gap-3 p-3 border rounded-lg"
                  >
                    <div className="mt-0.5">
                      {getInterventionIcon(intervention.intervention_type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="text-sm font-medium capitalize">
                          {intervention.intervention_type.replace(/_/g, " ")}
                        </p>
                        <Badge variant="outline" className="text-xs">
                          {intervention.status}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {new Date(intervention.created_at).toLocaleDateString()}{" "}
                        at{" "}
                        {new Date(intervention.created_at).toLocaleTimeString()}
                      </p>
                      {intervention.notes && (
                        <p className="text-xs mt-1">{intervention.notes}</p>
                      )}
                    </div>
                    <div>{getStatusIcon(intervention.status)}</div>
                  </div>
                ))}
                {interventions.length > 5 && (
                  <p className="text-xs text-center text-muted-foreground">
                    +{interventions.length - 5} more interventions
                  </p>
                )}
              </div>
            )}
          </Card>

          {/* Quick Actions */}
          <div className="flex gap-2">
            <Button onClick={onSendNudge} className="flex-1">
              <Mail className="h-4 w-4 mr-2" />
              Send Nudge
            </Button>
            <Button
              onClick={onMarkSafe}
              variant="outline"
              className="flex-1"
            >
              <CheckCircle2 className="h-4 w-4 mr-2" />
              Mark as Safe
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
