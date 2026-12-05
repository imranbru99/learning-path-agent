import Link from "next/link";
import { EnrollmentSwitch } from "@/components/enrollment-switch";
import { Empty, Ledger, PageIntro, StatusPill } from "@/components/ui";
import { withEnrollment } from "@/lib/format";
import type { PageQuery } from "@/lib/types";
import { firstQuery } from "@/lib/validators";
import { requireTrail } from "@/server/trail";

export const metadata = { title: "Stations" };

export default async function ModulesPage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  const query = await searchParams;
  const { options, report } = await requireTrail(firstQuery(query.enrollment));
  return (
    <div className="grid gap-6">
      <PageIntro kicker="Stations" title="Readings on this role." lede="Each row is text and a written practice. Waymark does not host video." />
      <EnrollmentSwitch options={options} current={report?.enrollmentId ?? null} path="/modules" />
      {!report ? <Empty>No stations until you <Link href="/enroll">enroll</Link>.</Empty> : null}
      {report ? (
        <Ledger columns={["Order", "Station", "Status", "Required skills", "Hours"]}>
          {report.stations.map((station) => (
            <tr key={station.id}>
              <td>{station.position}</td>
              <td><Link href={withEnrollment(`/modules/${station.id}`, report.enrollmentId)}>{station.title}</Link></td>
              <td><StatusPill status={station.status} /></td>
              <td>{station.coversRequired.join(", ") || "—"}</td>
              <td>{station.hours}</td>
            </tr>
          ))}
        </Ledger>
      ) : null}
    </div>
  );
}
