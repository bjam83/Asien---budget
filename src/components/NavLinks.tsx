"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Receipt, PiggyBank, Handshake, Calculator, Settings } from "lucide-react";
import clsx from "clsx";

export const LINKS = [
  { href: "/", label: "Oversigt", icon: LayoutDashboard },
  { href: "/expenses", label: "Udgifter", icon: Receipt },
  { href: "/budget", label: "Budget", icon: PiggyBank },
  { href: "/afregning", label: "Afregning", icon: Handshake },
  { href: "/lommeregner", label: "Omregn", icon: Calculator },
  { href: "/settings", label: "Indstillinger", icon: Settings },
];

export function NavLinks() {
  const pathname = usePathname();

  return (
    <>
      {LINKS.map(({ href, label, icon: Icon }) => {
        const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            className={clsx(
              "flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition whitespace-nowrap",
              active
                ? "bg-sunset-500 text-white shadow-soft"
                : "text-foreground-muted hover:bg-black/5 dark:hover:bg-white/5"
            )}
          >
            <Icon className="h-4 w-4" />
            {label}
          </Link>
        );
      })}
    </>
  );
}
