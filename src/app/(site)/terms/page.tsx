import { PageIntro, Paragraphs } from "@/components/ui";

export const metadata = { title: "Terms" };

export default function TermsPage() {
  return (
    <article>
      <PageIntro kicker="Terms" title="How this desk is allowed to be used." />
      <Paragraphs
        text={`Waymark is a learning record. Marking a station done means the linked skills count as covered inside this app. It is not a certificate, a job offer, or proof you can do the work outside the reading.

Published prices are display only. There is no checkout. Every account gets the same desk.

Do not put secrets into station notes or contact messages. The cohort can read them. pathEnabled can freeze new progress. Existing done stations still count in the fraction.

The sample accounts are for the Harbor cohort demo. Replace them before any real cohort uses the file.`}
      />
    </article>
  );
}
