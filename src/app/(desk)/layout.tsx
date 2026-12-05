import { DeskFrame } from "@/components/desk-frame";
import { requireUser } from "@/server/session";

export const dynamic = "force-dynamic";
export const metadata = { robots: { index: false, follow: false } };

export default async function DeskLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  return (
    <DeskFrame user={user}>
      <main id="main">{children}</main>
    </DeskFrame>
  );
}
