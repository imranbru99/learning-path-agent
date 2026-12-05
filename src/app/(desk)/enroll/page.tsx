import Link from "next/link";
import { SubmitButton } from "@/components/submit-button";
import { Flash, FrozenBanner, PageIntro } from "@/components/ui";
import { panelClass } from "@/components/styles";
import { prisma } from "@/lib/db";
import type { PageQuery } from "@/lib/types";
import { firstQuery } from "@/lib/validators";
import { enrollAction } from "@/server/path-actions";
import { requireTrail } from "@/server/trail";

export const metadata = { title: "Enroll" };

export default async function EnrollPage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  const query = await searchParams;
  const { user, pathOn } = await requireTrail(undefined);
  const [roles, mine] = await Promise.all([
    prisma.targetRole.findMany({
      where: { published: true },
      orderBy: { name: "asc" },
      include: { _count: { select: { modules: true, roleSkills: true } } },
    }),
    prisma.enrollment.findMany({ where: { userId: user.id }, select: { id: true, targetRoleId: true } }),
  ]);
  const enrolled = new Map(mine.map((row) => [row.targetRoleId, row.id]));
  return (
    <div className="grid gap-6">
      <PageIntro kicker="Enroll" title="Pick a published target role." lede="The first station opens. Every later station starts locked. You can hold more than one role." />
      <Flash error={firstQuery(query.error)} notice={firstQuery(query.notice)} />
      <FrozenBanner on={pathOn} />
      <ul className="grid gap-4">
        {roles.map((role) => {
          const existing = enrolled.get(role.id);
          return (
            <li key={role.id} className={panelClass}>
              <h2 className="font-display text-2xl">{role.name}</h2>
              <p className="mt-2 text-sm leading-6">{role.summary}</p>
              <p className="mt-2 text-sm">{role._count.modules} stations · {role._count.roleSkills} skill links · {role.horizon}</p>
              {existing ? (
                <p className="mt-3 text-sm"><Link href={`/trail?enrollment=${existing}`}>Open this trail</Link></p>
              ) : role._count.modules === 0 ? (
                <p className="mt-3 text-sm text-muted">No stations yet, so enrollment is closed.</p>
              ) : (
                <form action={enrollAction} className="mt-3">
                  <input type="hidden" name="targetRoleId" value={role.id} />
                  <SubmitButton label="Enroll" />
                </form>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
