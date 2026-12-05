import Link from "next/link";
import { EnrollmentSwitch } from "@/components/enrollment-switch";
import { Empty, PageIntro, PercentMark } from "@/components/ui";
import { panelClass } from "@/components/styles";
import { withEnrollment } from "@/lib/format";
import type { PageQuery } from "@/lib/types";
import { firstQuery } from "@/lib/validators";
import { requireTrail } from "@/server/trail";

export const metadata = { title: "Gaps" };

export default async function GapsPage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  const query = await searchParams;
  const { options, report } = await requireTrail(firstQuery(query.enrollment));
  return (
    <div className="grid gap-6">
      <PageIntro kicker="Gaps" title="Required skills still missing." lede="A name appears here when no done station on this enrollment links that required skill." />
      <EnrollmentSwitch options={options} current={report?.enrollmentId ?? null} path="/gaps" />
      {!report ? <Empty><Link href="/enroll">Enroll</Link> to see a gap list.</Empty> : null}
      {report ? (
        <>
          <PercentMark covered={report.coveredCount} required={report.requiredCount} percent={report.percent} />
          {report.gaps.length === 0 ? <p className={panelClass}>No gaps. Every required skill is covered by a done station.</p> : null}
          <ul className="grid gap-3">
            {report.gaps.map((gap) => (
              <li key={gap.id} className={panelClass}>
                <h2 className="font-display text-2xl"><Link href={withEnrollment(`/skills/${gap.id}`, report.enrollmentId)}>{gap.name}</Link></h2>
                <p className="mt-2 text-sm">{gap.kind === "unmapped" ? "No station on this role teaches this skill yet." : `Still ahead on ${gap.stations.join("; ")}.`}</p>
              </li>
            ))}
          </ul>
        </>
      ) : null}
    </div>
  );
}
