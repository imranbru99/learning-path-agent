import Link from "next/link";
import { EnrollmentSwitch } from "@/components/enrollment-switch";
import { Empty, FrozenBanner, PageIntro, StatusPill } from "@/components/ui";
import { panelClass } from "@/components/styles";
import { withEnrollment } from "@/lib/format";
import type { PageQuery } from "@/lib/types";
import { firstQuery } from "@/lib/validators";
import { requireTrail } from "@/server/trail";

export const metadata = { title: "Trail" };

export default async function TrailPage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  const query = await searchParams;
  const { options, report, pathOn } = await requireTrail(firstQuery(query.enrollment));
  return (
    <div className="grid gap-6">
      <PageIntro kicker="Trail" title="Stations in order." lede="Locked stations wait. An open station can be marked done. Done stations cover their linked required skills." />
      <FrozenBanner on={pathOn} />
      <EnrollmentSwitch options={options} current={report?.enrollmentId ?? null} path="/trail" />
      {!report ? <Empty>Enroll before the trail can draw. <Link href="/enroll">Enroll</Link></Empty> : null}
      {report ? (
        <ol className="trail">
          {report.stations.map((station) => (
            <li key={station.id} className={panelClass}>
              <div className="flex flex-wrap items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center bg-charcoal font-display text-on-charcoal">{station.position}</span>
                <StatusPill status={station.status} />
                <span className="text-xs uppercase tracking-wide text-muted">{station.hours} h reading</span>
              </div>
              <h2 className="mt-3 font-display text-2xl"><Link href={withEnrollment(`/modules/${station.id}`, report.enrollmentId)}>{station.title}</Link></h2>
              <p className="mt-2 text-sm leading-6">{station.summary}</p>
              <p className="mt-2 text-sm">Required skills covered when done: {station.coversRequired.join(", ") || "none"}.</p>
            </li>
          ))}
        </ol>
      ) : null}
    </div>
  );
}
