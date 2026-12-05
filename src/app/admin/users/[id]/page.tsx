import { notFound } from "next/navigation";
import { DeleteUserForm, UserForm } from "@/components/user-form";
import { Flash, PageIntro } from "@/components/ui";
import { prisma } from "@/lib/db";
import { can } from "@/lib/permissions";
import type { PageQuery } from "@/lib/types";
import { firstQuery } from "@/lib/validators";
import { requirePermission } from "@/server/session";

export const dynamic = "force-dynamic";

export default async function UserEditPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<PageQuery>;
}) {
  const actor = await requirePermission("users.write");
  const { id } = await params;
  const query = await searchParams;
  const user = await prisma.user.findUnique({ where: { id }, include: { role: true } });
  if (!user) notFound();
  const locked = actor.role !== "ADMIN" && user.role.name === "ADMIN";
  return (
    <div>
      <PageIntro kicker={user.role.name} title={user.name} lede={user.email} />
      <Flash error={firstQuery(query.error)} notice={firstQuery(query.notice)} />
      {locked ? (
        <p className="border-l-4 border-gold bg-soft px-4 py-3">Staff cannot change an admin account.</p>
      ) : (
        <UserForm
          actorRole={actor.role}
          user={{
            id: user.id,
            name: user.name,
            email: user.email,
            phone: user.phone,
            address: user.address,
            aimNote: user.aimNote,
            notifyOnReady: user.notifyOnReady,
            active: user.active,
            roleName: user.role.name,
          }}
        />
      )}
      {actor.role === "ADMIN" && can(actor, "users.delete") && actor.id !== user.id ? <DeleteUserForm id={user.id} /> : null}
    </div>
  );
}
