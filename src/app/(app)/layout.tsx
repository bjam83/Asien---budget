import Link from "next/link";
import { Plane, LogOut } from "lucide-react";
import { NavLinks } from "@/components/NavLinks";
import { BottomNav } from "@/components/BottomNav";
import { UserSwitcher } from "@/components/UserSwitcher";
import { getActiveUser } from "@/lib/session";
import { logoutAction } from "@/lib/auth-actions";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const activeUser = await getActiveUser();

  return (
    <div className="flex min-h-screen flex-col pb-20 sm:pb-0">
      <header className="sticky top-0 z-30 border-b border-border-soft bg-background/80 backdrop-blur-lg">
        <div className="mx-auto flex max-w-6xl items-center gap-4 px-4 py-3 sm:px-6">
          <Link href="/" className="flex items-center gap-2 shrink-0">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-sunset-500 to-gold-500 text-white shadow-soft">
              <Plane className="h-4.5 w-4.5" />
            </span>
            <span className="hidden font-display text-lg font-semibold tracking-tight sm:inline">
              Asien 2027
            </span>
          </Link>

          <nav className="hidden flex-1 items-center gap-1 overflow-x-auto sm:flex">
            <NavLinks />
          </nav>

          <div className="ml-auto flex items-center gap-2">
            <UserSwitcher active={activeUser} />
            <form action={logoutAction}>
              <button
                type="submit"
                title="Log ud"
                className="flex h-9 w-9 items-center justify-center rounded-full text-foreground-muted transition hover:bg-black/5 dark:hover:bg-white/10"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        {children}
      </main>

      <BottomNav />
    </div>
  );
}
