"use server";

import { redirect } from "next/navigation";
import { writeAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { enqueueReadiness, PathError } from "@/lib/jobs";
import { can } from "@/lib/permissions";
import { loadEnrollmentReadiness, readinessSentence } from "@/lib/readiness";
import { pathEnabled } from "@/lib/settings";
import { parseBounded, textValue } from "@/lib/validators";
import { requireUser } from "@/server/session";

function fail(path: string, code: string): never {
  redirect(`${path}?error=${code}`);
}

export async function openEnrollment(input: {
  userId: string;
  targetRoleId: string;
  actorId: string;
  allowUnpublished: boolean;
}): Promise<
  | { error: "path-off" | "role" | "empty-path" | "owner" }
  | { error: "already"; enrollmentId: string }
  | { enrollmentId: string; roleName: string }
> {
  if (!(await pathEnabled())) return { error: "path-off" as const };
  const role = await prisma.targetRole.findUnique({
    where: { id: input.targetRoleId },
    include: { modules: { orderBy: { position: "asc" } } },
  });
  if (!role) return { error: "role" as const };
  if (!role.published && !input.allowUnpublished) return { error: "role" as const };
  if (role.modules.length === 0) return { error: "empty-path" as const };
  const learner = await prisma.user.findFirst({ where: { id: input.userId, active: true } });
  if (!learner) return { error: "owner" as const };
  const existing = await prisma.enrollment.findUnique({
    where: { userId_targetRoleId: { userId: input.userId, targetRoleId: role.id } },
  });
  if (existing) return { error: "already" as const, enrollmentId: existing.id };
  const enrollment = await prisma.enrollment.create({
    data: {
      userId: input.userId,
      targetRoleId: role.id,
      progress: {
        create: role.modules.map((mod, index) => ({
          moduleId: mod.id,
          status: index === 0 ? "open" : "locked",
        })),
      },
    },
  });
  await writeAudit(input.actorId, "path.enroll", "Enrollment", enrollment.id, `${learner.email} enrolled in ${role.name}. First station is open.`);
  return { enrollmentId: enrollment.id, roleName: role.name };
}

export async function enrollAction(formData: FormData) {
  const user = await requireUser();
  if (!can(user, "path.write.own") && !can(user, "path.write.all")) redirect("/forbidden");
  const targetRoleId = textValue(formData.get("targetRoleId"));
  const result = await openEnrollment({
    userId: user.id,
    targetRoleId,
    actorId: user.id,
    allowUnpublished: false,
  });
  if ("error" in result && result.error === "already" && result.enrollmentId) {
    redirect(`/trail?enrollment=${result.enrollmentId}&notice=already-enrolled`);
  }
  if ("error" in result) fail("/enroll", result.error);
  redirect(`/trail?enrollment=${result.enrollmentId}&notice=enrolled`);
}

export async function completeModule(formData: FormData) {
  const user = await requireUser();
  if (!can(user, "path.write.own") && !can(user, "path.write.all")) redirect("/forbidden");
  const progressId = textValue(formData.get("progressId"));
  const note = textValue(formData.get("note"));
  const row = await prisma.moduleProgress.findUnique({
    where: { id: progressId },
    include: { module: true, enrollment: true },
  });
  const back = row ? `/modules/${row.moduleId}?enrollment=${row.enrollmentId}` : "/modules";
  if (!row || row.enrollment.userId !== user.id) fail("/modules", "missing");
  if (!(await pathEnabled())) fail(back, "path-off");
  if (row.status !== "open") fail(back, "not-open");
  if (note && !parseBounded(note, 0, 500) && note.length > 500) fail(back, "progress-note");
  if (note.length > 500) fail(back, "progress-note");

  await prisma.moduleProgress.update({
    where: { id: row.id },
    data: { status: "done", completedAt: new Date(), note },
  });

  const modules = await prisma.module.findMany({
    where: { targetRoleId: row.enrollment.targetRoleId },
    orderBy: { position: "asc" },
  });
  const index = modules.findIndex((mod) => mod.id === row.moduleId);
  const next = modules[index + 1];
  if (next) {
    await prisma.moduleProgress.updateMany({
      where: { enrollmentId: row.enrollmentId, moduleId: next.id, status: "locked" },
      data: { status: "open" },
    });
  }

  const report = await loadEnrollmentReadiness(row.enrollmentId);
  const summary = report ? readinessSentence(report) : `${row.module.title} marked done.`;
  if (report?.notify) {
    await prisma.notification.create({
      data: {
        userId: user.id,
        enrollmentId: row.enrollmentId,
        title: `${row.module.title} marked done`,
        body: summary,
      },
    });
  }
  await writeAudit(user.id, "path.complete", "ModuleProgress", row.id, summary);

  try {
    await enqueueReadiness({ enrollmentId: row.enrollmentId, createdById: user.id });
  } catch (error) {
    if (!(error instanceof PathError)) throw error;
  }

  redirect(`${back}&notice=completed`);
}

export async function enqueueOwnReadiness(formData: FormData) {
  const user = await requireUser();
  if (!can(user, "path.write.own") && !can(user, "path.write.all")) redirect("/forbidden");
  const enrollmentId = textValue(formData.get("enrollmentId"));
  const enrollment = await prisma.enrollment.findFirst({ where: { id: enrollmentId, userId: user.id } });
  if (!enrollment) fail("/readiness", "missing");
  try {
    await enqueueReadiness({ enrollmentId, createdById: user.id });
  } catch (error) {
    if (error instanceof PathError && error.code === "path-off") fail(`/readiness?enrollment=${enrollmentId}`, "path-off");
    throw error;
  }
  await writeAudit(user.id, "jobs.enqueue", "Job", null, `Queued READINESS for enrollment ${enrollmentId}.`);
  redirect(`/readiness?enrollment=${enrollmentId}&notice=queued`);
}
