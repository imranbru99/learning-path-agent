import { flashError, flashNotice, jobSummary } from "@/lib/flash";

export function Blaze({ filled = true }: { filled?: boolean }) {
  return (
    <span
      aria-hidden
      className={filled ? "inline-block h-2.5 w-2.5 rotate-45 bg-gold" : "inline-block h-2.5 w-2.5 rotate-45 border border-gold"}
    />
  );
}

export function PageIntro({ kicker, title, lede }: { kicker: string; title: string; lede?: string }) {
  return (
    <header className="mb-8 max-w-3xl">
      <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-ink">
        <Blaze />
        {kicker}
      </p>
      <h1 className="mt-2 font-display text-4xl leading-tight">{title}</h1>
      {lede ? <p className="mt-3 text-muted leading-7">{lede}</p> : null}
    </header>
  );
}

export function Flash({
  error,
  notice,
  processed,
  completed,
  failed,
}: {
  error?: string;
  notice?: string;
  processed?: string;
  completed?: string;
  failed?: string;
}) {
  const err = flashError(error);
  const note = flashNotice(notice);
  const jobs = jobSummary(processed, completed, failed);
  if (!err && !note && !jobs) return null;
  return (
    <div className="mb-6 grid gap-2">
      {err ? <p role="alert" className="border-l-4 border-bad bg-soft px-4 py-3">{err}</p> : null}
      {note ? <p role="status" className="border-l-4 border-gold bg-soft px-4 py-3">{note}</p> : null}
      {jobs ? <p role="status" className="border-l-4 border-gold bg-soft px-4 py-3">{jobs}</p> : null}
    </div>
  );
}

export function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="grid gap-1 text-sm">
      <span className="font-semibold">{label}</span>
      {children}
      {hint ? <span className="text-muted">{hint}</span> : null}
    </label>
  );
}

export function StatusPill({ status }: { status: string }) {
  const label = status === "done" ? "Done" : status === "open" ? "Open" : status === "locked" ? "Locked" : status;
  const cls =
    status === "done"
      ? "bg-gold text-on-gold"
      : status === "open"
        ? "bg-charcoal text-on-charcoal"
        : status === "completed"
          ? "bg-gold text-on-gold"
          : status === "failed"
            ? "bg-bad text-on-bad"
            : "border border-line text-muted";
  return <span className={`inline-flex items-center px-2 py-0.5 text-xs font-semibold uppercase tracking-wide ${cls}`}>{label}</span>;
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <p className="border border-dashed border-line bg-elev px-4 py-6 text-muted">{children}</p>;
}

export function Paragraphs({ text }: { text: string }) {
  const parts = text.split(/\n\s*\n/).map((part) => part.trim()).filter(Boolean);
  return (
    <div className="grid max-w-3xl gap-4 leading-7">
      {parts.map((part, index) => (
        <p key={index}>{part}</p>
      ))}
    </div>
  );
}

export function PercentMark({
  covered,
  required,
  percent,
}: {
  covered: number;
  required: number;
  percent: number;
}) {
  return (
    <div className="bg-charcoal px-5 py-5 text-on-charcoal">
      <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-gold">
        <Blaze />
        Readiness
      </p>
      <p className="mt-2 font-display text-6xl leading-none text-gold">{percent}%</p>
      <p className="mt-3 text-sm">
        {required === 0
          ? "This role has no required skills, so the fraction stays 0/0."
          : `${covered} of ${required} required skills · round(${covered} ÷ ${required} × 100) = ${percent}%`}
      </p>
    </div>
  );
}

export function FrozenBanner({ on }: { on: boolean }) {
  if (on) return null;
  return (
    <p className="border-l-4 border-gold bg-soft px-4 py-3" role="status">
      pathEnabled is false. You can still read stations and see the fraction from stations already marked done. Marking a station done, enrolling, and READINESS jobs are refused until the flag is turned on.
    </p>
  );
}

export function Ledger({ columns, children }: { columns: string[]; children: React.ReactNode }) {
  return (
    <div className="overflow-x-auto">
      <table className="ledger w-full min-w-[680px] border-collapse text-left text-sm">
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column}>{column}</th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}
