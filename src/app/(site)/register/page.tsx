import Link from "next/link";
import { Flash, Field, PageIntro } from "@/components/ui";
import { SubmitButton } from "@/components/submit-button";
import { inputClass } from "@/components/styles";
import { registerAction } from "@/server/auth-actions";
import { firstQuery } from "@/lib/validators";
import type { PageQuery } from "@/lib/types";

export const metadata = { title: "Register" };

export default async function RegisterPage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  const query = await searchParams;
  return (
    <div className="mx-auto max-w-md">
      <PageIntro kicker="Register" title="Start with an empty desk." lede="New accounts are learners. Enroll in a published target role after you sign in. The first station opens. The rest stay locked." />
      <Flash error={firstQuery(query.error)} />
      <form action={registerAction} className="grid gap-4">
        <Field label="Name"><input className={inputClass} name="name" required minLength={2} maxLength={80} autoComplete="name" /></Field>
        <Field label="Email"><input className={inputClass} name="email" type="email" required maxLength={120} autoComplete="email" /></Field>
        <Field label="Password"><input className={inputClass} name="password" type="password" required minLength={8} maxLength={72} autoComplete="new-password" /></Field>
        <Field label="Confirm password"><input className={inputClass} name="confirm" type="password" required minLength={8} maxLength={72} autoComplete="new-password" /></Field>
        <SubmitButton label="Create account" />
      </form>
      <p className="mt-4 text-sm">Already registered? <Link href="/login">Sign in</Link>.</p>
    </div>
  );
}
