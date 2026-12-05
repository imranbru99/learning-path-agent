import { notFound } from "next/navigation";
import { DeleteSkillForm, SkillForm } from "@/components/catalog-forms";
import { Flash, PageIntro } from "@/components/ui";
import { prisma } from "@/lib/db";
import type { PageQuery } from "@/lib/types";
import { firstQuery } from "@/lib/validators";
import { requirePermission } from "@/server/session";

export const dynamic = "force-dynamic";

export default async function SkillEditPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<PageQuery>;
}) {
  await requirePermission("path.write.all");
  const { id } = await params;
  const query = await searchParams;
  const skill = await prisma.skill.findUnique({ where: { id } });
  if (!skill) notFound();
  return (
    <div>
      <PageIntro kicker="Skill" title={skill.name} lede={skill.summary} />
      <Flash error={firstQuery(query.error)} notice={firstQuery(query.notice)} />
      <SkillForm skill={skill} />
      <DeleteSkillForm id={skill.id} />
    </div>
  );
}
