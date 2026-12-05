import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { can } from "@/lib/permissions";
import { loadEnrollmentReadiness } from "@/lib/readiness";
import { pathEnabled } from "@/lib/settings";
import type { SessionUser } from "@/lib/types";
import { requireUser } from "@/server/session";

export async function requireTrail(enrollmentParam: string | undefined) {
  const user = await requireUser();
  if (!can(user, "path.read.own") && !can(user, "path.read.all")) redirect("/forbidden");
  const options = await prisma.enrollment.findMany({
    where: { userId: user.id },
    include: { targetRole: { select: { name: true, slug: true } } },
    orderBy: { startedAt: "desc" },
  });
  const owned = new Set(options.map((row) => row.id));
  const requested = enrollmentParam && owned.has(enrollmentParam) ? enrollmentParam : null;
  const fallback = options.find((row) => row.active)?.id ?? options[0]?.id ?? null;
  const enrollmentId = requested ?? fallback;
  const report = enrollmentId ? await loadEnrollmentReadiness(enrollmentId) : null;
  const pathOn = await pathEnabled();
  return { user, options, report, pathOn };
}

export function canAdvance(user: SessionUser) {
  return can(user, "path.write.own") || can(user, "path.write.all");
}
