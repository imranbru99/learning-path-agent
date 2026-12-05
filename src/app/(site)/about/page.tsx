import Image from "next/image";
import { PageIntro, Paragraphs } from "@/components/ui";
import { publicBrand } from "@/lib/settings";

export const dynamic = "force-dynamic";
export const metadata = { title: "About" };

export default async function AboutPage() {
  const brand = await publicBrand();
  return (
    <article className="grid gap-8">
      <PageIntro
        kicker="About"
        title={`${brand.companyName} is a field book, not a video library.`}
        lede={`${brand.cohortName} uses it to see whether a learner's finished stations actually cover the skills a role asks for.`}
      />
      <div className="grid gap-6 md:grid-cols-[160px_1fr] md:items-start">
        <Image src="/media/margin.svg" alt="Paper page with a gold margin line" width={240} height={80} />
        <Paragraphs
          text={`A learner picks a target role. The role names required skills. Stations sit in order and each station names the skills it teaches. The desk opens the first station and locks the rest. When a station is marked done, those skills become covered. Skills with no done station stay on the gap list, by name.

Waymark refuses three shortcuts. It does not host video. It does not embed a player. It does not print a percent that is not covered required skills divided by required skills.

The journal, pricing, and testimonials are the public site. They are not stations on a learner's trail. Staff can run the cohort. Staff cannot edit access roles and cannot delete users. Admins can.`}
        />
      </div>
      <p className="text-sm text-muted">Built by Imran Ahmed · me@imrandev.bd · https://github.com/imranbru99</p>
    </article>
  );
}
