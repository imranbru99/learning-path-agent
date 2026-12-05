import { prisma } from "@/lib/db";
import type { GapItem, ReadinessReport, SkillRef, TrailStation } from "@/lib/types";

export function readinessPercent(coveredCount: number, requiredCount: number) {
  if (requiredCount <= 0) return 0;
  return Math.round((coveredCount / requiredCount) * 100);
}

export function assessPath(input: {
  required: SkillRef[];
  moduleLinks: { skillId: string; status: string; moduleTitle: string }[];
}) {
  const doneSkills = new Set(input.moduleLinks.filter((link) => link.status === "done").map((link) => link.skillId));
  const pendingTitles = new Map<string, string[]>();
  for (const link of input.moduleLinks) {
    if (link.status === "done") continue;
    const list = pendingTitles.get(link.skillId) ?? [];
    if (!list.includes(link.moduleTitle)) list.push(link.moduleTitle);
    pendingTitles.set(link.skillId, list);
  }

  const covered: SkillRef[] = [];
  const gaps: GapItem[] = [];
  for (const skill of input.required) {
    if (doneSkills.has(skill.id)) {
      covered.push(skill);
      continue;
    }
    const stations = pendingTitles.get(skill.id) ?? [];
    gaps.push({ ...skill, kind: stations.length > 0 ? "ahead" : "unmapped", stations });
  }

  const requiredCount = input.required.length;
  const coveredCount = covered.length;
  return {
    covered,
    gaps,
    requiredCount,
    coveredCount,
    percent: readinessPercent(coveredCount, requiredCount),
  };
}

export function readinessSentence(report: Pick<ReadinessReport, "percent" | "coveredCount" | "requiredCount" | "gaps" | "roleName" | "learnerName">) {
  if (report.requiredCount === 0) {
    return `0% readiness for ${report.learnerName} on ${report.roleName}: this role has no required skills, so the fraction stays 0/0.`;
  }
  const gapText = report.gaps.length > 0 ? report.gaps.map((gap) => gap.name).join(", ") : "none";
  return `${report.percent}% readiness for ${report.learnerName} on ${report.roleName}: ${report.coveredCount} of ${report.requiredCount} required skills. Gaps: ${gapText}.`;
}

const enrollmentInclude = {
  user: true,
  progress: true,
  targetRole: {
    include: {
      roleSkills: { include: { skill: true }, orderBy: { sortOrder: "asc" as const } },
      modules: {
        orderBy: { position: "asc" as const },
        include: { moduleSkills: { include: { skill: true } } },
      },
    },
  },
} as const;

type EnrollmentRow = Awaited<ReturnType<typeof loadEnrollmentRow>>;

async function loadEnrollmentRow(id: string) {
  return prisma.enrollment.findUnique({ where: { id }, include: enrollmentInclude });
}

export function reportFromEnrollment(row: NonNullable<EnrollmentRow>): ReadinessReport {
  const progressByModule = new Map(row.progress.map((item) => [item.moduleId, item]));
  const required = row.targetRole.roleSkills.filter((link) => link.required).map((link) => ({
    id: link.skill.id,
    name: link.skill.name,
    slug: link.skill.slug,
  }));
  const requiredIds = new Set(required.map((skill) => skill.id));
  const moduleLinks = row.targetRole.modules.flatMap((mod) =>
    mod.moduleSkills.map((link) => ({
      skillId: link.skillId,
      status: progressByModule.get(mod.id)?.status ?? "locked",
      moduleTitle: `${mod.position}. ${mod.title}`,
    })),
  );
  const assessed = assessPath({ required, moduleLinks });
  const stations: TrailStation[] = row.targetRole.modules.map((mod) => {
    const progress = progressByModule.get(mod.id);
    const skillNames = mod.moduleSkills.map((link) => link.skill.name);
    return {
      id: mod.id,
      progressId: progress?.id ?? null,
      title: mod.title,
      slug: mod.slug,
      position: mod.position,
      hours: mod.hours,
      status: progress?.status ?? "locked",
      summary: mod.summary,
      skillNames,
      coversRequired: mod.moduleSkills.filter((link) => requiredIds.has(link.skillId)).map((link) => link.skill.name),
      note: progress?.note ?? "",
      completedAt: progress?.completedAt ?? null,
    };
  });

  return {
    enrollmentId: row.id,
    userId: row.userId,
    learnerName: row.user.name,
    learnerEmail: row.user.email,
    roleId: row.targetRoleId,
    roleName: row.targetRole.name,
    roleSlug: row.targetRole.slug,
    active: row.active,
    notify: row.user.notifyOnReady,
    ...assessed,
    stations,
  };
}

export async function loadEnrollmentReadiness(enrollmentId: string) {
  const row = await loadEnrollmentRow(enrollmentId);
  if (!row) return null;
  return reportFromEnrollment(row);
}

export async function loadAllReadiness() {
  const rows = await prisma.enrollment.findMany({
    include: enrollmentInclude,
    orderBy: { startedAt: "desc" },
  });
  return rows.map((row) => reportFromEnrollment(row));
}

export async function sampleReadiness() {
  const enrollment = await prisma.enrollment.findFirst({
    where: { targetRole: { slug: "platform-steward" } },
    orderBy: { startedAt: "asc" },
    select: { id: true },
  });
  if (!enrollment) return null;
  return loadEnrollmentReadiness(enrollment.id);
}
