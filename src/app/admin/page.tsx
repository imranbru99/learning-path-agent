import Link from "next/link";
import { BarList } from "@/components/charts";
import { PageIntro } from "@/components/ui";
import { panelClass } from "@/components/styles";
import { prisma } from "@/lib/db";
import { loadAllReadiness } from "@/lib/readiness";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Ledger" };

export default async function AdminHome() {
  await requirePermission("path.read.all");
  const [reports, progress, skillCount, roleCount] = await Promise.all([
    loadAllReadiness(),
    prisma.moduleProgress.findMany({ select: { status: true } }),
    prisma.skill.count(),
    prisma.targetRole.count(),
  ]);
  const bands = [
    { label: "0–24%", value: reports.filter((row) => row.percent < 25).length, display: "" },
    { label: "25–49%", value: reports.filter((row) => row.percent >= 25 && row.percent < 50).length, display: "" },
    { label: "50–74%", value: reports.filter((row) => row.percent >= 50 && row.percent < 75).length, display: "" },
    { label: "75–100%", value: reports.filter((row) => row.percent >= 75).length, display: "" },
  ].map((row) => ({ ...row, display: String(row.value) }));
  const statusCounts = { locked: 0, open: 0, done: 0 };
  for (const row of progress) {
    if (row.status === "locked" || row.status === "open" || row.status === "done") statusCounts[row.status] += 1;
  }
  const mean = reports.length === 0 ? 0 : Math.round(reports.reduce((sum, row) => sum + row.percent, 0) / reports.length);
  const tally = new Map<string, { covered: number; required: number }>();
  for (const report of reports) {
    for (const skill of report.covered) {
      const item = tally.get(skill.name) ?? { covered: 0, required: 0 };
      item.covered += 1;
      item.required += 1;
      tally.set(skill.name, item);
    }
    for (const skill of report.gaps) {
      const item = tally.get(skill.name) ?? { covered: 0, required: 0 };
      item.required += 1;
      tally.set(skill.name, item);
    }
  }
  const skillBars = [...tally.entries()].map(([label, item]) => ({
    label,
    value: item.covered,
    display: `${item.covered} of ${item.required} trails`,
  }));

  return (
    <div className="grid gap-8">
      <PageIntro
        kicker="Ledger"
        title="Counted from enrollments."
        lede="Each learner percent is covered required skills divided by required skills. The mean below averages those percents. It is not a second formula."
      />
      <div className="grid gap-4 sm:grid-cols-4">
        {[
          [String(reports.length), "Enrollments"],
          [`${mean}%`, "Mean of percents"],
          [String(skillCount), "Skills in the catalog"],
          [String(roleCount), "Target roles"],
        ].map(([value, label]) => (
          <div key={label} className={panelClass}>
            <p className="font-display text-4xl">{value}</p>
            <p className="text-sm text-muted">{label}</p>
          </div>
        ))}
      </div>
      <section className={panelClass}>
        <h2 className="font-display text-2xl">Readiness bands</h2>
        <div className="mt-4"><BarList rows={bands} label="Enrollments by readiness band" /></div>
      </section>
      <section className={panelClass}>
        <h2 className="font-display text-2xl">Station statuses</h2>
        <div className="mt-4">
          <BarList
            label="Module progress by status"
            rows={[
              { label: "Done", value: statusCounts.done, display: String(statusCounts.done) },
              { label: "Open", value: statusCounts.open, display: String(statusCounts.open) },
              { label: "Locked", value: statusCounts.locked, display: String(statusCounts.locked) },
            ]}
          />
        </div>
      </section>
      <section className={panelClass}>
        <h2 className="font-display text-2xl">Required skills covered</h2>
        <p className="mt-1 text-sm text-muted">A trail counts once for each required skill it has or still lacks.</p>
        <div className="mt-4"><BarList rows={skillBars} label="Skill coverage across enrollments" /></div>
      </section>
      <section>
        <h2 className="font-display text-2xl">By learner</h2>
        <ul className="mt-3 grid gap-2 text-sm">
          {reports.map((report) => (
            <li key={report.enrollmentId}>
              <Link href={`/admin/enrollments/${report.enrollmentId}`}>{report.learnerName}</Link>
              {" · "}{report.roleName} · {report.percent}% · {report.coveredCount}/{report.requiredCount}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
