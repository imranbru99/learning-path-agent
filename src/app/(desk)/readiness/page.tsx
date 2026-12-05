import Link from "next/link";
import { EnrollmentSwitch } from "@/components/enrollment-switch";
import { PrintButton } from "@/components/print-button";
import { SubmitButton } from "@/components/submit-button";
import { Empty, Flash, FrozenBanner, PageIntro, PercentMark } from "@/components/ui";
import { readinessSentence } from "@/lib/readiness";
import type { PageQuery } from "@/lib/types";
import { firstQuery } from "@/lib/validators";
import { enqueueOwnReadiness } from "@/server/path-actions";
import { canAdvance, requireTrail } from "@/server/trail";

export const metadata = { title: "Readiness" };

export default async function ReadinessPage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  const query = await searchParams;
  const { user, options, report, pathOn } = await requireTrail(firstQuery(query.enrollment));
  return (
    <div className="grid gap-6 print-sheet">
      <PageIntro
        kicker="Readiness"
        title="The fraction, written out."
        lede="The screen computes this from done stations. A READINESS job records the same sentence in a notice when the queue runs. The job does not invent a second percent."
      />
      <Flash error={firstQuery(query.error)} notice={firstQuery(query.notice)} />
      <FrozenBanner on={pathOn} />
      <div className="no-print">
        <EnrollmentSwitch options={options} current={report?.enrollmentId ?? null} path="/readiness" />
      </div>
      {!report ? <Empty><Link href="/enroll">Enroll</Link> before readiness can be counted.</Empty> : null}
      {report ? (
        <>
          <PercentMark covered={report.coveredCount} required={report.requiredCount} percent={report.percent} />
          <p className="max-w-3xl leading-7">{readinessSentence(report)}</p>
          <div className="grid gap-6 md:grid-cols-2">
            <section>
              <h2 className="font-display text-2xl">Covered</h2>
              <ul className="mt-2 grid gap-1 text-sm">
                {report.covered.length === 0 ? <li>None yet.</li> : report.covered.map((skill) => <li key={skill.id}>{skill.name}</li>)}
              </ul>
            </section>
            <section>
              <h2 className="font-display text-2xl">Gaps</h2>
              <ul className="mt-2 grid gap-1 text-sm">
                {report.gaps.length === 0 ? <li>None.</li> : report.gaps.map((skill) => <li key={skill.id}>{skill.name}</li>)}
              </ul>
            </section>
          </div>
          <div className="no-print flex flex-wrap gap-3">
            <PrintButton />
            {canAdvance(user) ? (
              <form action={enqueueOwnReadiness}>
                <input type="hidden" name="enrollmentId" value={report.enrollmentId} />
                <SubmitButton label="Queue READINESS" variant="ghost" />
              </form>
            ) : null}
          </div>
        </>
      ) : null}
    </div>
  );
}
