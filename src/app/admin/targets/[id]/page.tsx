import { notFound } from "next/navigation";
import { DeleteTargetForm, TargetForm } from "@/components/catalog-forms";
import { SubmitButton } from "@/components/submit-button";
import { Field, Flash, PageIntro } from "@/components/ui";
import { inputClass } from "@/components/styles";
import { prisma } from "@/lib/db";
import type { PageQuery } from "@/lib/types";
import { firstQuery } from "@/lib/validators";
import { addRoleSkill, removeRoleSkill, updateRoleSkill } from "@/server/catalog-actions";
import { requirePermission } from "@/server/session";

export const dynamic = "force-dynamic";

export default async function TargetEditPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<PageQuery>;
}) {
  await requirePermission("path.write.all");
  const { id } = await params;
  const query = await searchParams;
  const role = await prisma.targetRole.findUnique({
    where: { id },
    include: { roleSkills: { include: { skill: true }, orderBy: { sortOrder: "asc" } } },
  });
  if (!role) notFound();
  const linked = new Set(role.roleSkills.map((row) => row.skillId));
  const available = await prisma.skill.findMany({ where: { id: { notIn: [...linked] } }, orderBy: { name: "asc" } });
  return (
    <div className="grid gap-10">
      <PageIntro kicker="Target role" title={role.name} lede="Required skills are the denominator. Optional skills can be linked for context and do not move the percent." />
      <Flash error={firstQuery(query.error)} notice={firstQuery(query.notice)} />
      <TargetForm role={role} />
      <section className="grid gap-4">
        <h2 className="font-display text-2xl">Skill links</h2>
        {role.roleSkills.map((link) => (
          <form key={link.skillId} action={updateRoleSkill} className="grid gap-3 border border-line p-4 md:grid-cols-[1fr_8rem_auto_auto] md:items-end">
            <input type="hidden" name="targetRoleId" value={role.id} />
            <input type="hidden" name="skillId" value={link.skillId} />
            <p className="font-semibold">{link.skill.name}</p>
            <Field label="Order"><input className={inputClass} name="sortOrder" defaultValue={link.sortOrder} inputMode="numeric" /></Field>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="required" value="yes" defaultChecked={link.required} /> Required</label>
            <SubmitButton label="Update" variant="ghost" />
          </form>
        ))}
        {role.roleSkills.map((link) => (
          <form key={`remove-${link.skillId}`} action={removeRoleSkill} className="flex flex-wrap items-center gap-3 text-sm">
            <input type="hidden" name="targetRoleId" value={role.id} />
            <input type="hidden" name="skillId" value={link.skillId} />
            <label className="flex items-center gap-2"><input type="checkbox" name="confirm" value="yes" /> Remove {link.skill.name}</label>
            <SubmitButton label="Remove" variant="danger" />
          </form>
        ))}
        {available.length === 0 ? <p className="text-sm text-muted">Every skill in the catalog is already linked.</p> : null}
        {available.length > 0 ? <form action={addRoleSkill} className="grid max-w-xl gap-3">
          <input type="hidden" name="targetRoleId" value={role.id} />
          <Field label="Add a skill">
            <select className={inputClass} name="skillId" defaultValue={available[0]?.id ?? ""}>
              {available.map((skill) => (
                <option key={skill.id} value={skill.id}>{skill.name}</option>
              ))}
            </select>
          </Field>
          <Field label="Order"><input className={inputClass} name="sortOrder" defaultValue={role.roleSkills.length + 1} inputMode="numeric" /></Field>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="required" value="yes" defaultChecked /> Required</label>
          <SubmitButton label="Link skill" />
        </form> : null}
      </section>
      <DeleteTargetForm id={role.id} />
    </div>
  );
}
