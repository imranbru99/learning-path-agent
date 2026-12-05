import Image from "next/image";
import { SubmitButton } from "@/components/submit-button";
import { Field, Flash, PageIntro } from "@/components/ui";
import { inputClass } from "@/components/styles";
import { prisma } from "@/lib/db";
import type { PageQuery } from "@/lib/types";
import { firstQuery } from "@/lib/validators";
import { deleteMedia, saveMedia } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Media" };

export default async function MediaPage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  await requirePermission("content.write");
  const query = await searchParams;
  const assets = await prisma.mediaAsset.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <div className="grid gap-8">
      <PageIntro kicker="Media" title="A register of paths." lede="Waymark stores the path and a note. It does not accept a binary upload, and it does not host video." />
      <Flash error={firstQuery(query.error)} notice={firstQuery(query.notice)} />
      <ul className="grid gap-4 md:grid-cols-3">
        {assets.map((asset) => (
          <li key={asset.id} className="border border-line bg-elev p-4">
            {asset.mime.startsWith("image/") ? (
              <Image src={asset.path} alt={asset.name} width={160} height={80} className="h-20 w-auto" />
            ) : null}
            <h2 className="mt-2 font-semibold">{asset.name}</h2>
            <p className="text-sm">{asset.path}</p>
            <p className="text-sm text-muted">{asset.mime}</p>
            <p className="mt-2 text-sm">{asset.note}</p>
            <form action={deleteMedia} className="mt-3 grid gap-2">
              <input type="hidden" name="id" value={asset.id} />
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="confirm" value="yes" /> Remove the register row</label>
              <SubmitButton label="Remove" variant="danger" />
            </form>
          </li>
        ))}
      </ul>
      <form action={saveMedia} className="grid max-w-xl gap-3">
        <h2 className="font-display text-2xl">Add a path</h2>
        <Field label="Name"><input className={inputClass} name="name" required minLength={2} maxLength={80} /></Field>
        <Field label="Path" hint="Must look like /media/blaze.svg"><input className={inputClass} name="path" required placeholder="/media/blaze.svg" /></Field>
        <Field label="Mime"><input className={inputClass} name="mime" required defaultValue="image/svg+xml" /></Field>
        <Field label="Note"><input className={inputClass} name="note" maxLength={200} /></Field>
        <SubmitButton label="Register path" />
      </form>
    </div>
  );
}
