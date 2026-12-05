import Link from "next/link";
import { Flash, Ledger, PageIntro } from "@/components/ui";
import { btnPrimary } from "@/components/styles";
import { prisma } from "@/lib/db";
import type { PageQuery } from "@/lib/types";
import { firstQuery } from "@/lib/validators";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Skills" };

export default async function SkillsPage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  await requirePermission("path.read.all");
  const query = await searchParams;
  const skills = await prisma.skill.findMany({ orderBy: { name: "asc" }, include: { _count: { select: { roleSkills: true, moduleSkills: true } } } });
  return (
    <div>
      <PageIntro kicker="Skills" title="The catalog behind every gap list." />
      <Flash notice={firstQuery(query.notice)} error={firstQuery(query.error)} />
      <p className="mb-4"><Link className={btnPrimary} href="/admin/skills/new">New skill</Link></p>
      <Ledger columns={["Name", "Domain", "Roles", "Stations"]}>
        {skills.map((skill) => (
          <tr key={skill.id}>
            <td><Link href={`/admin/skills/${skill.id}`}>{skill.name}</Link></td>
            <td>{skill.domain}</td>
            <td>{skill._count.roleSkills}</td>
            <td>{skill._count.moduleSkills}</td>
          </tr>
        ))}
      </Ledger>
    </div>
  );
}
