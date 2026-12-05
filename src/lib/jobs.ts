import { writeAudit } from "@/lib/audit";
import { JOB_TYPE } from "@/lib/constants";
import { prisma } from "@/lib/db";
import { loadEnrollmentReadiness, readinessSentence } from "@/lib/readiness";
import { pathEnabled } from "@/lib/settings";

export class PathError extends Error {
  code: string;

  constructor(code: string, message: string) {
    super(message);
    this.code = code;
  }
}

export async function recordReadiness(enrollmentId: string, actorId: string | null) {
  if (!(await pathEnabled())) {
    throw new PathError("path-off", "Path is turned off. pathEnabled is false.");
  }
  const report = await loadEnrollmentReadiness(enrollmentId);
  if (!report) throw new PathError("missing", "Enrollment was not found.");
  const summary = readinessSentence(report);
  if (report.notify) {
    await prisma.notification.create({
      data: {
        userId: report.userId,
        enrollmentId: report.enrollmentId,
        title: `Readiness ${report.percent}%`,
        body: summary,
      },
    });
  }
  await writeAudit(actorId, "path.readiness", "Enrollment", report.enrollmentId, summary);
  return { summary, enrollmentId: report.enrollmentId };
}

export async function enqueueReadiness(input: { enrollmentId: string; createdById: string }) {
  if (!(await pathEnabled())) {
    throw new PathError("path-off", "Path is turned off. pathEnabled is false.");
  }
  const enrollment = await prisma.enrollment.findUnique({ where: { id: input.enrollmentId } });
  if (!enrollment) throw new PathError("missing", "Enrollment was not found.");
  return prisma.job.create({
    data: {
      type: JOB_TYPE,
      payload: JSON.stringify({ enrollmentId: input.enrollmentId }),
      status: "pending",
      runAt: new Date(),
      enrollmentId: input.enrollmentId,
      createdById: input.createdById,
    },
  });
}

async function runJob(type: string, payload: string, actorId: string | null) {
  if (type !== JOB_TYPE) {
    throw new Error(`No handler is registered for job type ${type}.`);
  }
  let parsed: { enrollmentId?: string };
  try {
    parsed = JSON.parse(payload) as { enrollmentId?: string };
  } catch {
    throw new Error("Job payload is not valid JSON.");
  }
  if (!parsed.enrollmentId) throw new Error("READINESS payload needs enrollmentId.");
  return recordReadiness(parsed.enrollmentId, actorId);
}

export async function processDueJobs(now = new Date()) {
  const due = await prisma.job.findMany({
    where: { status: "pending", runAt: { lte: now } },
    orderBy: { runAt: "asc" },
    take: 25,
  });
  const summary = { processed: 0, completed: 0, failed: 0 };

  for (const job of due) {
    const locked = await prisma.job.updateMany({
      where: { id: job.id, status: "pending" },
      data: { status: "processing", attempts: { increment: 1 } },
    });
    if (locked.count === 0) continue;
    summary.processed += 1;
    try {
      const result = await runJob(job.type, job.payload, job.createdById);
      await prisma.job.update({
        where: { id: job.id },
        data: {
          status: "completed",
          result: result.summary.slice(0, 4000),
          lastError: "",
          enrollmentId: result.enrollmentId,
        },
      });
      summary.completed += 1;
    } catch (error) {
      const message = error instanceof Error ? error.message : "Job failed";
      await prisma.job.update({
        where: { id: job.id },
        data: { status: "failed", lastError: message.slice(0, 1000) },
      });
      summary.failed += 1;
    }
  }

  return summary;
}
