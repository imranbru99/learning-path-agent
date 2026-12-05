import Link from "next/link";
import { logoutAction } from "@/server/auth-actions";
import { PathNav } from "@/components/path-nav";
import { ThemeToggle } from "@/components/theme-toggle";
import type { SessionUser } from "@/lib/types";

const TRAIL = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/targets", label: "Target roles" },
  { href: "/admin/skills", label: "Skills" },
  { href: "/admin/modules", label: "Stations" },
  { href: "/admin/enrollments", label: "Enrollments" },
];

const QUEUE = [
  { href: "/admin/jobs", label: "Jobs" },
  { href: "/admin/users", label: "Users" },
  { href: "/admin/roles", label: "Access roles" },
];

const RECORD = [
  { href: "/admin/notifications", label: "Notices" },
  { href: "/admin/messages", label: "Messages" },
  { href: "/admin/audit", label: "Audit" },
  { href: "/admin/journal", label: "Journal" },
  { href: "/admin/content", label: "Content" },
  { href: "/admin/media", label: "Media" },
  { href: "/admin/settings", label: "Settings" },
];

export function AdminFrame({ user, children }: { user: SessionUser; children: React.ReactNode }) {
  return (
    <div className="lg:grid lg:grid-cols-[16rem_1fr]">
      <aside className="bg-charcoal px-4 py-6 text-on-charcoal lg:min-h-screen">
        <Link href="/" className="font-display text-2xl">Waymark</Link>
        <p className="mt-1 text-xs uppercase tracking-[0.16em] text-gold">Ledger</p>
        <p className="mt-6 text-[0.68rem] uppercase tracking-[0.16em] text-gold">Trail</p>
        <PathNav items={TRAIL} tone="charcoal" label="Trail ledger" />
        <p className="mt-5 text-[0.68rem] uppercase tracking-[0.16em] text-gold">People</p>
        <PathNav items={QUEUE} tone="charcoal" label="People" />
        <p className="mt-5 text-[0.68rem] uppercase tracking-[0.16em] text-gold">Record</p>
        <PathNav items={RECORD} tone="charcoal" label="Record" />
        <p className="mt-6 text-sm"><Link className="text-gold" href="/desk">Open your desk</Link></p>
        <p className="mt-4 text-sm">{user.name}</p>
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
