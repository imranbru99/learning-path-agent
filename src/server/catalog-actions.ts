"use server";

import { Prisma } from "@prisma/client";
import { redirect } from "next/navigation";
import { writeAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { pathEnabled } from "@/lib/settings";
import { openEnrollment } from "@/server/path-actions";
import { requirePermission } from "@/server/session";
import {
  checkedYes,
  idList,
  parseBounded,
  parseHours,
  parsePosition,
  parseSort,
  slugify,
  textValue,
  validateDomain,
  validateProgress,
  validateSlug,
} from "@/lib/validators";

function fail(path: string, code: string): never {
  redirect(`${path}?error=${code}`);
}

function isUnique(error: unknown) {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002";
}

async function ensureOpenStation(targetRoleId: string) {
  const enrollments = await prisma.enrollment.findMany({
    where: { targetRoleId },
    include: { progress: { include: { module: true } } },
  });
  for (const enrollment of enrollments) {
    if (enrollment.progress.some((row) => row.status === "open")) continue;
    const next = [...enrollment.progress]
      .sort((a, b) => a.module.position - b.module.position)
      .find((row) => row.status === "locked");
    if (!next) continue;
    await prisma.moduleProgress.update({ where: { id: next.id }, data: { status: "open" } });
  }
}

export async function saveSkill(formData: FormData) {
  const actor = await requirePermission("path.write.all");
  const id = textValue(formData.get("id"));
  const base = id ? `/admin/skills/${id}` : "/admin/skills/new";
  const name = textValue(formData.get("name"));
  const slugInput = textValue(formData.get("slug"));
  const slug = slugInput || slugify(name);
  const domain = textValue(formData.get("domain"));
  const summary = textValue(formData.get("summary"));
  if (!parseBounded(name, 2, 80)) fail(base, "name");
  if (validateSlug(slug)) fail(base, "slug");
  if (!validateDomain(domain)) fail(base, "domain");
  if (!parseBounded(summary, 10, 400)) fail(base, "summary");
  try {
    if (id) {
      const existing = await prisma.skill.findUnique({ where: { id } });
      if (!existing) fail("/admin/skills", "skill-missing");
      await prisma.skill.update({ where: { id }, data: { name, slug, domain, summary } });
      await writeAudit(actor.id, "skills.update", "Skill", id, `Updated skill ${name}.`);
      redirect(`/admin/skills/${id}?notice=saved`);
    }
    const created = await prisma.skill.create({ data: { name, slug, domain, summary } });
    await writeAudit(actor.id, "skills.create", "Skill", created.id, `Created skill ${name}.`);
    redirect(`/admin/skills/${created.id}?notice=created`);
  } catch (error) {
    if (isUnique(error)) fail(base, "slug-taken");
    throw error;
  }
}

export async function deleteSkill(formData: FormData) {
  const actor = await requirePermission("path.write.all");
  const id = textValue(formData.get("id"));
  if (!checkedYes(formData, "confirm")) fail(`/admin/skills/${id}`, "confirm");
  const skill = await prisma.skill.findUnique({
    where: { id },
    include: { _count: { select: { roleSkills: true, moduleSkills: true } } },
  });
  if (!skill) fail("/admin/skills", "skill-missing");
  if (skill._count.roleSkills > 0 || skill._count.moduleSkills > 0) fail(`/admin/skills/${id}`, "skill-in-use");
  await prisma.skill.delete({ where: { id } });
  await writeAudit(actor.id, "skills.delete", "Skill", id, `Deleted skill ${skill.name}.`);
  redirect("/admin/skills?notice=deleted");
}

export async function saveTarget(formData: FormData) {
  const actor = await requirePermission("path.write.all");
  const id = textValue(formData.get("id"));
  const base = id ? `/admin/targets/${id}` : "/admin/targets/new";
  const name = textValue(formData.get("name"));
  const slug = textValue(formData.get("slug")) || slugify(name);
  const summary = textValue(formData.get("summary"));
  const horizon = textValue(formData.get("horizon"));
  const published = checkedYes(formData, "published");
  if (!parseBounded(name, 2, 80)) fail(base, "name");
  if (validateSlug(slug)) fail(base, "slug");
  if (!parseBounded(summary, 10, 400)) fail(base, "summary");
  if (!parseBounded(horizon, 2, 40)) fail(base, "horizon");
  try {
    if (id) {
      const existing = await prisma.targetRole.findUnique({ where: { id } });
      if (!existing) fail("/admin/targets", "missing");
      await prisma.targetRole.update({ where: { id }, data: { name, slug, summary, horizon, published } });
      await writeAudit(actor.id, "targets.update", "TargetRole", id, `Updated target role ${name}.`);
      redirect(`/admin/targets/${id}?notice=saved`);
    }
    const created = await prisma.targetRole.create({ data: { name, slug, summary, horizon, published } });
    await writeAudit(actor.id, "targets.create", "TargetRole", created.id, `Created target role ${name}.`);
    redirect(`/admin/targets/${created.id}?notice=created`);
  } catch (error) {
    if (isUnique(error)) fail(base, "slug-taken");
    throw error;
  }
}

export async function deleteTarget(formData: FormData) {
  const actor = await requirePermission("path.write.all");
  const id = textValue(formData.get("id"));
  if (!checkedYes(formData, "confirm")) fail(`/admin/targets/${id}`, "confirm");
  const role = await prisma.targetRole.findUnique({ where: { id }, include: { _count: { select: { enrollments: true } } } });
  if (!role) fail("/admin/targets", "missing");
  if (role._count.enrollments > 0) fail(`/admin/targets/${id}`, "role-in-use");
  await prisma.targetRole.delete({ where: { id } });
  await writeAudit(actor.id, "targets.delete", "TargetRole", id, `Deleted target role ${role.name}.`);
  redirect("/admin/targets?notice=deleted");
}

export async function addRoleSkill(formData: FormData) {
  const actor = await requirePermission("path.write.all");
  const targetRoleId = textValue(formData.get("targetRoleId"));
  const skillId = textValue(formData.get("skillId"));
  const back = `/admin/targets/${targetRoleId}`;
  const sortOrder = parseSort(textValue(formData.get("sortOrder")));
  if (sortOrder === null) fail(back, "sort-order");
  const required = checkedYes(formData, "required");
  const [role, skill] = await Promise.all([
    prisma.targetRole.findUnique({ where: { id: targetRoleId } }),
    prisma.skill.findUnique({ where: { id: skillId } }),
  ]);
  if (!role || !skill) fail(back, "missing");
  try {
    await prisma.roleSkill.create({ data: { targetRoleId, skillId, required, sortOrder } });
  } catch (error) {
    if (isUnique(error)) fail(back, "taken");
    throw error;
  }
  await writeAudit(actor.id, "targets.skill", "TargetRole", targetRoleId, `Linked ${skill.name} to ${role.name}. Required=${required}.`);
  redirect(`${back}?notice=saved`);
}

export async function updateRoleSkill(formData: FormData) {
  const actor = await requirePermission("path.write.all");
  const targetRoleId = textValue(formData.get("targetRoleId"));
  const skillId = textValue(formData.get("skillId"));
  const back = `/admin/targets/${targetRoleId}`;
  const sortOrder = parseSort(textValue(formData.get("sortOrder")));
  if (sortOrder === null) fail(back, "sort-order");
  const required = checkedYes(formData, "required");
  const row = await prisma.roleSkill.findUnique({ where: { targetRoleId_skillId: { targetRoleId, skillId } } });
  if (!row) fail(back, "missing");
  await prisma.roleSkill.update({
    where: { targetRoleId_skillId: { targetRoleId, skillId } },
    data: { required, sortOrder },
  });
  await writeAudit(actor.id, "targets.skill", "TargetRole", targetRoleId, `Updated skill link ${skillId}. Required=${required}.`);
  redirect(`${back}?notice=saved`);
}

export async function removeRoleSkill(formData: FormData) {
  const actor = await requirePermission("path.write.all");
  const targetRoleId = textValue(formData.get("targetRoleId"));
  const skillId = textValue(formData.get("skillId"));
  if (!checkedYes(formData, "confirm")) fail(`/admin/targets/${targetRoleId}`, "confirm");
  await prisma.roleSkill.deleteMany({ where: { targetRoleId, skillId } });
  await writeAudit(actor.id, "targets.skill", "TargetRole", targetRoleId, `Removed skill ${skillId}.`);
  redirect(`/admin/targets/${targetRoleId}?notice=deleted`);
}

export async function saveModule(formData: FormData) {
  const actor = await requirePermission("path.write.all");
  const id = textValue(formData.get("id"));
  const base = id ? `/admin/modules/${id}` : "/admin/modules/new";
  const targetRoleId = textValue(formData.get("targetRoleId"));
  const title = textValue(formData.get("title"));
  const slug = textValue(formData.get("slug")) || slugify(title);
  const summary = textValue(formData.get("summary"));
  const body = textValue(formData.get("body"));
  const practice = textValue(formData.get("practice"));
  const position = parsePosition(textValue(formData.get("position")));
  const hours = parseHours(textValue(formData.get("hours")));
  const skillIds = idList(formData, "skill");
  if (!parseBounded(title, 2, 140)) fail(base, "title");
  if (validateSlug(slug)) fail(base, "slug");
  if (!parseBounded(summary, 10, 400)) fail(base, "summary");
  if (!parseBounded(body, 40, 12000)) fail(base, "body");
  if (!parseBounded(practice, 10, 2000)) fail(base, "practice");
  if (position === null) fail(base, "position");
  if (hours === null) fail(base, "hours");
  const role = await prisma.targetRole.findUnique({ where: { id: targetRoleId } });
  if (!role) fail(base, "role");
  const skills = await prisma.skill.findMany({ where: { id: { in: skillIds } } });
  if (skills.length !== skillIds.length) fail(base, "skill-missing");
  const positionClash = await prisma.module.findFirst({
    where: { targetRoleId, position, NOT: id ? { id } : undefined },
  });
  if (positionClash) fail(base, "position");
  const data = { targetRoleId, title, slug, summary, body, practice, position, hours };
  try {
    if (id) {
      const existing = await prisma.module.findUnique({ where: { id } });
      if (!existing) fail("/admin/modules", "module-missing");
      if (existing.targetRoleId !== targetRoleId) fail(base, "role");
      await prisma.$transaction([
        prisma.module.update({ where: { id }, data }),
        prisma.moduleSkill.deleteMany({ where: { moduleId: id } }),
        ...(skills.length
          ? [prisma.moduleSkill.createMany({ data: skills.map((skill) => ({ moduleId: id, skillId: skill.id })) })]
          : []),
      ]);
      await writeAudit(actor.id, "modules.update", "Module", id, `Updated station ${title}.`);
      redirect(`/admin/modules/${id}?notice=saved`);
    }
    const created = await prisma.module.create({
      data: {
        ...data,
        moduleSkills: { create: skills.map((skill) => ({ skillId: skill.id })) },
      },
    });
    const enrollments = await prisma.enrollment.findMany({ where: { targetRoleId }, select: { id: true } });
    if (enrollments.length > 0) {
      await prisma.moduleProgress.createMany({
        data: enrollments.map((enrollment) => ({ enrollmentId: enrollment.id, moduleId: created.id, status: "locked" })),
      });
      await ensureOpenStation(targetRoleId);
    }
    await writeAudit(actor.id, "modules.create", "Module", created.id, `Created station ${title} on ${role.name}.`);
    redirect(`/admin/modules/${created.id}?notice=created`);
  } catch (error) {
    if (isUnique(error)) fail(base, "slug-taken");
    throw error;
  }
}

export async function deleteModule(formData: FormData) {
  const actor = await requirePermission("path.write.all");
  const id = textValue(formData.get("id"));
  if (!checkedYes(formData, "confirm")) fail(`/admin/modules/${id}`, "confirm");
  const mod = await prisma.module.findUnique({ where: { id } });
  if (!mod) fail("/admin/modules", "module-missing");
  const targetRoleId = mod.targetRoleId;
  await prisma.module.delete({ where: { id } });
  await ensureOpenStation(targetRoleId);
  await writeAudit(actor.id, "modules.delete", "Module", id, `Deleted station ${mod.title}.`);
  redirect("/admin/modules?notice=deleted");
}

export async function setProgress(formData: FormData) {
  const actor = await requirePermission("path.write.all");
  const id = textValue(formData.get("id"));
  const enrollmentId = textValue(formData.get("enrollmentId"));
  const status = textValue(formData.get("status"));
  const back = `/admin/enrollments/${enrollmentId}`;
  if (!validateProgress(status)) fail(back, "status");
  if (!(await pathEnabled())) fail(back, "path-off");
  const row = await prisma.moduleProgress.findUnique({
    where: { id },
    include: { module: true, enrollment: true },
  });
  if (!row || row.enrollmentId !== enrollmentId) fail(back, "missing");
  await prisma.moduleProgress.update({
    where: { id },
    data: {
      status,
      completedAt: status === "done" ? (row.completedAt ?? new Date()) : null,
    },
  });
  if (status === "done") {
    const modules = await prisma.module.findMany({
      where: { targetRoleId: row.enrollment.targetRoleId },
      orderBy: { position: "asc" },
    });
    const index = modules.findIndex((mod) => mod.id === row.moduleId);
    const next = modules[index + 1];
    if (next) {
      await prisma.moduleProgress.updateMany({
        where: { enrollmentId, moduleId: next.id, status: "locked" },
        data: { status: "open" },
      });
    }
  }
  await writeAudit(actor.id, "path.progress", "ModuleProgress", id, `Set ${row.module.title} to ${status}.`);
  redirect(`${back}?notice=progress-saved`);
}

export async function saveEnrollment(formData: FormData) {
  const actor = await requirePermission("path.write.all");
  const id = textValue(formData.get("id"));
  const back = `/admin/enrollments/${id}`;
  const note = textValue(formData.get("note"));
  const active = checkedYes(formData, "active");
  if (note.length > 400) fail(back, "note");
  const row = await prisma.enrollment.findUnique({ where: { id } });
  if (!row) fail("/admin/enrollments", "missing");
  await prisma.enrollment.update({ where: { id }, data: { note, active } });
  await writeAudit(actor.id, "path.enrollment", "Enrollment", id, `Enrollment active=${active}.`);
  redirect(`${back}?notice=enrollment-saved`);
}

export async function adminEnroll(formData: FormData) {
  const actor = await requirePermission("path.write.all");
  const userId = textValue(formData.get("userId"));
  const targetRoleId = textValue(formData.get("targetRoleId"));
  const result = await openEnrollment({
    userId,
    targetRoleId,
    actorId: actor.id,
    allowUnpublished: true,
  });
  if ("error" in result) {
    fail("/admin/enrollments/new", result.error === "already" ? "taken" : result.error);
  }
  redirect(`/admin/enrollments/${result.enrollmentId}?notice=enrolled`);
}
