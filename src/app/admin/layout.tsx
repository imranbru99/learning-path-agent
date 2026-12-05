import { AdminFrame } from "@/components/admin-frame";
import { requireLedger } from "@/server/session";

export const dynamic = "force-dynamic";
export const metadata = { robots: { index: false, follow: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireLedger();
  return (
    <AdminFrame user={user}>
      <main id="main">{children}</main>
    </AdminFrame>
  );
}
