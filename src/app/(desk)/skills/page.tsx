import Link from "next/link";
import { EnrollmentSwitch } from "@/components/enrollment-switch";
import { Blaze, Empty, PageIntro } from "@/components/ui";
import { withEnrollment } from "@/lib/format";
import type { PageQuery } from "@/lib/types";
import { firstQuery } from "@/lib/validators";
import { requireTrail } from "@/server/trail";

export const metadata = { title: "Skills" };

export default async function SkillsPage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  const query = await searchParams;
  const { options, report } = await requireTrail(firstQuery(query.enrollment));
  return (
    <div className="grid gap-6">
      <PageIntro kicker="Skills" title="Covered and still missing." lede="A filled blaze means a done station on this enrollment links that required skill." />
      <EnrollmentSwitch options={options} current={report?.enrollmentId ?? null} path="/skills" />
      {!report ? <Empty><Link href="/enroll">Enroll</Link> to see skill coverage.</Empty> : null}
      {report ? (
        <ul className="grid gap-2">
          {report.covered.map((skill) => (
            <li key={skill.id}>
              <Link className="flex items-center gap-3 border border-line bg-elev px-3 py-2" href={withEnrollment(`/skills/${skill.id}`, report.enrollmentId)}>
                <Blaze />
                <span>{skill.name}</span>
                <span className="text-xs uppercase tracking-wide text-muted">Covered</span>
              </Link>
            </li>
          ))}
          {report.gaps.map((skill) => (
            <li key={skill.id}>
              <Link className="flex items-center gap-3 border border-line bg-elev px-3 py-2" href={withEnrollment(`/skills/${skill.id}`, report.enrollmentId)}>
                <Blaze filled={false} />
                <span>{skill.name}</span>
                <span className="text-xs uppercase tracking-wide text-muted">{skill.kind === "unmapped" ? "Unmapped" : "Ahead"}</span>
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
