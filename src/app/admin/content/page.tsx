import { SubmitButton } from "@/components/submit-button";
import { Field, Flash, PageIntro } from "@/components/ui";
import { inputClass } from "@/components/styles";
import { prisma } from "@/lib/db";
import type { PageQuery } from "@/lib/types";
import { firstQuery } from "@/lib/validators";
import { deletePlan, deleteTestimonial, savePlan, saveTestimonial } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Content" };

export default async function ContentPage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  await requirePermission("content.write");
  const query = await searchParams;
  const [quotes, plans] = await Promise.all([
    prisma.testimonial.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.pricingPlan.findMany({ orderBy: { sortOrder: "asc" } }),
  ]);
  return (
    <div className="grid gap-12">
      <PageIntro kicker="Content" title="Quotes and published prices." lede="Plans do not gate the desk. There is no card checkout." />
      <Flash error={firstQuery(query.error)} notice={firstQuery(query.notice)} />
      <section className="grid gap-6">
        <h2 className="font-display text-2xl">Testimonials</h2>
        {quotes.map((quote) => (
          <form key={quote.id} action={saveTestimonial} className="grid gap-3 border border-line p-4">
            <input type="hidden" name="id" value={quote.id} />
            <Field label="Name"><input className={inputClass} name="name" required defaultValue={quote.name} /></Field>
            <Field label="Role line"><input className={inputClass} name="role" required defaultValue={quote.role} /></Field>
            <Field label="Quote"><textarea className={inputClass} name="quote" required minLength={20} maxLength={400} rows={3} defaultValue={quote.quote} /></Field>
            <Field label="Order"><input className={inputClass} name="sortOrder" defaultValue={quote.sortOrder} /></Field>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="published" value="yes" defaultChecked={quote.published} /> Published</label>
            <SubmitButton label="Save quote" variant="ghost" />
          </form>
        ))}
        {quotes.map((quote) => (
          <form key={`del-${quote.id}`} action={deleteTestimonial} className="flex items-center gap-3 text-sm">
            <input type="hidden" name="id" value={quote.id} />
            <label className="flex items-center gap-2"><input type="checkbox" name="confirm" value="yes" /> Delete {quote.name}</label>
            <SubmitButton label="Delete" variant="danger" />
          </form>
        ))}
        <form action={saveTestimonial} className="grid max-w-xl gap-3">
          <h3 className="font-display text-xl">New quote</h3>
          <Field label="Name"><input className={inputClass} name="name" required minLength={2} /></Field>
          <Field label="Role line"><input className={inputClass} name="role" required minLength={2} /></Field>
          <Field label="Quote"><textarea className={inputClass} name="quote" required minLength={20} rows={3} /></Field>
          <Field label="Order"><input className={inputClass} name="sortOrder" defaultValue={quotes.length + 1} /></Field>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="published" value="yes" defaultChecked /> Published</label>
          <SubmitButton label="Add quote" />
        </form>
      </section>
      <section className="grid gap-6">
        <h2 className="font-display text-2xl">Pricing plans</h2>
        {plans.map((plan) => (
          <form key={plan.id} action={savePlan} className="grid gap-3 border border-line p-4">
            <input type="hidden" name="id" value={plan.id} />
            <Field label="Name"><input className={inputClass} name="name" required defaultValue={plan.name} /></Field>
            <Field label="Price" hint="Digits only, such as 0 or 24."><input className={inputClass} name="price" required defaultValue={plan.price} /></Field>
            <Field label="Period"><input className={inputClass} name="period" required defaultValue={plan.period} /></Field>
            <Field label="Description"><textarea className={inputClass} name="description" required rows={2} defaultValue={plan.description} /></Field>
            <Field label="Features" hint="One per line."><textarea className={inputClass} name="features" required rows={4} defaultValue={plan.features} /></Field>
            <Field label="Order"><input className={inputClass} name="sortOrder" defaultValue={plan.sortOrder} /></Field>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="highlighted" value="yes" defaultChecked={plan.highlighted} /> Highlight</label>
            <SubmitButton label="Save plan" variant="ghost" />
          </form>
        ))}
        {plans.map((plan) => (
          <form key={`del-plan-${plan.id}`} action={deletePlan} className="flex items-center gap-3 text-sm">
            <input type="hidden" name="id" value={plan.id} />
            <label className="flex items-center gap-2"><input type="checkbox" name="confirm" value="yes" /> Delete {plan.name}</label>
            <SubmitButton label="Delete" variant="danger" />
          </form>
        ))}
        <form action={savePlan} className="grid max-w-xl gap-3">
          <h3 className="font-display text-xl">New plan</h3>
          <Field label="Name"><input className={inputClass} name="name" required /></Field>
          <Field label="Price"><input className={inputClass} name="price" required defaultValue="0" /></Field>
          <Field label="Period"><input className={inputClass} name="period" required defaultValue="per month" /></Field>
          <Field label="Description"><textarea className={inputClass} name="description" required rows={2} /></Field>
          <Field label="Features"><textarea className={inputClass} name="features" required rows={4} /></Field>
          <Field label="Order"><input className={inputClass} name="sortOrder" defaultValue={plans.length + 1} /></Field>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="highlighted" value="yes" /> Highlight</label>
          <SubmitButton label="Add plan" />
        </form>
      </section>
    </div>
  );
}
