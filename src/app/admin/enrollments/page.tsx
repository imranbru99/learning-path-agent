import Link from "next/link";
import { Flash, Ledger, PageIntro } from "@/components/ui";
import { btnGhost, btnPrimary } from "@/components/styles";
import { can } from "@/lib/permissions";
import { loadAllReadiness } from "@/lib/readiness";
import type { PageQuery } from "@/lib/types";
import { firstQuery } from "@/lib/validators";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Enrollments" };

export default async function EnrollmentsPage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  const actor = await requirePermission("path.read.all");
  const query = await searchParams;
  const reports = await loadAllReadiness();
  return (
    <div>
      <PageIntro kicker="Enrollments" title="Every trail and its real percent." />
      <Flash notice={firstQuery(query.notice)} error={firstQuery(query.error)} />
      <div className="mb-4 flex flex-wrap gap-3">
        <Link className={btnPrimary} href="/admin/enrollments/new">Enroll a learner</Link>
        {can(actor, "export.path") ? <a className={btnGhost} href="/api/path/export">Download CSV</a> : null}
      </div>
      <Ledger columns={["Learner", "Role", "Active", "Covered", "Required", "Percent", "Gaps"]}>
        {reports.map((report) => (
          <tr key={report.enrollmentId}>
            <td><Link href={`/admin/enrollments/${report.enrollmentId}`}>{report.learnerName}</Link></td>
            <td>{report.roleName}</td>
            <td>{report.active ? "Yes" : "Paused"}</td>
            <td>{report.coveredCount}</td>
            <td>{report.requiredCount}</td>
            <td>{report.percent}%</td>
            <td>{report.gaps.map((gap) => gap.name).join(", ") || "none"}</td>
          </tr>
        ))}
      </Ledger>
      {reports.length === 0 ? <p className="mt-4 text-sm text-muted">No enrollments yet.</p> : null}
    </div>
  );
}
