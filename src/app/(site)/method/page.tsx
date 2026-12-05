import Link from "next/link";
import { PageIntro, Paragraphs, PercentMark } from "@/components/ui";
import { panelClass } from "@/components/styles";
import { sampleReadiness } from "@/lib/readiness";
import { pathEnabled } from "@/lib/settings";

export const dynamic = "force-dynamic";
export const metadata = { title: "Method" };

export default async function MethodPage() {
  const [sample, pathOn] = await Promise.all([sampleReadiness().catch(() => null), pathEnabled().catch(() => true)]);
  return (
    <article className="grid gap-8">
      <PageIntro
        kicker="Method"
        title="Readiness is a fraction of required skills."
        lede="A skill counts as covered when at least one done station on that enrollment links it. Optional skills are ignored. Hours on a station are reading time, not weight."
      />
      <div className={panelClass}>
        <Paragraphs
          text={`Take the required skills on the target role, in the order the ledger stores them. Look at the learner's stations. If a station is marked done, every skill linked to that station is covered. A skill linked only to locked or open stations stays on the gap list.

The percent is the nearest whole number of covered required skills divided by required skills, times 100. If the role has no required skills, the percent stays 0. Waymark does not invent a score from hours, quizzes, or a hidden model.

A gap is either ahead, meaning a station still teaches it, or unmapped, meaning no station on the role links it. The gap list prints the skill names.`}
        />
      </div>
      {sample ? (
        <div className="grid gap-4 lg:grid-cols-[16rem_1fr]">
          <PercentMark covered={sample.coveredCount} required={sample.requiredCount} percent={sample.percent} />
          <div>
            <h2 className="font-display text-2xl">Worked trail: {sample.roleName}</h2>
            <p className="mt-2 text-sm text-muted">{sample.learnerName} is the seeded learner. The figure above is computed from stored station statuses, not typed in as a marketing number.</p>
            <ul className="mt-4 grid gap-2 text-sm">
              {sample.stations.map((station) => (
                <li key={station.id}>
                  {station.position}. {station.title} — {station.status}. Covers required: {station.coversRequired.join(", ") || "none"}.
                </li>
              ))}
            </ul>
          </div>
        </div>
      ) : null}
      <p className={panelClass}>
        pathEnabled is {pathOn ? "true" : "false"}. When it is false, learners cannot mark a station done, new enrollments are refused, and READINESS jobs fail. The fraction on screen still uses stations that were already done. <Link href="/atlas">See the atlas</Link>.
      </p>
    </article>
  );
}
