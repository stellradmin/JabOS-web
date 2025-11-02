import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth/session";
import { getTimerPresets } from "@/server/db/timers";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/ui/page-header";
import { EmptyState } from "@/components/ui/empty-state";
import { formatDuration } from "@/lib/utils";

export default async function TimerPage({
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
    redirect(`/${session.organization.slug}/timer`);
  }

  const presets = await getTimerPresets(session.organization.id);
  const presetCount = presets.length;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Tools"
        title="Round timer presets"
        description="Keep classes and sparring sessions running on the dot. Launch timers from the coach app or tablet view."
        meta={<Badge variant="neutral">Presets: {presetCount}</Badge>}
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {presets.length === 0 ? (
          <EmptyState
            className="md:col-span-2 xl:col-span-3"
            title="No timer presets yet"
            description="Create presets to standardize rounds, rest, and warnings."
          />
        ) : (
          presets.map((preset: any) => (
            <Card
              key={preset.id}
              className={preset.is_default ? "ring-2 ring-orange-400/80 shadow-lg" : undefined}
            >
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>{preset.name}</CardTitle>
                  {preset.is_default ? <Badge>Default</Badge> : null}
                </div>
                <CardDescription>{preset.description ?? "—"}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3 text-sm text-zinc-600">
                <div className="flex items-center justify-between">
                  <span className="text-zinc-500">Rounds</span>
                  <span className="font-medium text-zinc-900">
                    {preset.rounds}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-zinc-500">Round duration</span>
                  <span className="font-medium text-zinc-900">
                    {formatDuration(preset.round_duration_seconds)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-zinc-500">Rest duration</span>
                  <span className="font-medium text-zinc-900">
                    {formatDuration(preset.rest_duration_seconds)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-zinc-500">Warning bell</span>
                  <span className="font-medium text-zinc-900">
                    {preset.warning_seconds}s before round ends
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-zinc-500">Visibility</span>
                  <Badge variant={preset.is_public ? "success" : "secondary"}>
                    {preset.is_public ? "Shared with members" : "Staff only"}
                  </Badge>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
