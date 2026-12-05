import Link from "next/link";
import { Flash, Field, PageIntro } from "@/components/ui";
import { SubmitButton } from "@/components/submit-button";
import { inputClass } from "@/components/styles";
import { loginAction } from "@/server/auth-actions";
import { firstQuery, safeNext } from "@/lib/validators";
import type { PageQuery } from "@/lib/types";

export const metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  const query = await searchParams;
  const nextPath = safeNext(firstQuery(query.next) || "/desk");
  return (
    <div className="mx-auto max-w-md">
      <PageIntro kicker="Sign in" title="Open your trail." lede="Admins and staff land in the ledger. Learners land on the desk." />
      <Flash error={firstQuery(query.error)} notice={firstQuery(query.notice)} />
      <form action={loginAction} className="grid gap-4 bg-charcoal p-6 text-on-charcoal">
        <input type="hidden" name="next" value={nextPath} />
        <Field label="Email"><input className={inputClass} name="email" type="email" required autoComplete="username" /></Field>
        <Field label="Password"><input className={inputClass} name="password" type="password" required autoComplete="current-password" /></Field>
        <SubmitButton label="Sign in" variant="gold" pendingLabel="Signing in…" />
      </form>
      <p className="mt-4 text-sm">No account yet? <Link href="/register">Register as a learner</Link>.</p>
      <p className="mt-2 text-sm text-muted">Seeded: admin@waymark.test, staff@waymark.test, user@waymark.test.</p>
    </div>
  );
}
