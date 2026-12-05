import Link from "next/link";
import { Flash, Ledger, PageIntro } from "@/components/ui";
import { btnPrimary } from "@/components/styles";
import { formatWhen } from "@/lib/format";
import { prisma } from "@/lib/db";
import type { PageQuery } from "@/lib/types";
import { firstQuery } from "@/lib/validators";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Journal" };

export default async function AdminJournalPage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  await requirePermission("blog.write");
  const query = await searchParams;
  const posts = await prisma.blogPost.findMany({ orderBy: { updatedAt: "desc" } });
  return (
    <div>
      <PageIntro kicker="Journal" title="Field notes for the public site." lede="These are not learning stations. Publishing one does not cover a skill." />
      <Flash notice={firstQuery(query.notice)} error={firstQuery(query.error)} />
      <p className="mb-4"><Link className={btnPrimary} href="/admin/journal/new">New note</Link></p>
      <Ledger columns={["Title", "Published", "Author", "Updated"]}>
        {posts.map((post) => (
          <tr key={post.id}>
            <td><Link href={`/admin/journal/${post.id}`}>{post.title}</Link></td>
            <td>{post.published ? "Yes" : "Draft"}</td>
            <td>{post.authorName}</td>
            <td>{formatWhen(post.updatedAt)}</td>
          </tr>
        ))}
      </Ledger>
    </div>
  );
}
