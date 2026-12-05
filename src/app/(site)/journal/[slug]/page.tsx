import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/json-ld";
import { Paragraphs } from "@/components/ui";
import { formatWhen } from "@/lib/format";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = await prisma.blogPost.findFirst({ where: { slug, published: true } });
  if (!post) return { title: "Journal" };
  return { title: post.title, description: post.excerpt };
}

export default async function JournalArticle({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await prisma.blogPost.findFirst({ where: { slug, published: true } });
  if (!post) notFound();
  return (
    <article>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: post.title,
          datePublished: post.publishedAt.toISOString(),
          author: { "@type": "Person", name: post.authorName },
          description: post.excerpt,
        }}
      />
      <p className="text-xs uppercase tracking-[0.16em] text-muted">{formatWhen(post.publishedAt)} · {post.authorName}</p>
      <h1 className="mt-2 font-display text-4xl leading-tight">{post.title}</h1>
      <p className="mt-3 max-w-3xl text-muted">{post.excerpt}</p>
      <div className="mt-6">
        <Paragraphs text={post.content} />
      </div>
    </article>
  );
}
