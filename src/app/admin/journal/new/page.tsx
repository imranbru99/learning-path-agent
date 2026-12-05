import { BlogForm } from "@/components/blog-form";
import { Flash, PageIntro } from "@/components/ui";
import type { PageQuery } from "@/lib/types";
import { firstQuery } from "@/lib/validators";
import { requirePermission } from "@/server/session";

export const metadata = { title: "New journal note" };

export default async function NewJournalPage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  const actor = await requirePermission("blog.write");
  const query = await searchParams;
  return (
    <div>
      <PageIntro kicker="Journal" title="Write a field note." />
      <Flash error={firstQuery(query.error)} />
      <BlogForm post={{ id: "", title: "", slug: "", excerpt: "", content: "", authorName: actor.name, published: false }} />
    </div>
  );
}
