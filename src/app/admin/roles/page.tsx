import Link from "next/link";
import { PageIntro, Ledger } from "@/components/ui";
import { can } from "@/lib/permissions";
import { prisma } from "@/lib/db";
import { requireLedger } from "@/server/session";

export const metadata = { title: "Access roles" };

export default async function RolesPage() {
  const actor = await requireLedger();
  const roles = await prisma.role.findMany({ orderBy: { name: "asc" }, include: { _count: { select: { permissions: true, users: true } } } });
  return (
    <div>
      <PageIntro
        kicker="Access roles"
        title="Three fixed roles."
        lede="Names stay ADMIN, STAFF, and USER so sign-in routing stays predictable. Admins edit the permission set. Staff can read this page and cannot save it. Staff cannot hold users.delete or roles.write."
      />
      <Ledger columns={["Role", "People", "Permissions", ""]}>
        {roles.map((role) => (
          <tr key={role.id}>
            <td>{role.name}</td>
            <td>{role._count.users}</td>
            <td>{role._count.permissions}</td>
            <td><Link href={`/admin/roles/${role.id}`}>{can(actor, "roles.write") ? "Edit" : "View"}</Link></td>
          </tr>
        ))}
      </Ledger>
    </div>
  );
}
