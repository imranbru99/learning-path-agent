import { PageIntro, Ledger } from "@/components/ui";
import { formatWhenTime } from "@/lib/format";
import { prisma } from "@/lib/db";
import type { PageQuery } from "@/lib/types";
import { firstQuery } from "@/lib/validators";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Audit" };

export default async function AuditPage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  await requirePermission("audit.read");
  const query = await searchParams;
  const entity = firstQuery(query.entity) || "";
  const rows = await prisma.auditLog.findMany({
    where: entity ? { entity } : undefined,
    orderBy: { createdAt: "desc" },
    take: 200,
    include: { actor: true },
  });
  const entities = ["User", "Role", "Enrollment", "Module", "Skill", "TargetRole", "Job", "Setting", "BlogPost", "ContactMessage", "ModuleProgress"];
  return (
    <div>
      <PageIntro kicker="Audit" title="What changed, and who did it." />
      <form method="get" className="mb-4 flex flex-wrap gap-2">
        <select name="entity" defaultValue={entity} className="min-h-11 border border-line bg-paper px-3">
          <option value="">All entities</option>
          {entities.map((name) => (
            <option key={name} value={name}>{name}</option>
          ))}
        </select>
        <button className="min-h-11 border border-line bg-elev px-4 text-sm font-semibold" type="submit">Filter</button>
      </form>
      <Ledger columns={["When", "Actor", "Action", "Entity", "Detail"]}>
        {rows.map((row) => (
          <tr key={row.id}>
            <td>{formatWhenTime(row.createdAt)}</td>
            <td>{row.actor?.email ?? "—"}</td>
            <td>{row.action}</td>
            <td>{row.entity}</td>
            <td className="max-w-md">{row.detail}</td>
          </tr>
        ))}
      </Ledger>
    </div>
  );
}
