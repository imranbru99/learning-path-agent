import Link from "next/link";
import { btnGhost, btnPrimary } from "@/components/styles";

export const metadata = { title: "Forbidden" };

export default function ForbiddenPage() {
  return (
    <div className="max-w-xl">
      <p className="text-xs font-semibold uppercase tracking-[0.18em]">403</p>
      <h1 className="mt-2 font-display text-4xl">This role cannot open that page.</h1>
      <p className="mt-3 text-muted">Learners stay on the desk. Staff can use the ledger except role editing and user deletion. Those stay with admins.</p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link className={btnPrimary} href="/desk">Desk</Link>
        <Link className={btnGhost} href="/">Home</Link>
      </div>
    </div>
  );
}
