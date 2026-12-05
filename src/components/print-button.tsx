"use client";

export function PrintButton() {
  return (
    <button type="button" className="no-print inline-flex min-h-11 items-center border border-line bg-elev px-4 text-sm font-semibold" onClick={() => window.print()}>
      Print this fraction
    </button>
  );
}
