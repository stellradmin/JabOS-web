"use client";

import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Mail,
  Phone,
  MessageSquare,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  MoreHorizontal,
  Calendar,
  RefreshCw,
} from "lucide-react";
import { getNudgeQueue } from "@/server/actions/churn-actions";
import { format } from "date-fns";

interface NudgeQueueManagerProps {
  refreshTrigger?: number;
}

export function NudgeQueueManager({ refreshTrigger }: NudgeQueueManagerProps) {
  const [nudges, setNudges] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "scheduled" | "sent" | "failed">("all");

  useEffect(() => {
    loadNudges();
  }, [filter, refreshTrigger]);

  async function loadNudges() {
    setLoading(true);
    const result = await getNudgeQueue(
      filter === "all" ? undefined : filter
    );
    if (result.success && result.data) {
      setNudges(result.data);
    }
    setLoading(false);
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "scheduled":
        return <Clock className="h-4 w-4 text-blue-600" />;
      case "sent":
        return <CheckCircle2 className="h-4 w-4 text-green-600" />;
      case "failed":
        return <XCircle className="h-4 w-4 text-destructive" />;
      case "canceled":
        return <AlertCircle className="h-4 w-4 text-muted-foreground" />;
      default:
        return <Clock className="h-4 w-4 text-muted-foreground" />;
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "email":
        return <Mail className="h-4 w-4" />;
      case "phone_call":
        return <Phone className="h-4 w-4" />;
      default:
        return <MessageSquare className="h-4 w-4" />;
    }
  };

  const getStatusVariant = (status: string) => {
    switch (status) {
      case "sent":
        return "default";
      case "scheduled":
        return "secondary";
      case "failed":
        return "destructive";
      case "canceled":
        return "outline";
      default:
        return "secondary";
    }
  };

  if (loading) {
    return (
      <Card className="p-6">
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <Skeleton key={i} className="h-16 w-full" />
          ))}
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold">Nudge Queue</h3>
        <div className="flex items-center gap-2">
          <div className="flex gap-1">
            <Button
              variant={filter === "all" ? "default" : "outline"}
              size="sm"
              onClick={() => setFilter("all")}
            >
              All
            </Button>
            <Button
              variant={filter === "scheduled" ? "default" : "outline"}
              size="sm"
              onClick={() => setFilter("scheduled")}
            >
              Scheduled
            </Button>
            <Button
              variant={filter === "sent" ? "default" : "outline"}
              size="sm"
              onClick={() => setFilter("sent")}
            >
              Sent
            </Button>
            <Button
              variant={filter === "failed" ? "default" : "outline"}
              size="sm"
              onClick={() => setFilter("failed")}
            >
              Failed
            </Button>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={loadNudges}
          >
            <RefreshCw className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {nudges.length === 0 ? (
        <div className="text-center py-12">
          <Clock className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
          <p className="text-muted-foreground">
            {filter === "all"
              ? "No nudges in queue"
              : `No ${filter} nudges`}
          </p>
        </div>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Member</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Template</TableHead>
              <TableHead>Scheduled For</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="w-[50px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {nudges.map((nudge) => {
              const user = nudge.users;
              const isOverdue =
                nudge.status === "scheduled" &&
                new Date(nudge.scheduled_for) < new Date();

              return (
                <TableRow key={nudge.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar className="h-8 w-8">
                        <AvatarImage src={user?.avatar_url} />
                        <AvatarFallback>
                          {user?.full_name?.charAt(0) || "?"}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium text-sm">
                          {user?.full_name}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {user?.email}
                        </p>
                      </div>
                    </div>
                  </TableCell>

                  <TableCell>
                    <div className="flex items-center gap-2">
                      {getTypeIcon(nudge.nudge_type)}
                      <span className="text-sm capitalize">
                        {nudge.nudge_type?.replace(/_/g, " ") || "Unknown"}
                      </span>
                    </div>
                  </TableCell>

                  <TableCell>
                    <span className="text-sm capitalize">
                      {nudge.template_id?.replace(/_/g, " ") || "Custom"}
                    </span>
                  </TableCell>

                  <TableCell>
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-2">
                        <Calendar className="h-3 w-3 text-muted-foreground" />
                        <span className="text-sm">
                          {format(new Date(nudge.scheduled_for), "PP")}
                        </span>
                      </div>
                      <span className="text-xs text-muted-foreground">
                        {format(new Date(nudge.scheduled_for), "p")}
                      </span>
                      {isOverdue && (
                        <Badge variant="destructive" className="text-xs w-fit">
                          Overdue
                        </Badge>
                      )}
                    </div>
                  </TableCell>

                  <TableCell>
                    <div className="flex items-center gap-2">
                      {getStatusIcon(nudge.status)}
                      <Badge variant={getStatusVariant(nudge.status)}>
                        {nudge.status}
                      </Badge>
                    </div>
                    {nudge.sent_at && (
                      <p className="text-xs text-muted-foreground mt-1">
                        Sent {format(new Date(nudge.sent_at), "PP")}
                      </p>
                    )}
                  </TableCell>

                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem>
                          View Details
                        </DropdownMenuItem>
                        {nudge.status === "scheduled" && (
                          <>
                            <DropdownMenuItem>
                              Reschedule
                            </DropdownMenuItem>
                            <DropdownMenuItem className="text-destructive">
                              Cancel Nudge
                            </DropdownMenuItem>
                          </>
                        )}
                        {nudge.status === "failed" && (
                          <DropdownMenuItem>
                            Retry Sending
                          </DropdownMenuItem>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      )}

      {/* Summary Stats */}
      <div className="flex items-center justify-between mt-4 pt-4 border-t">
        <p className="text-sm text-muted-foreground">
          {nudges.length} {nudges.length === 1 ? "nudge" : "nudges"} in queue
        </p>
        <div className="flex items-center gap-4 text-sm">
          <div className="flex items-center gap-1">
            <Clock className="h-3 w-3 text-blue-600" />
            <span>
              {nudges.filter((n) => n.status === "scheduled").length} scheduled
            </span>
          </div>
          <div className="flex items-center gap-1">
            <CheckCircle2 className="h-3 w-3 text-green-600" />
            <span>{nudges.filter((n) => n.status === "sent").length} sent</span>
          </div>
          <div className="flex items-center gap-1">
            <XCircle className="h-3 w-3 text-destructive" />
            <span>
              {nudges.filter((n) => n.status === "failed").length} failed
            </span>
          </div>
        </div>
      </div>
    </Card>
  );
}
