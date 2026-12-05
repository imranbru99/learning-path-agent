import Link from "next/link";
import { Flash, Ledger, PageIntro } from "@/components/ui";
import { btnPrimary } from "@/components/styles";
import { prisma } from "@/lib/db";
import type { PageQuery } from "@/lib/types";
import { firstQuery } from "@/lib/validators";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Stations" };

export default async function AdminModulesPage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  await requirePermission("path.read.all");
  const query = await searchParams;
  const roleFilter = firstQuery(query.role);
  const modules = await prisma.module.findMany({
    where: roleFilter ? { targetRoleId: roleFilter } : undefined,
    orderBy: [{ targetRole: { name: "asc" } }, { position: "asc" }],
    include: { targetRole: true, moduleSkills: { include: { skill: true } } },
  });
  const roles = await prisma.targetRole.findMany({ orderBy: { name: "asc" } });
  return (
    <div>
      <PageIntro kicker="Stations" title="Ordered readings." lede="Editing the text does not change readiness. Linking or unlinking a skill does, the next time the fraction is counted." />
      <Flash notice={firstQuery(query.notice)} error={firstQuery(query.error)} />
      <p className="mb-4"><Link className={btnPrimary} href="/admin/modules/new">New station</Link></p>
      <form method="get" className="mb-4 flex flex-wrap gap-2">
        <select name="role" defaultValue={roleFilter ?? ""} className="min-h-11 border border-line bg-paper px-3">
          <option value="">All target roles</option>
          {roles.map((role) => (
            <option key={role.id} value={role.id}>{role.name}</option>
          ))}
        </select>
        <button className="min-h-11 border border-line bg-elev px-4 text-sm font-semibold" type="submit">Filter</button>
      </form>
      <Ledger columns={["Role", "Order", "Title", "Skills"]}>
        {modules.map((mod) => (
          <tr key={mod.id}>
            <td>{mod.targetRole.name}</td>
            <td>{mod.position}</td>
            <td><Link href={`/admin/modules/${mod.id}`}>{mod.title}</Link></td>
            <td>{mod.moduleSkills.map((link) => link.skill.name).join(", ")}</td>
          </tr>
        ))}
      </Ledger>
    </div>
  );
}
