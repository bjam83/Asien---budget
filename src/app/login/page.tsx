import { loginAction } from "@/lib/auth-actions";
import { Plane } from "lucide-react";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const params = await searchParams;

  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-sm animate-fade-in-up">
        <div className="mb-8 flex flex-col items-center text-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-sunset-500 to-gold-500 text-white shadow-lift">
            <Plane className="h-7 w-7" />
          </div>
          <h1 className="font-display text-3xl font-semibold tracking-tight">
            Asien 2027
          </h1>
          <p className="mt-1 text-sm text-foreground-muted">
            Bjarke &amp; Idas rejsebudget
          </p>
        </div>

        <form
          action={loginAction}
          className="rounded-3xl bg-background-elevated p-6 shadow-lift ring-1 ring-border-soft"
        >
          <input type="hidden" name="next" value={params.next ?? "/"} />
          <label className="mb-2 block text-sm font-medium text-foreground-muted">
            Adgangskode
          </label>
          <input
            type="password"
            name="password"
            autoFocus
            required
            placeholder="••••••••"
            className="w-full rounded-xl border border-border-soft bg-background px-4 py-3 text-base outline-none transition focus:border-sunset-400 focus:ring-2 focus:ring-sunset-400/30"
          />
          {params.error && (
            <p className="mt-2 text-sm text-danger-500">
              Forkert adgangskode — prøv igen.
            </p>
          )}
          <button
            type="submit"
            className="mt-5 w-full rounded-xl bg-sunset-500 py-3 text-center font-medium text-white shadow-soft transition hover:bg-sunset-600 active:scale-[0.99]"
          >
            Log ind
          </button>
        </form>
      </div>
    </main>
  );
}
