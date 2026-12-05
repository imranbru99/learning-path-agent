import Link from "next/link";
import { PageIntro } from "@/components/ui";
import { formatWhen } from "@/lib/format";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";
export const metadata = { title: "Journal" };

export default async function JournalPage() {
  const posts = await prisma.blogPost.findMany({ where: { published: true }, orderBy: { publishedAt: "desc" } });
  return (
    <div>
      <PageIntro
        kicker="Journal"
        title="Field notes about the fraction."
        lede="These articles explain the product. They are not stations, and reading them does not cover a skill."
      />
      <ul className="grid gap-6">
        {posts.map((post) => (
          <li key={post.id} className="border-t border-line pt-4">
            <p className="text-xs uppercase tracking-wide text-muted">{formatWhen(post.publishedAt)} · {post.authorName}</p>
            <h2 className="mt-1 font-display text-3xl"><Link href={`/journal/${post.slug}`}>{post.title}</Link></h2>
            <p className="mt-2 max-w-3xl text-muted">{post.excerpt}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
