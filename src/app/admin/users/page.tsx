import Link from "next/link";
import { Flash, Ledger, PageIntro } from "@/components/ui";
import { btnPrimary } from "@/components/styles";
import { prisma } from "@/lib/db";
import type { PageQuery } from "@/lib/types";
import { firstQuery } from "@/lib/validators";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Users" };

export default async function UsersPage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  await requirePermission("users.read");
  const query = await searchParams;
  const users = await prisma.user.findMany({ orderBy: { name: "asc" }, include: { role: true, _count: { select: { enrollments: true } } } });
  return (
    <div>
      <PageIntro kicker="Users" title="Accounts on the cohort." lede="Staff can edit learners and other staff. Staff cannot edit admins, assign the admin role, or delete anyone." />
      <Flash notice={firstQuery(query.notice)} error={firstQuery(query.error)} />
      <p className="mb-4"><Link className={btnPrimary} href="/admin/users/new">New user</Link></p>
      <Ledger columns={["Name", "Email", "Role", "Active", "Trails"]}>
        {users.map((user) => (
          <tr key={user.id}>
            <td><Link href={`/admin/users/${user.id}`}>{user.name}</Link></td>
            <td>{user.email}</td>
            <td>{user.role.name}</td>
            <td>{user.active ? "Yes" : "No"}</td>
            <td>{user._count.enrollments}</td>
          </tr>
        ))}
      </Ledger>
    </div>
  );
}
