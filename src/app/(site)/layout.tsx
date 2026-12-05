import { SiteFooter, SiteHeader } from "@/components/site-frame";
import { publicBrand } from "@/lib/settings";

export const dynamic = "force-dynamic";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  let company = "Waymark";
  let email = "desk@waymark.test";
  try {
    const brand = await publicBrand();
    company = brand.companyName;
    email = brand.supportEmail;
  } catch {
    company = "Waymark";
  }
  return (
    <>
      <SiteHeader />
      <main id="main" className="mx-auto min-h-[60vh] max-w-6xl px-6 py-10">
        {children}
      </main>
      <SiteFooter company={company} email={email} />
    </>
  );
}
