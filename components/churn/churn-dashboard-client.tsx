"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { RiskDetailModal } from "./risk-detail-modal";
import { InterventionComposer } from "./intervention-composer";
import { markMemberSafe } from "@/server/actions/churn-actions";
import { toast } from "sonner";

interface Member {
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
}

interface ChurnDashboardClientProps {
  initialMembers: Member[];
  filter?: "low" | "medium" | "high";
}

export function ChurnDashboardClient({
  initialMembers,
  filter,
}: ChurnDashboardClientProps) {
  const router = useRouter();
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [composerModalOpen, setComposerModalOpen] = useState(false);

  const handleViewDetails = (member: Member) => {
    setSelectedMember(member);
    setDetailModalOpen(true);
  };

  const handleSendNudge = (member: Member) => {
    setSelectedMember(member);
    setComposerModalOpen(true);
  };

  const handleMarkSafe = async (member: Member) => {
    const result = await markMemberSafe(member.member_id, "Manually marked as safe by coach");
    if (result.error) {
      toast.error("Failed to mark member as safe", {
        description: result.error,
      });
    } else {
      toast.success("Member marked as safe");
      router.refresh();
    }
  };

  const handleFilterChange = (newFilter: "all" | "high" | "medium" | "low") => {
    if (newFilter === "all") {
      router.push("?");
    } else {
      router.push(`?filter=${newFilter}`);
    }
  };

  if (initialMembers.length === 0) {
    return (
      <Card className="p-6">
        <div className="text-center py-8 text-muted-foreground">
          {filter
            ? `No ${filter} risk members found`
            : "No at-risk members found"}
        </div>
      </Card>
    );
  }

  return (
    <>
      <Card className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold">At-Risk Members</h2>
          <div className="flex gap-2">
            <Button
              variant={!filter ? "default" : "outline"}
              size="sm"
              onClick={() => handleFilterChange("all")}
            >
              All
            </Button>
            <Button
              variant={filter === "high" ? "default" : "outline"}
              size="sm"
              onClick={() => handleFilterChange("high")}
            >
              High Risk
            </Button>
            <Button
              variant={filter === "medium" ? "default" : "outline"}
              size="sm"
              onClick={() => handleFilterChange("medium")}
            >
              Medium Risk
            </Button>
            <Button
              variant={filter === "low" ? "default" : "outline"}
              size="sm"
              onClick={() => handleFilterChange("low")}
            >
              Low Risk
            </Button>
          </div>
        </div>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Member</TableHead>
              <TableHead>Risk Score</TableHead>
              <TableHead>Days Inactive</TableHead>
              <TableHead>Attendance Drop</TableHead>
              <TableHead>Engagement</TableHead>
              <TableHead>Next Expected</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {initialMembers.map((member) => {
              const user = member.users;
              const profile = user?.member_profiles;

              // Risk badge color
              const riskColor =
                member.risk_band === "high"
                  ? "destructive"
                  : member.risk_band === "medium"
                  ? "default"
                  : "secondary";

              return (
                <TableRow key={member.member_id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar>
                        <AvatarImage src={user?.avatar_url} />
                        <AvatarFallback>
                          {user?.full_name?.charAt(0) || "?"}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium">{user?.full_name}</p>
                        <p className="text-sm text-muted-foreground">
                          {profile?.experience_level || "No level"} •{" "}
                          {profile?.weight_class || "No class"}
                        </p>
                      </div>
                    </div>
                  </TableCell>

                  <TableCell>
                    <div className="flex items-center gap-2">
                      <div className="w-16 bg-secondary rounded-full h-2">
                        <div
                          className={`h-2 rounded-full ${
                            member.risk_band === "high"
                              ? "bg-destructive"
                              : member.risk_band === "medium"
                              ? "bg-yellow-500"
                              : "bg-green-500"
                          }`}
                          style={{ width: `${member.risk_score}%` }}
                        />
                      </div>
                      <span className="text-sm font-medium">
                        {member.risk_score}
                      </span>
                    </div>
                    <Badge variant={riskColor} className="mt-1">
                      {member.risk_band}
                    </Badge>
                  </TableCell>

                  <TableCell>
                    <span
                      className={
                        member.days_since_last_activity >= 14
                          ? "text-destructive font-medium"
                          : member.days_since_last_activity >= 7
                          ? "text-yellow-600 font-medium"
                          : ""
                      }
                    >
                      {member.days_since_last_activity} days
                    </span>
                  </TableCell>

                  <TableCell>
                    {member.attendance_drop_rate > 0 ? (
                      <span className="text-destructive">
                        -{member.attendance_drop_rate.toFixed(0)}%
                      </span>
                    ) : (
                      <span className="text-green-600">
                        +{Math.abs(member.attendance_drop_rate).toFixed(0)}%
                      </span>
                    )}
                  </TableCell>

                  <TableCell>
                    <div className="flex items-center gap-2">
                      <div className="w-12 bg-secondary rounded-full h-2">
                        <div
                          className="h-2 rounded-full bg-primary"
                          style={{ width: `${member.engagement_score}%` }}
                        />
                      </div>
                      <span className="text-sm">{member.engagement_score}</span>
                    </div>
                  </TableCell>

                  <TableCell>
                    <span className="text-sm">
                      {new Date(member.next_expected_visit).toLocaleDateString()}
                    </span>
                  </TableCell>

                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleSendNudge(member)}
                      >
                        Send Nudge
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleViewDetails(member)}
                      >
                        View
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </Card>

      {/* Risk Detail Modal */}
      {selectedMember && (
        <RiskDetailModal
          open={detailModalOpen}
          onOpenChange={setDetailModalOpen}
          member={selectedMember}
          onSendNudge={() => {
            setDetailModalOpen(false);
            setComposerModalOpen(true);
          }}
          onMarkSafe={() => {
            handleMarkSafe(selectedMember);
            setDetailModalOpen(false);
          }}
        />
      )}

      {/* Intervention Composer Modal */}
      {selectedMember && (
        <InterventionComposer
          open={composerModalOpen}
          onOpenChange={setComposerModalOpen}
          member={{
            member_id: selectedMember.member_id,
            days_since_last_activity: selectedMember.days_since_last_activity,
            users: selectedMember.users,
          }}
          onSuccess={() => {
            router.refresh();
          }}
        />
      )}
    </>
  );
}
