import { PageIntro } from "@/components/ui";
import { formatWhenTime } from "@/lib/format";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Messages" };

export default async function MessagesPage() {
  await requirePermission("messages.read");
  const rows = await prisma.contactMessage.findMany({ orderBy: { createdAt: "desc" }, take: 80 });
  return (
    <div>
      <PageIntro kicker="Messages" title="Contact form, stored here." lede="Waymark does not reply by email." />
      <ul className="grid gap-4">
        {rows.map((row) => (
          <li key={row.id} className="border border-line bg-elev p-4">
            <p className="text-xs text-muted">{formatWhenTime(row.createdAt)} UTC · {row.email}</p>
            <h2 className="font-display text-2xl">{row.subject}</h2>
            <p className="text-sm font-semibold">{row.name}</p>
            <p className="mt-2 whitespace-pre-wrap text-sm leading-6">{row.message}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
