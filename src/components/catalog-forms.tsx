import Link from "next/link";
import { SubmitButton } from "@/components/submit-button";
import { Field } from "@/components/ui";
import { inputClass } from "@/components/styles";
import { SKILL_DOMAINS } from "@/lib/constants";
import { deleteModule, deleteSkill, deleteTarget, saveModule, saveSkill, saveTarget } from "@/server/catalog-actions";

export function SkillForm({
  skill,
}: {
  skill?: { id: string; name: string; slug: string; domain: string; summary: string };
}) {
  return (
    <form action={saveSkill} className="grid max-w-xl gap-4">
      {skill ? <input type="hidden" name="id" value={skill.id} /> : null}
      <Field label="Name"><input className={inputClass} name="name" required minLength={2} maxLength={80} defaultValue={skill?.name ?? ""} /></Field>
      <Field label="Slug" hint="Leave blank to build it from the name."><input className={inputClass} name="slug" defaultValue={skill?.slug ?? ""} maxLength={80} /></Field>
      <Field label="Domain">
        <select className={inputClass} name="domain" defaultValue={skill?.domain ?? "operations"}>
          {SKILL_DOMAINS.map((domain) => (
            <option key={domain} value={domain}>{domain}</option>
          ))}
        </select>
      </Field>
      <Field label="Summary"><textarea className={inputClass} name="summary" required minLength={10} maxLength={400} rows={4} defaultValue={skill?.summary ?? ""} /></Field>
      <SubmitButton label={skill ? "Save skill" : "Create skill"} />
    </form>
  );
}

export function DeleteSkillForm({ id }: { id: string }) {
  return (
    <form action={deleteSkill} className="mt-8 grid max-w-xl gap-3 border border-line p-4">
      <input type="hidden" name="id" value={id} />
      <p className="text-sm">A skill that is still linked to a role or a station cannot be deleted.</p>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="confirm" value="yes" /> Confirm delete</label>
      <SubmitButton label="Delete skill" variant="danger" />
    </form>
  );
}

export function TargetForm({
  role,
}: {
  role?: { id: string; name: string; slug: string; summary: string; horizon: string; published: boolean };
}) {
  return (
    <form action={saveTarget} className="grid max-w-xl gap-4">
      {role ? <input type="hidden" name="id" value={role.id} /> : null}
      <Field label="Name"><input className={inputClass} name="name" required minLength={2} maxLength={80} defaultValue={role?.name ?? ""} /></Field>
      <Field label="Slug"><input className={inputClass} name="slug" defaultValue={role?.slug ?? ""} maxLength={80} /></Field>
      <Field label="Summary"><textarea className={inputClass} name="summary" required minLength={10} maxLength={400} rows={4} defaultValue={role?.summary ?? ""} /></Field>
      <Field label="Horizon" hint="A planning span, such as 14 weeks. It is not part of the percent."><input className={inputClass} name="horizon" required minLength={2} maxLength={40} defaultValue={role?.horizon ?? ""} /></Field>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="published" value="yes" defaultChecked={role?.published ?? false} />
        Published on the atlas
      </label>
      <SubmitButton label={role ? "Save target role" : "Create target role"} />
    </form>
  );
}

export function DeleteTargetForm({ id }: { id: string }) {
  return (
    <form action={deleteTarget} className="mt-8 grid max-w-xl gap-3 border border-line p-4">
      <input type="hidden" name="id" value={id} />
      <p className="text-sm">Delete is refused while any learner is enrolled. Stations on an empty role are removed with it.</p>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="confirm" value="yes" /> Confirm delete</label>
      <SubmitButton label="Delete target role" variant="danger" />
    </form>
  );
}

export function ModuleForm({
  roles,
  skills,
  module,
  presetRole,
}: {
  roles: { id: string; name: string }[];
  skills: { id: string; name: string }[];
  presetRole?: string;
  module?: {
    id: string;
    targetRoleId: string;
    title: string;
    slug: string;
    summary: string;
    body: string;
    practice: string;
    position: number;
    hours: number;
    skillIds: string[];
  };
}) {
  return (
    <form action={saveModule} className="grid max-w-2xl gap-4">
      {module ? <input type="hidden" name="id" value={module.id} /> : null}
      <Field label="Target role">
        <select className={inputClass} name="targetRoleId" defaultValue={module?.targetRoleId ?? presetRole ?? roles[0]?.id ?? ""}>
          {roles.map((role) => (
            <option key={role.id} value={role.id}>{role.name}</option>
          ))}
        </select>
      </Field>
      <Field label="Title"><input className={inputClass} name="title" required minLength={2} maxLength={140} defaultValue={module?.title ?? ""} /></Field>
      <Field label="Slug"><input className={inputClass} name="slug" defaultValue={module?.slug ?? ""} maxLength={80} /></Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Order" hint="1 is the first station."><input className={inputClass} name="position" required defaultValue={module?.position ?? 1} inputMode="numeric" /></Field>
        <Field label="Reading hours" hint="Shown on the trail. Ignored by the percent."><input className={inputClass} name="hours" required defaultValue={module?.hours ?? 2} inputMode="numeric" /></Field>
      </div>
      <Field label="Summary"><textarea className={inputClass} name="summary" required minLength={10} maxLength={400} rows={3} defaultValue={module?.summary ?? ""} /></Field>
      <Field label="Reading" hint="Plain paragraphs. Waymark does not host or embed video."><textarea className={inputClass} name="body" required minLength={40} maxLength={12000} rows={10} defaultValue={module?.body ?? ""} /></Field>
      <Field label="Written practice"><textarea className={inputClass} name="practice" required minLength={10} maxLength={2000} rows={4} defaultValue={module?.practice ?? ""} /></Field>
      <fieldset className="grid gap-2">
        <legend className="text-sm font-semibold">Skills this station covers when marked done</legend>
        {skills.length === 0 ? <p className="text-sm text-muted">Add skills before linking them.</p> : null}
        {skills.map((skill) => (
          <label key={skill.id} className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="skill" value={skill.id} defaultChecked={module?.skillIds.includes(skill.id) ?? false} />
            {skill.name}
          </label>
        ))}
        <p className="text-sm text-muted">Only skills marked required on the target role move the readiness percent. <Link href="/admin/skills/new">Add a skill</Link>.</p>
      </fieldset>
      <SubmitButton label={module ? "Save station" : "Create station"} />
    </form>
  );
}

export function DeleteModuleForm({ id }: { id: string }) {
  return (
    <form action={deleteModule} className="mt-8 grid max-w-xl gap-3 border border-line p-4">
      <input type="hidden" name="id" value={id} />
      <p className="text-sm">Progress rows for this station are removed. If a trail is left with no open station, the earliest remaining station opens.</p>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="confirm" value="yes" /> Confirm delete</label>
      <SubmitButton label="Delete station" variant="danger" />
    </form>
  );
}
