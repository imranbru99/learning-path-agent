import { UserForm } from "@/components/user-form";
import { Flash, PageIntro } from "@/components/ui";
import type { PageQuery } from "@/lib/types";
import { firstQuery } from "@/lib/validators";
import { requirePermission } from "@/server/session";

export const metadata = { title: "New user" };

export default async function NewUserPage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  const actor = await requirePermission("users.write");
  const query = await searchParams;
  return (
    <div>
      <PageIntro kicker="Users" title="Create an account." />
      <Flash error={firstQuery(query.error)} />
      <UserForm actorRole={actor.role} />
    </div>
  );
}
