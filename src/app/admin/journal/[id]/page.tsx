import { notFound } from "next/navigation";
import { BlogForm, DeleteBlogForm } from "@/components/blog-form";
import { Flash, PageIntro } from "@/components/ui";
import { prisma } from "@/lib/db";
import type { PageQuery } from "@/lib/types";
import { firstQuery } from "@/lib/validators";
import { requirePermission } from "@/server/session";

export const dynamic = "force-dynamic";

export default async function JournalEditPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<PageQuery>;
}) {
  await requirePermission("blog.write");
  const { id } = await params;
  const query = await searchParams;
  const post = await prisma.blogPost.findUnique({ where: { id } });
  if (!post) notFound();
  return (
    <div>
      <PageIntro kicker="Journal" title={post.title} />
      <Flash error={firstQuery(query.error)} notice={firstQuery(query.notice)} />
      <BlogForm post={post} />
      <DeleteBlogForm id={post.id} />
    </div>
  );
}
