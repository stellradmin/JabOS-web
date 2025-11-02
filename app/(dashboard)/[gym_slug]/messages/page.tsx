import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth/session";
import { getRecentMessages } from "@/server/db/messages";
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

export default async function MessagesPage({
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
    redirect(`/${session.organization.slug}/messages`);
  }

  const messages = await getRecentMessages(session.organization.id);
  const messageCount = messages.length;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Communication"
        title="Messages"
        description="Keep coaches and members aligned. Messages sync to the member portal in real-time."
        meta={<Badge variant="neutral">Recent messages: {messageCount}</Badge>}
      />

      <Card>
        <CardHeader>
          <CardTitle>Latest conversations</CardTitle>
          <CardDescription>Last 25 messages sorted by most recent.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {messages.length === 0 ? (
            <EmptyState
              title="No conversations yet"
              description="Encourage coaches to reach out through the dashboard."
            />
          ) : (
            messages.map((message: any) => (
              <div
                key={message.id}
                className="rounded-xl border border-[hsl(var(--border))]/70 bg-white/80 p-4 text-sm text-zinc-600 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-zinc-900">
                      {message.sender?.full_name}
                    </span>
                    <Badge variant="secondary" className="capitalize">
                      {message.sender?.role}
                    </Badge>
                    <span className="text-xs text-zinc-400">→</span>
                    <span className="font-medium text-zinc-900">
                      {message.recipient?.full_name}
                    </span>
                    <Badge variant="secondary" className="capitalize">
                      {message.recipient?.role}
                    </Badge>
                  </div>
                  <span className="text-xs text-zinc-500">
                    {formatDate(message.created_at, "long")}
                  </span>
                </div>
                <p className="mt-3 whitespace-pre-wrap text-sm text-zinc-700">
                  {message.content}
                </p>
                <div className="mt-3 flex items-center gap-2 text-xs text-zinc-500">
                  {message.read_at ? (
                    <Badge variant="success">Read</Badge>
                  ) : (
                    <Badge variant="warning">Unread</Badge>
                  )}
                  {message.read_at ? (
                    <span>Read at {formatDate(message.read_at, "long")}</span>
                  ) : (
                    <span>Recipient has not opened this message yet.</span>
                  )}
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
