"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, Undo2, Loader2 } from "lucide-react";
import { setExpenseSettled } from "@/lib/actions";

export function SettleButton({
  id,
  settled,
}: {
  id: string;
  settled: boolean;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  return (
    <button
      type="button"
      disabled={isPending}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        startTransition(async () => {
          await setExpenseSettled(id, !settled);
          router.refresh();
        });
      }}
      className={
        settled
          ? "flex shrink-0 items-center gap-1.5 rounded-full bg-black/5 px-3 py-1.5 text-xs font-medium text-foreground-muted transition hover:bg-black/10 disabled:opacity-60 dark:bg-white/10 dark:hover:bg-white/15"
          : "flex shrink-0 items-center gap-1.5 rounded-full bg-viz-good/15 px-3 py-1.5 text-xs font-medium text-viz-good transition hover:bg-viz-good/25 disabled:opacity-60"
      }
    >
      {isPending ? (
        <Loader2 className="h-3.5 w-3.5 animate-spin" />
      ) : settled ? (
        <Undo2 className="h-3.5 w-3.5" />
      ) : (
        <Check className="h-3.5 w-3.5" />
      )}
      {settled ? "Fortryd" : "Afregn"}
    </button>
  );
}
