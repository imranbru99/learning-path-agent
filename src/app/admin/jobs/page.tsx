import { SubmitButton } from "@/components/submit-button";
import { Field, Flash, FrozenBanner, Ledger, PageIntro, StatusPill } from "@/components/ui";
import { inputClass } from "@/components/styles";
import { formatWhenTime } from "@/lib/format";
import { prisma } from "@/lib/db";
import { pathEnabled } from "@/lib/settings";
import type { PageQuery } from "@/lib/types";
import { firstQuery } from "@/lib/validators";
import { enqueueAdminReadiness, runDueJobs } from "@/server/admin-actions";
import { can } from "@/lib/permissions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Jobs" };

export default async function JobsPage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  const actor = await requirePermission("jobs.read");
  const query = await searchParams;
  const [jobs, enrollments, pathOn] = await Promise.all([
    prisma.job.findMany({ orderBy: { createdAt: "desc" }, take: 40, include: { enrollment: { include: { user: true, targetRole: true } } } }),
    prisma.enrollment.findMany({ include: { user: true, targetRole: true }, orderBy: { startedAt: "desc" } }),
    pathEnabled(),
  ]);
  return (
    <div className="grid gap-6">
      <PageIntro
        kicker="Jobs"
        title="READINESS queue."
        lede="A job recomputes covered required skills divided by required skills, stores that sentence, and writes a notice when the learner allows notices. It does not change station status."
      />
      <Flash error={firstQuery(query.error)} notice={firstQuery(query.notice)} processed={firstQuery(query.processed)} completed={firstQuery(query.completed)} failed={firstQuery(query.failed)} />
      <FrozenBanner on={pathOn} />
      {can(actor, "jobs.process") ? (
        <div className="flex flex-wrap gap-6">
          <form action={runDueJobs}><SubmitButton label="Run due jobs" /></form>
          <form action={enqueueAdminReadiness} className="flex flex-wrap items-end gap-2">
            <Field label="Enqueue for">
              <select className={inputClass} name="enrollmentId" defaultValue={enrollments[0]?.id ?? ""}>
                {enrollments.map((row) => (
                  <option key={row.id} value={row.id}>{row.user.name} · {row.targetRole.name}</option>
                ))}
              </select>
            </Field>
            <SubmitButton label="Queue READINESS" variant="ghost" />
          </form>
        </div>
      ) : null}
      <Ledger columns={["When", "Type", "Status", "Trail", "Result"]}>
        {jobs.map((job) => (
          <tr key={job.id}>
            <td>{formatWhenTime(job.createdAt)}</td>
            <td>{job.type}</td>
            <td><StatusPill status={job.status} /></td>
            <td>{job.enrollment ? `${job.enrollment.user.name} · ${job.enrollment.targetRole.name}` : "—"}</td>
            <td className="max-w-md">{job.lastError || job.result || "—"}</td>
          </tr>
        ))}
      </Ledger>
    </div>
  );
}
