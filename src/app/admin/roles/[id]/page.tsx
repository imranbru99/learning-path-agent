import { notFound } from "next/navigation";
import { SubmitButton } from "@/components/submit-button";
import { Field, Flash, PageIntro } from "@/components/ui";
import { inputClass } from "@/components/styles";
import { prisma } from "@/lib/db";
import { STAFF_EXCLUDED } from "@/lib/permissions";
import type { PageQuery } from "@/lib/types";
import { firstQuery } from "@/lib/validators";
import { saveRole } from "@/server/admin-actions";
import { requireLedger } from "@/server/session";

export const dynamic = "force-dynamic";

export default async function RoleEditPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<PageQuery>;
}) {
  const actor = await requireLedger();
  const { id } = await params;
  const query = await searchParams;
  const role = await prisma.role.findUnique({
    where: { id },
    include: { permissions: true },
  });
  if (!role) notFound();
  const permissions = await prisma.permission.findMany({ orderBy: { key: "asc" } });
  const held = new Set(role.permissions.map((row) => row.permissionId));
  const canEdit = actor.role === "ADMIN";
  return (
    <div>
      <PageIntro
        kicker="Access role"
        title={role.name}
        lede={role.name === "ADMIN" ? "The admin role always passes permission checks, so the ledger cannot lock itself out. The boxes show what is stored." : role.description}
      />
      <Flash error={firstQuery(query.error)} notice={firstQuery(query.notice)} />
      {canEdit ? (
        <form action={saveRole} className="grid max-w-2xl gap-4">
          <input type="hidden" name="id" value={role.id} />
          <Field label="Description"><textarea className={inputClass} name="description" required minLength={8} maxLength={400} rows={3} defaultValue={role.description} /></Field>
          <fieldset className="grid gap-2">
            <legend className="text-sm font-semibold">Permissions</legend>
            {permissions.map((permission) => {
              const blocked = role.name === "STAFF" && (STAFF_EXCLUDED as readonly string[]).includes(permission.key);
              return (
                <label key={permission.id} className="grid grid-cols-[auto_1fr] gap-x-2 text-sm">
                  <input type="checkbox" name="permission" value={permission.id} defaultChecked={held.has(permission.id)} disabled={blocked} />
                  <span>
                    <span className="font-semibold">{permission.name}</span>
                    <span className="block text-muted">{permission.description}</span>
                    {blocked ? <span className="block text-muted">Staff cannot hold this.</span> : null}
                  </span>
                </label>
              );
            })}
          </fieldset>
          <SubmitButton label="Save permissions" />
        </form>
      ) : (
        <ul className="grid gap-3">
          {permissions.filter((permission) => held.has(permission.id)).map((permission) => (
            <li key={permission.id}>
              <p className="font-semibold">{permission.name}</p>
              <p className="text-sm text-muted">{permission.description}</p>
            </li>
          ))}
          <p className="text-sm">Staff can view this list. Saving is refused.</p>
        </ul>
      )}
    </div>
  );
}
