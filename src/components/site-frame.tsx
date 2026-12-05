import Link from "next/link";
import { PathNav } from "@/components/path-nav";
import { ThemeToggle } from "@/components/theme-toggle";
import { btnOnCharcoal } from "@/components/styles";
import { isLedgerRole } from "@/lib/permissions";
import { getSessionUser } from "@/server/session";

const LINKS = [
  { href: "/", label: "01 Path" },
  { href: "/method", label: "02 Method" },
  { href: "/atlas", label: "03 Atlas" },
  { href: "/waypoints", label: "04 Waypoints" },
  { href: "/pricing", label: "05 Pricing" },
  { href: "/journal", label: "06 Journal" },
  { href: "/about", label: "07 About" },
  { href: "/contact", label: "08 Contact" },
];

export async function SiteHeader() {
  const user = await getSessionUser();
  const deskHref = user && isLedgerRole(user.role) ? "/admin" : "/desk";
  return (
    <header className="border-b-4 border-gold bg-charcoal text-on-charcoal">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-4">
        <Link href="/" className="flex items-center gap-3">
          <span className="inline-block h-4 w-4 rotate-45 bg-gold" aria-hidden />
          <span>
            <span className="block font-display text-2xl leading-none">Waymark</span>
            <span className="text-[0.68rem] uppercase tracking-[0.22em] text-gold">Field book for a role</span>
          </span>
        </Link>
        <PathNav items={LINKS} label="Public" />
        <div className="flex flex-wrap items-center gap-2">
          <ThemeToggle tone="charcoal" />
          {user ? (
            <Link className={btnOnCharcoal} href={deskHref}>
              {isLedgerRole(user.role) ? "Ledger" : "Desk"}
            </Link>
          ) : (
            <>
              <Link className={btnOnCharcoal} href="/login">
                Sign in
              </Link>
              <Link className={btnOnCharcoal} href="/register">
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

export function SiteFooter({ company, email }: { company: string; email: string }) {
  return (
    <footer className="mt-16 border-t border-line bg-charcoal text-on-charcoal">
      <div className="mx-auto grid max-w-6xl gap-6 px-6 py-10 sm:grid-cols-3">
        <div>
          <p className="font-display text-2xl">{company}</p>
          <p className="mt-2 text-sm text-on-charcoal/80">A target role, ordered stations, and a readiness fraction. No video hosting.</p>
        </div>
        <div className="text-sm">
          <p className="font-semibold text-gold">Desk</p>
          <p className="mt-2">{email}</p>
          <p className="mt-3"><Link href="/privacy">Privacy</Link> · <Link href="/terms">Terms</Link></p>
        </div>
        <div className="text-sm">
          <p className="font-semibold text-gold">Contact</p>
          <p className="mt-2">Imran Ahmed</p>
          <p><a href="mailto:me@imrandev.bd">me@imrandev.bd</a></p>
          <p><a href="https://github.com/imranbru99">github.com/imranbru99</a></p>
        </div>
      </div>
    </footer>
  );
}
