import { SubmitButton } from "@/components/submit-button";
import { Field, Flash, FrozenBanner, PageIntro } from "@/components/ui";
import { inputClass } from "@/components/styles";
import { prisma } from "@/lib/db";
import { pathEnabled } from "@/lib/settings";
import type { PageQuery } from "@/lib/types";
import { firstQuery } from "@/lib/validators";
import { adminEnroll } from "@/server/catalog-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Enroll a learner" };

export default async function NewEnrollmentPage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  await requirePermission("path.write.all");
  const query = await searchParams;
  const [users, roles, pathOn] = await Promise.all([
    prisma.user.findMany({ where: { active: true }, orderBy: { name: "asc" }, select: { id: true, name: true, email: true } }),
    prisma.targetRole.findMany({ orderBy: { name: "asc" }, include: { _count: { select: { modules: true } } } }),
    pathEnabled(),
  ]);
  return (
    <div>
      <PageIntro kicker="Enrollments" title="Open a trail for someone." lede="Unpublished roles are allowed here. The learner's own enroll page only lists published roles. The first station opens." />
      <Flash error={firstQuery(query.error)} />
      <FrozenBanner on={pathOn} />
      <form action={adminEnroll} className="mt-4 grid max-w-xl gap-4">
        <Field label="Learner">
          <select className={inputClass} name="userId" defaultValue={users[0]?.id ?? ""}>
            {users.map((user) => (
              <option key={user.id} value={user.id}>{user.name} · {user.email}</option>
            ))}
          </select>
        </Field>
        <Field label="Target role">
          <select className={inputClass} name="targetRoleId" defaultValue={roles.find((role) => role._count.modules > 0)?.id ?? ""}>
            {roles.map((role) => (
              <option key={role.id} value={role.id}>{role.name}{role._count.modules === 0 ? " (no stations)" : ""}{role.published ? "" : " (unpublished)"}</option>
            ))}
          </select>
        </Field>
        <SubmitButton label="Enroll" />
      </form>
    </div>
  );
}
