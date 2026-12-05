import { PageIntro, Paragraphs } from "@/components/ui";

export const metadata = { title: "Privacy" };

export default function PrivacyPage() {
  return (
    <article>
      <PageIntro kicker="Privacy" title="What Waymark stores." />
      <Paragraphs
        text={`Passwords are hashed with bcrypt. The session is an httpOnly cookie signed with jose. It lasts seven days. Waymark does not send email, and it does not call a payment service.

Contact messages, station notes, and readiness notices stay in the SQLite file. The public home page shows the seeded learner's readiness so the fraction can be checked against the method. That record is demo data, not a customer directory.

Staff can read enrollments. Staff cannot delete users. Admins can. You can change your name, phone, address, aim note, and notice preference on the desk.`}
      />
    </article>
  );
}
