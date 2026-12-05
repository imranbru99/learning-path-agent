import Link from "next/link";

export default function NotFound() {
  return (
    <div className="max-w-xl">
      <h1 className="font-display text-4xl">That page is not in this section.</h1>
      <p className="mt-3 text-muted">Use the navigation, or go back to the path.</p>
      <p className="mt-4"><Link href="/">Home</Link></p>
    </div>
  );
}
