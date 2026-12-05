import Link from "next/link";
import { notFound } from "next/navigation";
import { EnrollmentSwitch } from "@/components/enrollment-switch";
import { PageIntro } from "@/components/ui";
import { panelClass } from "@/components/styles";
import { prisma } from "@/lib/db";
import { withEnrollment } from "@/lib/format";
import type { PageQuery } from "@/lib/types";
import { firstQuery } from "@/lib/validators";
import { requireTrail } from "@/server/trail";

export const dynamic = "force-dynamic";

export default async function SkillPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<PageQuery>;
}) {
  const { id } = await params;
  const query = await searchParams;
  const { options, report } = await requireTrail(firstQuery(query.enrollment));
  const skill = await prisma.skill.findUnique({
    where: { id },
    include: { moduleSkills: { include: { module: { include: { targetRole: true } } } } },
  });
  if (!skill) notFound();
  const covered = report?.covered.some((item) => item.id === skill.id) ?? false;
  const gap = report?.gaps.find((item) => item.id === skill.id);
  const requiredHere = Boolean(covered || gap);
  return (
    <article className="grid gap-6">
      <PageIntro kicker={skill.domain} title={skill.name} lede={skill.summary} />
      <EnrollmentSwitch options={options} current={report?.enrollmentId ?? null} path={`/skills/${skill.id}`} />
      <section className={panelClass}>
        {!report ? <p>Enroll to see whether this skill is covered for you.</p> : null}
        {report && !requiredHere ? <p>This skill is not required for {report.roleName}, so it does not move that readiness percent.</p> : null}
        {report && covered ? <p>Covered on {report.roleName}. A done station links it.</p> : null}
        {gap ? <p>{gap.kind === "unmapped" ? "Required, and no station on this role teaches it." : `Required, and still ahead: ${gap.stations.join("; ")}.`}</p> : null}
      </section>
      <section>
        <h2 className="font-display text-2xl">Stations that teach it</h2>
        <ul className="mt-3 grid gap-2 text-sm">
          {skill.moduleSkills.map((link) => (
            <li key={link.moduleId}>
              <Link href={withEnrollment(`/modules/${link.moduleId}`, report?.enrollmentId)}>{link.module.targetRole.name}: {link.module.position}. {link.module.title}</Link>
            </li>
          ))}
        </ul>
      </section>
    </article>
  );
}
