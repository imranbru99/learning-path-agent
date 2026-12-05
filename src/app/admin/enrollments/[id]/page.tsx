import Link from "next/link";
import { notFound } from "next/navigation";
import { SubmitButton } from "@/components/submit-button";
import { Field, Flash, FrozenBanner, Ledger, PageIntro, PercentMark, StatusPill } from "@/components/ui";
import { inputClass } from "@/components/styles";
import { PROGRESS_STATUSES } from "@/lib/constants";
import { formatWhenTime } from "@/lib/format";
import { prisma } from "@/lib/db";
import { loadEnrollmentReadiness, readinessSentence } from "@/lib/readiness";
import { pathEnabled } from "@/lib/settings";
import type { PageQuery } from "@/lib/types";
import { firstQuery } from "@/lib/validators";
import { saveEnrollment, setProgress } from "@/server/catalog-actions";
import { requirePermission } from "@/server/session";

export const dynamic = "force-dynamic";

export default async function EnrollmentPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<PageQuery>;
}) {
  await requirePermission("path.read.all");
  const { id } = await params;
  const query = await searchParams;
  const [report, pathOn, enrollment] = await Promise.all([
    loadEnrollmentReadiness(id),
    pathEnabled(),
    prisma.enrollment.findUnique({ where: { id }, select: { note: true } }),
  ]);
  if (!report || !enrollment) notFound();
  return (
    <div className="grid gap-8">
      <PageIntro kicker={report.learnerEmail} title={`${report.learnerName} · ${report.roleName}`} lede={readinessSentence(report)} />
      <Flash error={firstQuery(query.error)} notice={firstQuery(query.notice)} />
      <FrozenBanner on={pathOn} />
      <PercentMark covered={report.coveredCount} required={report.requiredCount} percent={report.percent} />
      <form action={saveEnrollment} className="grid max-w-xl gap-4">
        <input type="hidden" name="id" value={report.enrollmentId} />
        <Field label="Note" hint="Leave blank to clear it."><textarea className={inputClass} name="note" maxLength={400} rows={3} defaultValue={enrollment.note} /></Field>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="active" value="yes" defaultChecked={report.active} />
          Active on the learner desk
        </label>
        <SubmitButton label="Save enrollment" variant="ghost" />
      </form>
      <Ledger columns={["Order", "Station", "Status", "Done", "Set status"]}>
        {report.stations.map((station) => (
          <tr key={station.id}>
            <td>{station.position}</td>
            <td><Link href={`/admin/modules/${station.id}`}>{station.title}</Link></td>
            <td><StatusPill status={station.status} /></td>
            <td>{station.completedAt ? formatWhenTime(station.completedAt) : "—"}</td>
            <td>
              {station.progressId ? (
                <form action={setProgress} className="flex flex-wrap gap-2">
                  <input type="hidden" name="id" value={station.progressId} />
                  <input type="hidden" name="enrollmentId" value={report.enrollmentId} />
                  <select name="status" defaultValue={station.status} className="min-h-11 border border-line bg-paper px-2">
                    {PROGRESS_STATUSES.map((status) => (
                      <option key={status} value={status}>{status}</option>
                    ))}
                  </select>
                  <SubmitButton label="Save" variant="ghost" />
                </form>
              ) : (
                "No progress row"
              )}
            </td>
          </tr>
        ))}
      </Ledger>
      <section>
        <h2 className="font-display text-2xl">Gaps</h2>
        <p className="mt-2 text-sm">{report.gaps.map((gap) => gap.name).join(", ") || "None."}</p>
      </section>
    </div>
  );
}
