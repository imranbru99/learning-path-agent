import Link from "next/link";
import { EnrollmentSwitch } from "@/components/enrollment-switch";
import { Empty, Flash, FrozenBanner, PageIntro, PercentMark, StatusPill } from "@/components/ui";
import { panelClass } from "@/components/styles";
import { withEnrollment } from "@/lib/format";
import type { PageQuery } from "@/lib/types";
import { firstQuery } from "@/lib/validators";
import { requireTrail } from "@/server/trail";

export const metadata = { title: "Desk" };

export default async function DeskPage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  const query = await searchParams;
  const { options, report, pathOn } = await requireTrail(firstQuery(query.enrollment));
  const open = report?.stations.find((station) => station.status === "open");
  return (
    <div className="grid gap-6">
      <PageIntro kicker="Desk" title={report ? report.roleName : "No trail yet"} lede={report ? report.learnerName : "Enroll in a published target role to open the first station."} />
      <Flash error={firstQuery(query.error)} notice={firstQuery(query.notice)} />
      <FrozenBanner on={pathOn} />
      <EnrollmentSwitch options={options} current={report?.enrollmentId ?? null} path="/desk" />
      {report ? (
        <div className="grid gap-4 lg:grid-cols-[18rem_1fr]">
          <PercentMark covered={report.coveredCount} required={report.requiredCount} percent={report.percent} />
          <div className={panelClass}>
            <h2 className="font-display text-2xl">Next open station</h2>
            {open ? (
              <>
                <p className="mt-2">{open.position}. {open.title}</p>
                <p className="mt-1 text-sm text-muted">{open.summary}</p>
                <p className="mt-3"><Link href={withEnrollment(`/modules/${open.id}`, report.enrollmentId)}>Read the station</Link></p>
              </>
            ) : (
              <p className="mt-2 text-sm text-muted">No station is open. Either the trail is finished or every station is locked.</p>
            )}
            <p className="mt-4 text-sm"><Link href={withEnrollment("/gaps", report.enrollmentId)}>Gap list</Link> · <Link href={withEnrollment("/readiness", report.enrollmentId)}>Full fraction</Link></p>
          </div>
        </div>
      ) : (
        <Empty>Your desk has no enrollment. <Link href="/enroll">Choose a target role</Link>.</Empty>
      )}
      {report ? (
        <ul className="flex flex-wrap gap-2 text-sm">
          {report.stations.map((station) => (
            <li key={station.id} className="flex items-center gap-2 border border-line bg-elev px-2 py-1">
              <StatusPill status={station.status} />
              {station.position}. {station.title}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
