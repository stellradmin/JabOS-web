import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth/session";
import { getAnnouncements } from "@/server/db/announcements";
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
import { formatDate } from "@/lib/utils";

const priorityVariants: Record<string, "neutral" | "secondary" | "warning" | "destructive"> = {
  low: "neutral",
  normal: "secondary",
  high: "warning",
  urgent: "destructive",
};

export default async function AnnouncementsPage({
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
    redirect(`/${session.organization.slug}/announcements`);
  }

  const announcements = await getAnnouncements(session.organization.id);
  const totalAnnouncements = announcements.length;
  const pinnedCount = announcements.filter((post: any) => post.is_pinned).length;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Communications"
        title="Announcements"
        description="Publish updates, event recaps, and promotions. Pinned posts stay on top."
        meta={
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="neutral">Total: {totalAnnouncements}</Badge>
            <Badge variant="neutral">Pinned: {pinnedCount}</Badge>
          </div>
        }
      />

      <div className="grid gap-4">
        {announcements.length === 0 ? (
          <EmptyState
            title="No announcements yet"
            description="Keep your community in the loop with consistent updates."
          />
        ) : (
          announcements.map((post: any) => (
            <Card
              key={post.id}
              className={post.is_pinned ? "ring-2 ring-orange-400/80 shadow-lg" : undefined}
            >
              <CardHeader>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <CardTitle>{post.title}</CardTitle>
                    <CardDescription>
                      Posted {formatDate(post.published_at ?? new Date().toISOString(), "long")}
                      {post.expires_at ? ` • Expires ${formatDate(post.expires_at, "long")}` : ""}
                    </CardDescription>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={priorityVariants[post.priority] ?? "default"} className="capitalize">
                      {post.priority}
                    </Badge>
                    <Badge variant="secondary" className="capitalize">
                      {post.target_audience}
                    </Badge>
                    {post.is_draft ? (
                      <Badge variant="warning">Draft</Badge>
                    ) : null}
                    {post.is_pinned ? (
                      <Badge className="bg-orange-500 text-white">Pinned</Badge>
                    ) : null}
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="whitespace-pre-wrap text-sm text-zinc-700">
                  {post.content}
                </div>
                <p className="text-xs text-zinc-500">
                  Posted by {post.author?.full_name ?? "Unknown coach"}
                </p>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
