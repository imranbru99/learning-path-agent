import Link from "next/link";
import { btnGhost, btnPrimary } from "@/components/styles";

export const metadata = { title: "Server error" };

export default function ServerErrorPage() {
  return (
    <div className="max-w-xl">
      <p className="text-xs font-semibold uppercase tracking-[0.18em]">Server error</p>
      <h1 className="mt-2 font-display text-4xl">The page stopped before it could finish.</h1>
      <p className="mt-3 text-muted">This is a stable route, not a thrown error. Use it when a render fails and you need a way back. The SQLite file is left as it was.</p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link className={btnPrimary} href="/">Home</Link>
        <Link className={btnGhost} href="/login">Sign in</Link>
      </div>
    </div>
  );
}
