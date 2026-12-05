import { prisma } from "@/lib/db";

export async function getSetting(key: string, fallback = "") {
  const row = await prisma.setting.findUnique({ where: { key } });
  return row?.value ?? fallback;
}

export async function pathEnabled() {
  return (await getSetting("pathEnabled", "true")) === "true";
}

export async function publicBrand() {
  const [companyName, supportEmail, cohortName] = await Promise.all([
    getSetting("companyName", "Waymark"),
    getSetting("supportEmail", "desk@waymark.test"),
    getSetting("cohortName", "Harbor cohort"),
  ]);
  return { companyName, supportEmail, cohortName };
}
