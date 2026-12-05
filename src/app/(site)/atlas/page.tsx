import { PageIntro } from "@/components/ui";
import { panelClass } from "@/components/styles";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";
export const metadata = { title: "Atlas" };

export default async function AtlasPage() {
  const roles = await prisma.targetRole.findMany({
    where: { published: true },
    orderBy: { name: "asc" },
    include: {
      roleSkills: { include: { skill: true }, orderBy: { sortOrder: "asc" } },
      modules: { orderBy: { position: "asc" }, include: { moduleSkills: { include: { skill: true } } } },
    },
  });
  return (
    <div className="grid gap-10">
      <PageIntro
        kicker="Atlas"
        title="Which station covers which skill."
        lede="Published target roles only. Progress stays on a learner's desk. This map shows the links a done station would cover."
      />
      {roles.map((role) => (
        <section key={role.id} id={role.slug} className="grid gap-4">
          <header>
            <h2 className="font-display text-3xl">{role.name}</h2>
            <p className="mt-2 max-w-3xl text-muted">{role.summary}</p>
            <p className="mt-1 text-sm">Horizon {role.horizon}. Required skills: {role.roleSkills.filter((link) => link.required).length}.</p>
          </header>
          <ol className="trail">
            {role.modules.map((mod) => (
              <li key={mod.id} className={panelClass}>
                <p className="text-xs font-semibold uppercase tracking-wide text-muted">Station {mod.position} · {mod.hours} h reading</p>
                <h3 className="font-display text-2xl">{mod.title}</h3>
                <p className="mt-2 text-sm leading-6">{mod.summary}</p>
                <p className="mt-2 text-sm">Covers: {mod.moduleSkills.map((link) => link.skill.name).join(", ") || "no skills linked"}.</p>
              </li>
            ))}
          </ol>
          <p className="text-sm">
            Required: {role.roleSkills.filter((link) => link.required).map((link) => link.skill.name).join(", ") || "none"}.
            {" "}
            Optional, not in the fraction: {role.roleSkills.filter((link) => !link.required).map((link) => link.skill.name).join(", ") || "none"}.
          </p>
        </section>
      ))}
    </div>
  );
}
