"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type User = {
  id: string;
  name?: string;
  role?: "WORKER" | "OWNER" | "ADMIN";
};

export default function Navbar() {
  const [user, setUser] = useState<User | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    async function loadUser() {
      try {
        const res = await fetch("/api/auth/me", { cache: "no-store" });
        const data = await res.json();

        if (data.success && data.user) {
          setUser(data.user);
        } else {
          setUser(null);
        }
      } catch {
        setUser(null);
      }
    }

    loadUser();
  }, []);

  async function logout() {
    await fetch("/api/auth/logout", {
      method: "POST",
    });

    window.location.href = "/login";
  }

  const dashboardLink =
    user?.role === "ADMIN"
      ? "/admin/dashboard"
      : user?.role === "OWNER"
      ? "/owner/dashboard"
      : "/worker/dashboard";

  return (
    <header className="sticky top-0 z-50 border-b bg-white">
      <div className="container-mobile flex items-center justify-between py-3">
        <Link href="/" className="font-bold text-xl text-blue-700">
          KaamSetu
        </Link>

        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="md:hidden text-2xl"
        >
          ☰
        </button>

        <nav className="hidden md:flex items-center gap-5 text-sm">
          <Link href="/jobs">Jobs</Link>

          {!user ? (
            <>
              <div className="relative group">
                <button>Login ▼</button>
                <div className="absolute right-0 hidden group-hover:block bg-white border rounded-lg shadow-lg w-44 p-2">
                  <Link className="block px-3 py-2 hover:bg-gray-100" href="/login?role=WORKER">Worker Login</Link>
                  <Link className="block px-3 py-2 hover:bg-gray-100" href="/login?role=OWNER">Owner Login</Link>
                  <Link className="block px-3 py-2 hover:bg-gray-100" href="/login?role=ADMIN">Admin Login</Link>
                </div>
              </div>

              <div className="relative group">
                <button>Signup ▼</button>
                <div className="absolute right-0 hidden group-hover:block bg-white border rounded-lg shadow-lg w-44 p-2">
                  <Link className="block px-3 py-2 hover:bg-gray-100" href="/signup?role=WORKER">Worker Signup</Link>
                  <Link className="block px-3 py-2 hover:bg-gray-100" href="/signup?role=OWNER">Owner Signup</Link>
                </div>
              </div>
            </>
          ) : (
            <>
              <Link href={dashboardLink}>Dashboard</Link>

              <div className="relative group">
                <button className="flex items-center gap-2">
                  <span className="h-8 w-8 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold">
                    {user.name?.charAt(0)?.toUpperCase() || "U"}
                  </span>

                  <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full">
                    {user.role}
                  </span>

                  ▼
                </button>

                <div className="absolute right-0 hidden group-hover:block bg-white border rounded-lg shadow-lg w-44 p-2">
                  <Link className="block px-3 py-2 hover:bg-gray-100" href={dashboardLink}>
                    Dashboard
                  </Link>

                  <Link className="block px-3 py-2 hover:bg-gray-100" href="/worker/profile">
                    Profile
                  </Link>

                  <button
                    onClick={logout}
                    className="block w-full text-left px-3 py-2 text-red-600 hover:bg-red-50"
                  >
                    Logout
                  </button>
                </div>
              </div>
            </>
          )}
        </nav>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t bg-white p-4 space-y-3">
          <Link className="block" href="/jobs">Jobs</Link>

          {!user ? (
            <>
              <Link className="block" href="/login?role=WORKER">Worker Login</Link>
              <Link className="block" href="/login?role=OWNER">Owner Login</Link>
              <Link className="block" href="/login?role=ADMIN">Admin Login</Link>
              <Link className="block" href="/signup?role=WORKER">Worker Signup</Link>
              <Link className="block" href="/signup?role=OWNER">Owner Signup</Link>
            </>
          ) : (
            <>
              <Link className="block" href={dashboardLink}>Dashboard</Link>
              <Link className="block" href="/worker/profile">Profile</Link>
              <span className="inline-block text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full">
                {user.role}
              </span>
              <button onClick={logout} className="block text-red-600">
                Logout
              </button>
            </>
          )}
        </div>
      )}
    </header>
  );
}