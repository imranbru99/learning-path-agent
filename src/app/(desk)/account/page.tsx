import { SubmitButton } from "@/components/submit-button";
import { Field, Flash, PageIntro } from "@/components/ui";
import { inputClass, panelClass } from "@/components/styles";
import type { PageQuery } from "@/lib/types";
import { firstQuery } from "@/lib/validators";
import { savePassword, savePreferences } from "@/server/account-actions";
import { requireUser } from "@/server/session";

export const metadata = { title: "Account" };

export default async function AccountPage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  const query = await searchParams;
  const user = await requireUser();
  return (
    <div className="grid gap-8">
      <PageIntro kicker="Account" title="Password and notices." lede="Turning notices off skips the in-app message. The fraction on the desk still updates when a station is marked done." />
      <Flash error={firstQuery(query.error)} notice={firstQuery(query.notice)} />
      <form action={savePreferences} className={`${panelClass} grid max-w-xl gap-4`}>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="notifyOnReady" value="yes" defaultChecked={user.notifyOnReady} />
          Write a notice when a station is marked done or a READINESS job records the fraction
        </label>
        <SubmitButton label="Save preference" variant="ghost" />
      </form>
      <form action={savePassword} className="grid max-w-xl gap-4">
        <Field label="Current password"><input className={inputClass} name="current" type="password" required autoComplete="current-password" /></Field>
        <Field label="New password"><input className={inputClass} name="password" type="password" required minLength={8} maxLength={72} autoComplete="new-password" /></Field>
        <Field label="Confirm new password"><input className={inputClass} name="confirm" type="password" required minLength={8} maxLength={72} autoComplete="new-password" /></Field>
        <SubmitButton label="Change password" />
      </form>
    </div>
  );
}
