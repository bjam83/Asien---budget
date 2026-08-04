"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { CheckCheck, Loader2 } from "lucide-react";
import { settleAllUnsettled } from "@/lib/actions";

export function SettleAllButton({ count }: { count: number }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  if (count === 0) return null;

  return (
    <button
      type="button"
      disabled={isPending}
      onClick={() => {
        if (!window.confirm(`Marker alle ${count} ikke-afregnede udgifter som afregnet?`))
          return;
        startTransition(async () => {
          await settleAllUnsettled();
          router.refresh();
        });
      }}
      className="flex items-center justify-center gap-2 rounded-xl bg-sunset-500 px-4 py-2.5 text-sm font-medium text-white shadow-soft transition hover:bg-sunset-600 disabled:opacity-60"
    >
      {isPending ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : (
        <CheckCheck className="h-4 w-4" />
      )}
      Marker alle som afregnet
    </button>
  );
}
