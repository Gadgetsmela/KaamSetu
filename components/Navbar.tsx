"use client";

import Image from "next/image";
import Link from "next/link";
import { Bell } from "lucide-react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type NavbarUser = {
  id?: string;
  userId?: string;
  name?: string;
  role?: "OWNER" | "WORKER" | "ADMIN";
};

export default function Navbar() {
  const router = useRouter();

  const [loginOpen, setLoginOpen] = useState(false);
  const [signupOpen, setSignupOpen] = useState(false);
  const [user, setUser] = useState<NavbarUser | null>(null);

  useEffect(() => {
    async function loadUser() {
      try {
        const res = await fetch("/api/user", {
          cache: "no-store",
          credentials: "include",
        });

        const data = await res.json();

        if (data.success) {
          setUser(data.data);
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
      credentials: "include",
    });

    setUser(null);
    router.push("/login");
    router.refresh();
  }

  const profileHref =
    user?.role === "OWNER"
      ? "/owner/profile"
      : user?.role === "ADMIN"
        ? "/admin/dashboard"
        : "/worker/profile";

  return (
    <header className="sticky top-0 z-50 border-b border-yellow-500/20 bg-black/90 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 md:px-6">
        <Link href="/" className="flex items-center gap-2">
          <Image
            src="/brand/kaamsetu-logo.png"
            alt="KaamSetu Logo"
            width={170}
            height={48}
            priority
            className="h-11 w-auto drop-shadow-[0_0_18px_rgba(250,204,21,0.9)]"
          />
        </Link>

        <nav className="flex items-center gap-3 text-sm font-semibold text-white md:gap-6">
          <Link href="/jobs" className="hover:text-yellow-300">
            Jobs
          </Link>

          <Link href="/worker/dashboard" className="hover:text-yellow-300">
            Worker
          </Link>

          <Link href="/owner/dashboard" className="hover:text-yellow-300">
            Owner
          </Link>

          {user ? (
            <>
              <Link
                href={user.role === "WORKER" ? "/worker/notifications" : "/notifications"}
                className="relative flex h-12 w-12 items-center justify-center rounded-full border border-white/10 bg-white/10 text-yellow-300 shadow-[0_0_18px_rgba(250,204,21,0.25)] hover:bg-yellow-400 hover:text-black"
              >
                <Bell size={20} />
                <span className="absolute right-2 top-2 h-2.5 w-2.5 rounded-full bg-red-500" />
              </Link>

              <Link
                href={profileHref}
                className="flex items-center gap-2 rounded-full border border-yellow-400/70 bg-yellow-400/10 px-4 py-2 text-yellow-300 shadow-[0_0_20px_rgba(250,204,21,0.25)] hover:bg-yellow-400 hover:text-black"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-yellow-400 font-black text-black">
                  {user.name?.charAt(0).toUpperCase() || "K"}
                </span>
                Profile
              </Link>

              <button
                onClick={logout}
                className="rounded-full bg-yellow-400 px-5 py-3 font-bold text-black shadow-[0_0_25px_rgba(250,204,21,0.8)] hover:bg-yellow-300"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <div className="relative">
                <button
                  onClick={() => {
                    setLoginOpen(!loginOpen);
                    setSignupOpen(false);
                  }}
                  className="rounded-full bg-yellow-400 px-4 py-2 font-bold text-black hover:bg-yellow-300"
                >
                  Login ▼
                </button>

                {loginOpen && (
                  <div className="absolute right-0 top-full z-[9999] mt-2 w-44 rounded-xl border border-yellow-500/20 bg-black p-2 shadow-xl">
                    <Link href="/login?role=OWNER" className="block rounded-lg px-3 py-2 text-white hover:bg-yellow-400 hover:text-black">
                      Owner Login
                    </Link>
                    <Link href="/login?role=WORKER" className="block rounded-lg px-3 py-2 text-white hover:bg-yellow-400 hover:text-black">
                      Worker Login
                    </Link>
                    <Link href="/login?role=ADMIN" className="block rounded-lg px-3 py-2 text-white hover:bg-yellow-400 hover:text-black">
                      Admin Login
                    </Link>
                  </div>
                )}
              </div>

              <div className="relative">
                <button
                  onClick={() => {
                    setSignupOpen(!signupOpen);
                    setLoginOpen(false);
                  }}
                  className="rounded-full border border-yellow-400 px-4 py-2 font-bold text-yellow-300 hover:bg-yellow-400 hover:text-black"
                >
                  Signup ▼
                </button>

                {signupOpen && (
                  <div className="absolute right-0 top-full z-[9999] mt-2 w-44 rounded-xl border border-yellow-500/20 bg-black p-2 shadow-xl">
                    <Link href="/signup?role=OWNER" className="block rounded-lg px-3 py-2 text-white hover:bg-yellow-400 hover:text-black">
                      Owner Signup
                    </Link>
                    <Link href="/signup?role=WORKER" className="block rounded-lg px-3 py-2 text-white hover:bg-yellow-400 hover:text-black">
                      Worker Signup
                    </Link>
                  </div>
                )}
              </div>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}