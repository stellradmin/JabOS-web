import { redirect } from "next/navigation";
import { CheckCircle } from "lucide-react";
import { getSession } from "@/lib/auth/session";
import { getRecentAttendance } from "@/server/db/attendance";
import { getMembers } from "@/server/db/members";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { EmptyState } from "@/components/ui/empty-state";
import { CheckInDialog } from "@/components/attendance/check-in-dialog";
import { formatDate } from "@/lib/utils";

const methodLabels: Record<string, string> = {
  manual: "Manual",
  qr_code: "QR Code",
  app: "Mobile App",
  kiosk: "Kiosk",
};

export default async function AttendancePage({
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
    redirect(`/${session.organization.slug}/attendance`);
  }

  const attendance = await getRecentAttendance(session.organization.id);
  const members = await getMembers(session.organization.id);
  const mostRecent = attendance[0] as any;
  const canCheckIn = session.user.role === "owner" || session.user.role === "coach";

  // Transform members for CheckInDialog
  const memberList = members.map((member: any) => ({
    id: member.id,
    full_name: member.full_name,
    email: member.email,
    avatar_url: member.avatar_url,
  }));

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Engagement"
        title="Attendance"
        description="Monitor recent check-ins, session duration, and methods. Use this data to keep streaks alive."
        meta={
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="neutral">Records: {attendance.length}</Badge>
            {mostRecent ? (
              <Badge variant="neutral">
                Last check-in: {formatDate(mostRecent.check_in_time, "short")}
              </Badge>
            ) : null}
          </div>
        }
        actions={
          canCheckIn ? (
            <CheckInDialog members={memberList}>
              <Button>
                <CheckCircle className="mr-2 h-4 w-4" />
                Check In Members
              </Button>
            </CheckInDialog>
          ) : undefined
        }
      />

      <Card>
        <CardHeader>
          <CardTitle>Recent check-ins</CardTitle>
          <CardDescription>
            Last 25 check-ins across classes and open gym sessions.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {attendance.length === 0 ? (
            <EmptyState
              title="No attendance records yet"
              description="Once members check in, you’ll see them here."
            />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Member</TableHead>
                  <TableHead>Class</TableHead>
                  <TableHead>Check-in</TableHead>
                  <TableHead>Check-out</TableHead>
                  <TableHead>Method</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {attendance.map((record: any) => (
                  <TableRow key={record.id}>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="font-medium text-zinc-900">
                          {record.users?.full_name}
                        </span>
                        <span className="text-xs text-zinc-500">
                          {record.users?.email}
                        </span>
                        <span className="text-xs capitalize text-zinc-500">
                          {record.users?.role}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm text-zinc-600">
                      {record.class_instances?.classes?.title ?? "Open gym"}
                    </TableCell>
                    <TableCell className="text-sm text-zinc-600">
                      {formatDate(record.check_in_time, "long")}
                    </TableCell>
                    <TableCell className="text-sm text-zinc-600">
                      {record.check_out_time
                        ? formatDate(record.check_out_time, "long")
                        : "—"}
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary">
                        {methodLabels[record.method] ?? "Manual"}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
