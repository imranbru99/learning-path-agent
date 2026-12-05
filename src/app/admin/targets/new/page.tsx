import { TargetForm } from "@/components/catalog-forms";
import { Flash, PageIntro } from "@/components/ui";
import type { PageQuery } from "@/lib/types";
import { firstQuery } from "@/lib/validators";
import { requirePermission } from "@/server/session";

export const metadata = { title: "New target role" };

export default async function NewTargetPage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  await requirePermission("path.write.all");
  const query = await searchParams;
  return (
    <div>
      <PageIntro kicker="Target roles" title="New destination." lede="Add required skills on the next page. The percent ignores skills until they are marked required." />
      <Flash error={firstQuery(query.error)} />
      <TargetForm />
    </div>
  );
}
