import { ModuleForm } from "@/components/catalog-forms";
import { Flash, PageIntro } from "@/components/ui";
import { prisma } from "@/lib/db";
import type { PageQuery } from "@/lib/types";
import { firstQuery } from "@/lib/validators";
import { requirePermission } from "@/server/session";

export const metadata = { title: "New station" };

export default async function NewModulePage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  await requirePermission("path.write.all");
  const query = await searchParams;
  const [roles, skills] = await Promise.all([
    prisma.targetRole.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
    prisma.skill.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);
  return (
    <div>
      <PageIntro kicker="Stations" title="Add a reading." lede="Existing enrollments receive this station as locked, unless the trail has no open or done station, in which case the earliest one opens." />
      <Flash error={firstQuery(query.error)} />
      <ModuleForm roles={roles} skills={skills} presetRole={firstQuery(query.role)} />
    </div>
  );
}
