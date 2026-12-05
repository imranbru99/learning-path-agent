"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { writeAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { requireUser } from "@/server/session";
import { parseBounded, textValue, validateAddress, validatePassword, validatePersonName, validatePhone } from "@/lib/validators";

function fail(path: string, code: string): never {
  redirect(`${path}?error=${code}`);
}

export async function saveProfile(formData: FormData) {
  const user = await requireUser();
  const name = textValue(formData.get("name"));
  const phone = textValue(formData.get("phone"));
  const address = textValue(formData.get("address"));
  const aimNote = textValue(formData.get("aimNote"));
  if (validatePersonName(name)) fail("/profile", "name");
  if (validatePhone(phone)) fail("/profile", "phone");
  if (validateAddress(address)) fail("/profile", "address");
  if (aimNote && !parseBounded(aimNote, 2, 180)) fail("/profile", "note");
  await prisma.user.update({ where: { id: user.id }, data: { name, phone, address, aimNote } });
  await writeAudit(user.id, "profile.update", "User", user.id, "Updated profile.");
  redirect("/profile?notice=profile-saved");
}

export async function savePassword(formData: FormData) {
  const user = await requireUser();
  const current = String(formData.get("current") || "");
  const password = String(formData.get("password") || "");
  const confirm = String(formData.get("confirm") || "");
  const row = await prisma.user.findUnique({ where: { id: user.id } });
  if (!row || !(await bcrypt.compare(current, row.passwordHash))) fail("/account", "password-current");
  if (validatePassword(password)) fail("/account", "password");
  if (password !== confirm) fail("/account", "password-match");
  await prisma.user.update({ where: { id: user.id }, data: { passwordHash: await bcrypt.hash(password, 10) } });
  await writeAudit(user.id, "profile.password", "User", user.id, "Changed password.");
  redirect("/account?notice=password-changed");
}

export async function savePreferences(formData: FormData) {
  const user = await requireUser();
  const notifyOnReady = formData.getAll("notifyOnReady").includes("yes");
  await prisma.user.update({ where: { id: user.id }, data: { notifyOnReady } });
  await writeAudit(user.id, "profile.preferences", "User", user.id, `notifyOnReady=${notifyOnReady}.`);
  redirect("/account?notice=settings-saved");
}

export async function markOwnNotificationsRead() {
  const user = await requireUser();
  await prisma.notification.updateMany({ where: { userId: user.id, read: false }, data: { read: true } });
  redirect("/notifications?notice=notifications-read");
}

export async function markOwnNotificationRead(formData: FormData) {
  const user = await requireUser();
  const id = textValue(formData.get("id"));
  await prisma.notification.updateMany({ where: { id, userId: user.id }, data: { read: true } });
  redirect("/notifications?notice=notifications-read");
}
