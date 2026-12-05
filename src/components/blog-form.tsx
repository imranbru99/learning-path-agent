import { SubmitButton } from "@/components/submit-button";
import { Field } from "@/components/ui";
import { inputClass } from "@/components/styles";
import { deleteBlog, saveBlog } from "@/server/admin-actions";

export function BlogForm({
  post,
}: {
  post?: { id: string; title: string; slug: string; excerpt: string; content: string; authorName: string; published: boolean };
}) {
  return (
    <form action={saveBlog} className="grid max-w-2xl gap-4">
      {post ? <input type="hidden" name="id" value={post.id} /> : null}
      <Field label="Title"><input className={inputClass} name="title" required minLength={2} maxLength={140} defaultValue={post?.title ?? ""} /></Field>
      <Field label="Slug"><input className={inputClass} name="slug" defaultValue={post?.slug ?? ""} maxLength={80} /></Field>
      <Field label="Excerpt"><textarea className={inputClass} name="excerpt" required minLength={20} maxLength={280} rows={3} defaultValue={post?.excerpt ?? ""} /></Field>
      <Field label="Body" hint="Separate paragraphs with a blank line. This journal is not a learning station."><textarea className={inputClass} name="content" required minLength={40} maxLength={12000} rows={12} defaultValue={post?.content ?? ""} /></Field>
      <Field label="Author name"><input className={inputClass} name="authorName" required minLength={2} maxLength={80} defaultValue={post?.authorName ?? ""} /></Field>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="published" value="yes" defaultChecked={post?.published ?? false} />
        Published
      </label>
      <SubmitButton label={post ? "Save note" : "Create note"} />
    </form>
  );
}

export function DeleteBlogForm({ id }: { id: string }) {
  return (
    <form action={deleteBlog} className="mt-8 grid max-w-xl gap-3 border border-line p-4">
      <input type="hidden" name="id" value={id} />
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="confirm" value="yes" /> Confirm delete</label>
      <SubmitButton label="Delete note" variant="danger" />
    </form>
  );
}
