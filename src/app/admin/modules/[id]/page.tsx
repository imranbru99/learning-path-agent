import { notFound } from "next/navigation";
import { DeleteModuleForm, ModuleForm } from "@/components/catalog-forms";
import { Flash, PageIntro } from "@/components/ui";
import { prisma } from "@/lib/db";
import type { PageQuery } from "@/lib/types";
import { firstQuery } from "@/lib/validators";
import { requirePermission } from "@/server/session";

export const dynamic = "force-dynamic";

export default async function ModuleEditPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<PageQuery>;
}) {
  await requirePermission("path.write.all");
  const { id } = await params;
  const query = await searchParams;
  const [mod, roles, skills] = await Promise.all([
    prisma.module.findUnique({ where: { id }, include: { moduleSkills: true, targetRole: true } }),
    prisma.targetRole.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
    prisma.skill.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);
  if (!mod) notFound();
  return (
    <div>
      <PageIntro kicker={mod.targetRole.name} title={mod.title} />
      <Flash error={firstQuery(query.error)} notice={firstQuery(query.notice)} />
      <ModuleForm
        roles={roles}
        skills={skills}
        module={{ ...mod, skillIds: mod.moduleSkills.map((link) => link.skillId) }}
      />
      <DeleteModuleForm id={mod.id} />
    </div>
  );
}
