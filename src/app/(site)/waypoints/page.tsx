import Link from "next/link";
import { PageIntro } from "@/components/ui";
import { panelClass } from "@/components/styles";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";
export const metadata = { title: "Waypoints" };

export default async function WaypointsPage() {
  const roles = await prisma.targetRole.findMany({
    where: { published: true },
    orderBy: { name: "asc" },
    include: { _count: { select: { modules: true, roleSkills: true } } },
  });
  return (
    <div>
      <PageIntro
        kicker="Waypoints"
        title="Published target roles."
        lede="Each card is a destination. The atlas shows the stations. Enrolling happens after you sign in."
      />
      <ul className="grid gap-4 md:grid-cols-2">
        {roles.map((role) => (
          <li key={role.id} className={panelClass}>
            <h2 className="font-display text-2xl">{role.name}</h2>
            <p className="mt-2 text-sm leading-6 text-muted">{role.summary}</p>
            <p className="mt-3 text-sm">{role._count.roleSkills} skill links · {role._count.modules} stations · {role.horizon}</p>
            <p className="mt-3"><Link href={`/atlas#${role.slug}`}>Open on the atlas</Link></p>
          </li>
        ))}
      </ul>
    </div>
  );
}
