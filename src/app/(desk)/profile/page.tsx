import { SubmitButton } from "@/components/submit-button";
import { Field, Flash, PageIntro } from "@/components/ui";
import { inputClass } from "@/components/styles";
import type { PageQuery } from "@/lib/types";
import { firstQuery } from "@/lib/validators";
import { saveProfile } from "@/server/account-actions";
import { requireUser } from "@/server/session";

export const metadata = { title: "Profile" };

export default async function ProfilePage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  const query = await searchParams;
  const user = await requireUser();
  return (
    <div>
      <PageIntro kicker="Profile" title={user.name} lede="This is the name that appears on readiness sentences." />
      <Flash notice={firstQuery(query.notice)} error={firstQuery(query.error)} />
      <form action={saveProfile} className="grid max-w-xl gap-4">
        <Field label="Name"><input className={inputClass} name="name" required minLength={2} maxLength={80} defaultValue={user.name} /></Field>
        <Field label="Phone"><input className={inputClass} name="phone" defaultValue={user.phone} maxLength={30} /></Field>
        <Field label="Address"><input className={inputClass} name="address" defaultValue={user.address} maxLength={160} /></Field>
        <Field label="Aim note" hint="What you are walking toward."><input className={inputClass} name="aimNote" defaultValue={user.aimNote} maxLength={180} /></Field>
        <p className="text-sm text-muted">{user.email} · {user.role}</p>
        <SubmitButton label="Save profile" />
      </form>
    </div>
  );
}
