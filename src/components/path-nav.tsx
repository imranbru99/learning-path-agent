"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function PathNav({
  items,
  tone = "paper",
  label,
}: {
  items: { href: string; label: string }[];
  tone?: "paper" | "charcoal";
  label: string;
}) {
  const pathname = usePathname();
  return (
    <nav aria-label={label}>
      <ul className={tone === "charcoal" ? "grid gap-0.5" : "flex flex-wrap gap-x-4 gap-y-2"}>
        {items.map((item) => {
          const on =
            item.href === "/" || item.href === "/admin" || item.href === "/desk"
              ? pathname === item.href
              : pathname === item.href || pathname.startsWith(`${item.href}/`);
          const className =
            tone === "charcoal"
              ? `block border-l-2 px-3 py-1.5 text-sm ${on ? "border-gold text-gold" : "border-transparent text-on-charcoal"}`
              : `text-sm font-semibold ${on ? "text-gold" : "text-on-charcoal"}`;
          return (
            <li key={item.href}>
              <Link href={item.href} className={className} aria-current={on ? "page" : undefined}>
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
