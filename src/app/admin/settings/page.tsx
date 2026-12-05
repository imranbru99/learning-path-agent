import { SubmitButton } from "@/components/submit-button";
import { Field, Flash, PageIntro } from "@/components/ui";
import { inputClass, panelClass } from "@/components/styles";
import { getSetting } from "@/lib/settings";
import type { PageQuery } from "@/lib/types";
import { firstQuery } from "@/lib/validators";
import { saveSettings } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Settings" };

export default async function SettingsPage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  await requirePermission("settings.write");
  const query = await searchParams;
  const [companyName, supportEmail, cohortName, pathFlag] = await Promise.all([
    getSetting("companyName", "Waymark"),
    getSetting("supportEmail", "desk@waymark.test"),
    getSetting("cohortName", "Harbor cohort"),
    getSetting("pathEnabled", "true"),
  ]);
  return (
    <div>
      <PageIntro
        kicker="Settings"
        title="Cohort and the path flag."
        lede="pathEnabled freezes station completion, new enrollments, and READINESS jobs. The percent on screen still uses stations that are already done. Catalog edits still change which skills a station covers."
      />
      <Flash error={firstQuery(query.error)} notice={firstQuery(query.notice)} />
      <form action={saveSettings} className={`${panelClass} grid max-w-xl gap-4`}>
        <Field label="Company name"><input className={inputClass} name="companyName" required minLength={2} maxLength={60} defaultValue={companyName} /></Field>
        <Field label="Support email"><input className={inputClass} name="supportEmail" type="email" required defaultValue={supportEmail} /></Field>
        <Field label="Cohort name"><input className={inputClass} name="cohortName" required minLength={2} maxLength={80} defaultValue={cohortName} /></Field>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="pathEnabled" value="yes" defaultChecked={pathFlag === "true"} />
          pathEnabled
        </label>
        <SubmitButton label="Save settings" />
      </form>
    </div>
  );
}
