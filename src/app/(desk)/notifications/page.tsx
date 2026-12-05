import { SubmitButton } from "@/components/submit-button";
import { Flash, PageIntro } from "@/components/ui";
import { formatWhenTime } from "@/lib/format";
import { prisma } from "@/lib/db";
import type { PageQuery } from "@/lib/types";
import { firstQuery } from "@/lib/validators";
import { markOwnNotificationRead, markOwnNotificationsRead } from "@/server/account-actions";
import { requireUser } from "@/server/session";

export const metadata = { title: "Notices" };

export default async function NotificationsPage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  const query = await searchParams;
  const user = await requireUser();
  const rows = await prisma.notification.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, take: 50 });
  return (
    <div>
      <PageIntro kicker="Notices" title="Readiness and station notes." lede="These stay in the app. Waymark does not email them." />
      <Flash notice={firstQuery(query.notice)} />
      {rows.some((row) => !row.read) ? (
        <form action={markOwnNotificationsRead} className="mb-4">
          <SubmitButton label="Mark all read" variant="ghost" />
        </form>
      ) : null}
      <ul className="grid gap-3">
        {rows.map((row) => (
          <li key={row.id} className="border border-line bg-elev px-4 py-3">
            <p className="text-xs text-muted">{formatWhenTime(row.createdAt)} UTC {row.read ? "· read" : "· unread"}</p>
            <h2 className="font-display text-xl">{row.title}</h2>
            <p className="mt-1 text-sm leading-6">{row.body}</p>
            {!row.read ? (
              <form action={markOwnNotificationRead} className="mt-2">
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
