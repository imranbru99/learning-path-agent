import { PageIntro } from "@/components/ui";
import { panelClass } from "@/components/styles";
import { featureLines } from "@/lib/format";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";
export const metadata = { title: "Pricing" };

export default async function PricingPage() {
  const plans = await prisma.pricingPlan.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <div>
      <PageIntro
        kicker="Pricing"
        title="Published prices. No checkout."
        lede="These figures are stored in the ledger so the public page and the admin editor share one list. Signing up does not charge a card, and the desk does not lock features by plan."
      />
      <div className="grid gap-4 md:grid-cols-3">
        {plans.map((plan) => (
          <article key={plan.id} className={plan.highlighted ? "bg-charcoal p-5 text-on-charcoal" : panelClass}>
            <h2 className="font-display text-3xl">{plan.name}</h2>
            <p className="mt-2 font-display text-5xl text-gold">USD {plan.price}</p>
            <p className="text-sm">{plan.period}</p>
            <p className="mt-3 text-sm leading-6">{plan.description}</p>
            <ul className="mt-4 grid gap-2 text-sm">
              {featureLines(plan.features).map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </div>
  );
}
