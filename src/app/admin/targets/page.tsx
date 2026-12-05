import Link from "next/link";
import { Flash, Ledger, PageIntro } from "@/components/ui";
import { btnPrimary } from "@/components/styles";
import { prisma } from "@/lib/db";
import type { PageQuery } from "@/lib/types";
import { firstQuery } from "@/lib/validators";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Target roles" };

export default async function TargetsPage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  await requirePermission("path.read.all");
  const query = await searchParams;
  const roles = await prisma.targetRole.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { modules: true, roleSkills: true, enrollments: true } } },
  });
  return (
    <div>
      <PageIntro kicker="Target roles" title="Destinations learners enroll in." />
      <Flash notice={firstQuery(query.notice)} error={firstQuery(query.error)} />
      <p className="mb-4"><Link className={btnPrimary} href="/admin/targets/new">New target role</Link></p>
      <Ledger columns={["Name", "Published", "Skills", "Stations", "Enrollments"]}>
        {roles.map((role) => (
          <tr key={role.id}>
            <td><Link href={`/admin/targets/${role.id}`}>{role.name}</Link></td>
            <td>{role.published ? "Yes" : "No"}</td>
            <td>{role._count.roleSkills}</td>
            <td>{role._count.modules}</td>
            <td>{role._count.enrollments}</td>
          </tr>
        ))}
      </Ledger>
    </div>
  );
}
