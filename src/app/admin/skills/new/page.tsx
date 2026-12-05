import { SkillForm } from "@/components/catalog-forms";
import { Flash, PageIntro } from "@/components/ui";
import type { PageQuery } from "@/lib/types";
import { firstQuery } from "@/lib/validators";
import { requirePermission } from "@/server/session";

export const metadata = { title: "New skill" };

export default async function NewSkillPage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  await requirePermission("path.write.all");
  const query = await searchParams;
  return (
    <div>
      <PageIntro kicker="Skills" title="Name a skill a role can require." />
      <Flash error={firstQuery(query.error)} />
      <SkillForm />
    </div>
  );
}
