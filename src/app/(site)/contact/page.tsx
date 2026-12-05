import { Flash, Field, PageIntro } from "@/components/ui";
import { SubmitButton } from "@/components/submit-button";
import { inputClass } from "@/components/styles";
import { contactAction } from "@/server/auth-actions";
import { firstQuery } from "@/lib/validators";
import type { PageQuery } from "@/lib/types";

export const metadata = { title: "Contact" };

export default async function ContactPage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  const query = await searchParams;
  return (
    <div>
      <PageIntro
        kicker="Contact"
        title="Write the desk."
        lede="The message is stored in Waymark. Nothing is emailed. Imran Ahmed reads portfolio mail at me@imrandev.bd."
      />
      <Flash error={firstQuery(query.error)} notice={firstQuery(query.notice)} />
      <form action={contactAction} className="grid max-w-xl gap-4">
        <Field label="Name"><input className={inputClass} name="name" required minLength={2} maxLength={80} autoComplete="name" /></Field>
        <Field label="Email"><input className={inputClass} name="email" type="email" required maxLength={120} autoComplete="email" /></Field>
        <Field label="Subject"><input className={inputClass} name="subject" required minLength={3} maxLength={120} /></Field>
        <Field label="Message"><textarea className={inputClass} name="message" required minLength={10} maxLength={4000} rows={6} /></Field>
        <SubmitButton label="Send message" pendingLabel="Sending…" />
      </form>
    </div>
  );
}
