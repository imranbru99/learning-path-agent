import Link from "next/link";
import { notFound } from "next/navigation";
import { SubmitButton } from "@/components/submit-button";
import { Empty, Field, Flash, FrozenBanner, PageIntro, Paragraphs, StatusPill } from "@/components/ui";
import { inputClass, panelClass } from "@/components/styles";
import { formatWhenTime, withEnrollment } from "@/lib/format";
import { prisma } from "@/lib/db";
import type { PageQuery } from "@/lib/types";
import { firstQuery } from "@/lib/validators";
import { completeModule } from "@/server/path-actions";
import { canAdvance, requireTrail } from "@/server/trail";

export const dynamic = "force-dynamic";

export default async function ModulePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<PageQuery>;
}) {
  const { id } = await params;
  const query = await searchParams;
  const trail = await requireTrail(firstQuery(query.enrollment));
  const mod = await prisma.module.findUnique({
    where: { id },
    include: { targetRole: true, moduleSkills: { include: { skill: true } } },
  });
  if (!mod) notFound();
  const progress = await prisma.moduleProgress.findFirst({
    where: { moduleId: id, enrollment: { userId: trail.user.id } },
    include: { enrollment: true },
  });
  const report = progress ? (await requireTrail(progress.enrollmentId)).report : trail.report;
  const station = report?.stations.find((item) => item.id === id) ?? null;
  const previous = report?.stations.filter((item) => item.position < mod.position).sort((a, b) => b.position - a.position)[0];

  return (
    <article className="grid gap-6">
      <PageIntro kicker={`${mod.targetRole.name} · station ${mod.position}`} title={mod.title} lede={mod.summary} />
      <Flash error={firstQuery(query.error)} notice={firstQuery(query.notice)} />
      <FrozenBanner on={trail.pathOn} />
      <p className="text-sm text-muted">Reading only. Waymark does not host or play video. Estimated reading time: {mod.hours} hour{mod.hours === 1 ? "" : "s"}, which is not part of the percent.</p>
      {station ? <StatusPill status={station.status} /> : <p className="text-sm">You are not enrolled in {mod.targetRole.name}.</p>}
      <Paragraphs text={mod.body} />
      <section className={panelClass}>
        <h2 className="font-display text-2xl">Written practice</h2>
        <p className="mt-2 leading-7">{mod.practice}</p>
        <p className="mt-3 text-sm">Skills linked to this station: {mod.moduleSkills.map((link) => link.skill.name).join(", ") || "none"}.</p>
        <p className="mt-1 text-sm">Required skills that move the percent: {station?.coversRequired.join(", ") || "none on your current enrollment"}.</p>
      </section>
      {station?.status === "done" && station.note ? (
        <section className={panelClass}>
          <h2 className="font-display text-2xl">Your note</h2>
          <p className="mt-2 leading-7">{station.note}</p>
          {station.completedAt ? <p className="mt-2 text-sm text-muted">Marked done {formatWhenTime(station.completedAt)} UTC.</p> : null}
        </section>
      ) : null}
      {station?.status === "locked" ? (
        <p className={panelClass}>
          This station is locked.
          {previous && previous.status !== "done"
            ? ` Finish ${previous.position}. ${previous.title} first.`
            : " An admin can open it from the enrollment ledger if the sequence is stuck."}
        </p>
      ) : null}
      {station?.status === "open" && station.progressId && canAdvance(trail.user) ? (
        <form action={completeModule} className="grid max-w-xl gap-4">
          <input type="hidden" name="progressId" value={station.progressId} />
          <Field label="Practice note" hint="Optional. 500 characters or fewer. Saved when you mark the station done.">
            <textarea className={inputClass} name="note" maxLength={500} rows={4} defaultValue={station.note} />
          </Field>
          <SubmitButton label="Mark station done" />
        </form>
      ) : null}
      {!progress && mod.targetRole.published ? (
        <Empty>Enroll in {mod.targetRole.name} to track this station. <Link href="/enroll">Enroll</Link></Empty>
      ) : null}
      {report ? <p className="text-sm"><Link href={withEnrollment("/trail", report.enrollmentId)}>Back to the trail</Link></p> : null}
    </article>
  );
}
