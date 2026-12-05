import Link from "next/link";
import { logoutAction } from "@/server/auth-actions";
import { PathNav } from "@/components/path-nav";
import { ThemeToggle } from "@/components/theme-toggle";
import { isLedgerRole } from "@/lib/permissions";
import type { SessionUser } from "@/lib/types";

const LINKS = [
  { href: "/desk", label: "Desk" },
  { href: "/trail", label: "Trail" },
  { href: "/gaps", label: "Gaps" },
  { href: "/modules", label: "Stations" },
  { href: "/skills", label: "Skills" },
  { href: "/enroll", label: "Enroll" },
  { href: "/readiness", label: "Readiness" },
  { href: "/notifications", label: "Notices" },
  { href: "/profile", label: "Profile" },
  { href: "/account", label: "Account" },
];

export function DeskFrame({ user, children }: { user: SessionUser; children: React.ReactNode }) {
  return (
    <div className="lg:grid lg:grid-cols-[16rem_1fr]">
      <aside className="bg-charcoal px-4 py-6 text-on-charcoal lg:min-h-screen">
        <Link href="/" className="font-display text-2xl">Waymark</Link>
        <p className="mt-1 text-xs uppercase tracking-[0.16em] text-gold">Learner desk</p>
        <div className="mt-6">
          <PathNav items={LINKS} tone="charcoal" label="Desk" />
        </div>
        {isLedgerRole(user.role) ? (
          <p className="mt-6 text-sm"><Link className="text-gold" href="/admin">Open the ledger</Link></p>
        ) : null}
        <p className="mt-6 text-sm">{user.name}</p>
        <p className="text-xs text-on-charcoal/70">{user.role}</p>
        <form action={logoutAction} className="mt-4">
          <button className="text-sm text-gold" type="submit">Sign out</button>
        </form>
        <div className="mt-4">
          <ThemeToggle tone="charcoal" />
        </div>
      </aside>
      <div className="px-6 py-8">{children}</div>
    </div>
  );
}
