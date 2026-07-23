"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import clsx from "clsx";
import { setActiveUserAction } from "@/lib/auth-actions";
import { TRAVELERS, type Traveler } from "@/lib/travelers";

export function UserSwitcher({ active }: { active: Traveler }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  return (
    <div className="flex items-center gap-1 rounded-full bg-black/5 p-1 dark:bg-white/10">
      {TRAVELERS.map((traveler) => (
        <button
          key={traveler}
          disabled={isPending}
          onClick={() =>
            startTransition(async () => {
              await setActiveUserAction(traveler);
              router.refresh();
            })
          }
          className={clsx(
            "rounded-full px-3 py-1.5 text-sm font-medium transition",
            active === traveler
              ? "bg-background-elevated text-foreground shadow-soft"
              : "text-foreground-muted hover:text-foreground"
          )}
        >
          {traveler}
        </button>
      ))}
    </div>
  );
}
