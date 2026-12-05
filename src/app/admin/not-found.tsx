import Link from "next/link";

export default function NotFound() {
  return (
    <div>
      <h1 className="font-display text-4xl">That ledger page is missing.</h1>
      <p className="mt-3"><Link href="/admin">Back to the overview</Link></p>
    </div>
  );
}
