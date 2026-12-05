import { SubmitButton } from "@/components/submit-button";
import { Flash, PageIntro } from "@/components/ui";
import { formatWhenTime } from "@/lib/format";
import { prisma } from "@/lib/db";
import type { PageQuery } from "@/lib/types";
import { firstQuery } from "@/lib/validators";
import { markNotificationRead } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Notices" };

export default async function AdminNotificationsPage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  await requirePermission("notifications.read");
  const query = await searchParams;
  const rows = await prisma.notification.findMany({
    orderBy: { createdAt: "desc" },
    take: 80,
    include: { user: true },
  });
  return (
    <div>
      <PageIntro kicker="Notices" title="Messages stored for learners." lede="No email is sent." />
      <Flash notice={firstQuery(query.notice)} />
      <ul className="grid gap-3">
        {rows.map((row) => (
          <li key={row.id} className="border border-line bg-elev px-4 py-3">
            <p className="text-xs text-muted">{formatWhenTime(row.createdAt)} UTC · {row.user.email} · {row.read ? "read" : "unread"}</p>
            <h2 className="font-display text-xl">{row.title}</h2>
            <p className="mt-1 text-sm leading-6">{row.body}</p>
            {!row.read ? (
              <form action={markNotificationRead} className="mt-2">
                <input type="hidden" name="id" value={row.id} />
                <SubmitButton label="Mark read" variant="ghost" />
              </form>
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  );
}
