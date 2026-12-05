import Image from "next/image";
import Link from "next/link";
import { JsonLd } from "@/components/json-ld";
import { PercentMark } from "@/components/ui";
import { panelClass, btnPrimary } from "@/components/styles";
import { featureLines } from "@/lib/format";
import { prisma } from "@/lib/db";
import { sampleReadiness } from "@/lib/readiness";
import { publicBrand } from "@/lib/settings";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [brand, sample, posts, plans, quotes] = await Promise.all([
    publicBrand(),
    sampleReadiness().catch(() => null),
    prisma.blogPost.findMany({ where: { published: true }, orderBy: { publishedAt: "desc" }, take: 3 }),
    prisma.pricingPlan.findMany({ orderBy: { sortOrder: "asc" }, take: 3 }),
    prisma.testimonial.findMany({ where: { published: true }, orderBy: { sortOrder: "asc" }, take: 3 }),
  ]);

  return (
    <div className="grid gap-14">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "SoftwareApplication",
          name: brand.companyName,
          applicationCategory: "EducationalApplication",
          description: "Tracks a target role, ordered stations, and a readiness fraction from covered required skills.",
          offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        }}
      />
      <section className="grid items-stretch gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="bg-charcoal px-6 py-10 text-on-charcoal">
          <p className="text-xs uppercase tracking-[0.2em] text-gold">{brand.cohortName}</p>
          <h1 className="mt-3 max-w-xl font-display text-5xl leading-tight">Name the role. Walk the stations. See the skills still missing.</h1>
          <p className="mt-4 max-w-xl leading-7 text-on-charcoal/90">
            {brand.companyName} keeps a target role, the skills that role requires, and the stations that teach those skills. Marking a station done covers the linked skills. Readiness is covered required skills divided by required skills.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link className={btnPrimary} href="/method">Read the method</Link>
            <Link className="inline-flex min-h-11 items-center border border-gold px-4 text-sm font-semibold text-gold" href="/register">Open a desk</Link>
          </div>
        </div>
        <div className="grid content-between gap-4">
          <Image src="/media/blaze.svg" alt="Gold diamond blaze on charcoal" width={96} height={96} />
          {sample ? (
            <div>
              <PercentMark covered={sample.coveredCount} required={sample.requiredCount} percent={sample.percent} />
              <p className="mt-3 text-sm text-muted">
                Seeded trail for {sample.learnerName} on {sample.roleName}. Gaps: {sample.gaps.map((gap) => gap.name).join(", ") || "none"}.
              </p>
            </div>
          ) : (
            <p className={panelClass}>No sample trail is stored yet. Seed the database to see a real fraction.</p>
          )}
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {[
          ["1", "Order the stations", "A trail is a sequence. The first station opens. The next stays locked until the one before it is done."],
          ["2", "Cover skills by finishing", "A station lists the skills it teaches. Those skills count as covered only after the station is marked done."],
          ["3", "Read the gap list", "Missing required skills are named. The percent is the rounded share of required skills that are already covered."],
        ].map(([index, title, copy]) => (
          <article key={index} className={panelClass}>
            <p className="font-display text-3xl text-gold">{index}</p>
            <h2 className="mt-2 font-display text-2xl">{title}</h2>
            <p className="mt-2 text-sm leading-6 text-muted">{copy}</p>
          </article>
        ))}
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {quotes.map((quote) => (
          <blockquote key={quote.id} className={panelClass}>
            <p className="leading-7">“{quote.quote}”</p>
            <footer className="mt-3 text-sm font-semibold">{quote.name}<span className="font-normal text-muted"> · {quote.role}</span></footer>
          </blockquote>
        ))}
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {plans.map((plan) => (
          <article key={plan.id} className={plan.highlighted ? "border-t-4 border-gold bg-charcoal p-5 text-on-charcoal" : panelClass}>
            <h2 className="font-display text-2xl">{plan.name}</h2>
            <p className="mt-2 font-display text-4xl text-gold">USD {plan.price}</p>
            <p className="text-sm">{plan.period}</p>
            <p className="mt-3 text-sm leading-6">{plan.description}</p>
            <ul className="mt-3 grid gap-1 text-sm">
              {featureLines(plan.features).map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </article>
        ))}
      </section>
      <p className="text-sm text-muted">Prices are published figures. Waymark does not take cards, and every signed-in learner uses the same desk. <Link href="/pricing">Pricing notes</Link>.</p>

      <section>
        <h2 className="font-display text-3xl">Field notes</h2>
        <ul className="mt-4 grid gap-3">
          {posts.map((post) => (
            <li key={post.id}>
              <Link href={`/journal/${post.slug}`} className="font-semibold">{post.title}</Link>
              <p className="text-sm text-muted">{post.excerpt}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
