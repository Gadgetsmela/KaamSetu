"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

type HeaderUser = {
  id: string;
  name: string;
  role: "OWNER" | "WORKER" | "ADMIN";
};

const navLink =
  "rounded-full px-4 py-2 text-sm font-semibold text-white/80 transition hover:bg-yellow-400/10 hover:text-yellow-300";

export default function SiteHeader() {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<HeaderUser | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);

  // Har page badalne par login status dobara check (login/logout ke baad sahi dikhe)
  useEffect(() => {
    let cancelled = false;
    fetch("/api/user", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        if (!cancelled) setUser(d.success ? d.data : null);
      })
      .catch(() => {
        if (!cancelled) setUser(null);
      });
    return () => {
      cancelled = true;
    };
  }, [pathname]);

  async function logout() {
    setLoggingOut(true);
    try {
      // Logout POST se hi hota hai (GET link hone par Next.js prefetch se apne aap logout ho jata tha)
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      setUser(null);
      setLoggingOut(false);
      router.push("/login");
      router.refresh();
    }
  }

  const profileHref =
    user?.role === "OWNER" ? "/owner/profile" : user?.role === "ADMIN" ? "/admin/dashboard" : "/worker/profile";
  const notificationsHref = user?.role === "WORKER" ? "/worker/notifications" : "/notifications";

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-black/70 backdrop-blur-2xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4">
        {/* Logo */}
        <Link
          href="/"
          className="text-3xl font-extrabold tracking-tight text-yellow-300 drop-shadow-[0_0_15px_rgba(250,204,21,0.35)]"
        >
          KaamSetu
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-3 md:flex">
          <Link href="/jobs" className={navLink}>
            Jobs
          </Link>

          {(!user || user.role === "WORKER") && (
            <Link href="/worker/dashboard" className={navLink}>
              Worker
            </Link>
          )}

          {(!user || user.role === "OWNER") && (
            <Link href="/owner/dashboard" className={navLink}>
              Owner
            </Link>
          )}

          {user?.role === "ADMIN" && (
            <Link href="/admin/dashboard" className={navLink}>
              Admin
            </Link>
          )}

          {user ? (
            <>
              {/* Notification */}
              <Link
                href={notificationsHref}
                className="relative rounded-full border border-white/10 bg-white/10 px-4 py-2 text-yellow-300 transition hover:border-yellow-400/40 hover:bg-yellow-400/10"
              >
                🔔
              </Link>

              {/* Profile */}
              <Link
                href={profileHref}
                className="flex items-center gap-2 rounded-full border border-yellow-400/40 bg-yellow-400/10 px-4 py-2 font-semibold text-yellow-300 transition hover:bg-yellow-400/20"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-yellow-400 text-sm font-bold text-black">
                  {user.name?.charAt(0).toUpperCase() || "K"}
                </span>
                Profile
              </Link>

              {/* Logout */}
              <button
                type="button"
                onClick={logout}
                disabled={loggingOut}
                className="rounded-full bg-yellow-400 px-5 py-2 font-bold text-black shadow-lg shadow-yellow-400/20 transition hover:scale-105 disabled:opacity-60"
              >
                {loggingOut ? "..." : "Logout"}
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-full border border-yellow-400/40 bg-yellow-400/10 px-5 py-2 font-semibold text-yellow-300 transition hover:bg-yellow-400/20"
              >
                Login
              </Link>
              <Link
                href="/role-select"
                className="rounded-full bg-yellow-400 px-5 py-2 font-bold text-black shadow-lg shadow-yellow-400/20 transition hover:scale-105"
              >
                Signup
              </Link>
            </>
          )}
        </nav>

        {/* Mobile Button */}
        {user ? (
          <button
            type="button"
            onClick={logout}
            className="rounded-full bg-yellow-400 px-4 py-2 text-sm font-bold text-black md:hidden"
          >
            Logout
          </button>
        ) : (
          <Link
            href="/role-select"
            className="rounded-full bg-yellow-400 px-4 py-2 text-sm font-bold text-black md:hidden"
          >
            Menu
          </Link>
        )}
      </div>
    </header>
  );
}
