import "./globals.css";
import Link from "next/link";
import { getLang } from "@/lib/i18n/server";
import { getMessages } from "@/lib/i18n/messages";
import { langDir } from "@/lib/i18n/languages";
import { LanguageProvider } from "@/components/LanguageProvider";
import LanguageSelector from "@/components/LanguageSelector";
import { getUser } from "@/lib/getUser";

export const metadata = {
  title: "KaamSetu",
  description: "Trusted Local Hiring Platform",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Language: cookie se (pehli visit par middleware location se set karta hai)
  const lang = await getLang();
  const t = getMessages(lang);
  // Navbar me login ke hisaab se buttons (pehle logged-out user ko bhi
  // Profile/Logout dikhta tha aur Signup ka koi rasta nahi tha)
  const user = await getUser();

  return (
    <html lang={lang} dir={langDir(lang)}>
      <body className="min-h-screen bg-[#050507] text-white">
        <LanguageProvider initialLang={lang}>
          {/* PREMIUM NAVBAR */}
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
                <Link
                  href="/jobs"
                  className="rounded-full px-4 py-2 text-sm font-semibold text-white/80 transition hover:bg-yellow-400/10 hover:text-yellow-300"
                >
                  {t.jobs}
                </Link>

                <Link
                  href="/worker/dashboard"
                  className="rounded-full px-4 py-2 text-sm font-semibold text-white/80 transition hover:bg-yellow-400/10 hover:text-yellow-300"
                >
                  {t.worker}
                </Link>

                <Link
                  href="/owner/dashboard"
                  className="rounded-full px-4 py-2 text-sm font-semibold text-white/80 transition hover:bg-yellow-400/10 hover:text-yellow-300"
                >
                  {t.owner}
                </Link>

                {/* Language */}
                <LanguageSelector />

                {user ? (
                  <>
                    {/* Notification */}
                    <Link
                      href="/notifications"
                      aria-label={t.notifications}
                      className="relative rounded-full border border-white/10 bg-white/10 px-4 py-2 text-yellow-300 transition hover:border-yellow-400/40 hover:bg-yellow-400/10"
                    >
                      🔔
                    </Link>

                    {/* Profile */}
                    <Link
                      href="/profile"
                      className="flex items-center gap-2 rounded-full border border-yellow-400/40 bg-yellow-400/10 px-4 py-2 font-semibold text-yellow-300 transition hover:bg-yellow-400/20"
                    >
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-yellow-400 text-sm font-bold text-black">
                        {(user.name || "K").charAt(0).toUpperCase()}
                      </span>

                      {t.profile}
                    </Link>

                    {/* Logout */}
                    <Link
                      href="/api/auth/logout"
                      className="rounded-full bg-yellow-400 px-5 py-2 font-bold text-black shadow-lg shadow-yellow-400/20 transition hover:scale-105"
                    >
                      {t.logout}
                    </Link>
                  </>
                ) : (
                  <>
                    {/* Logged-out: login aur naya account */}
                    <Link
                      href="/login"
                      className="rounded-full border border-yellow-400/40 px-5 py-2 font-semibold text-yellow-300 transition hover:bg-yellow-400/10"
                    >
                      {t.login}
                    </Link>
                    <Link
                      href="/signup"
                      className="rounded-full bg-yellow-400 px-5 py-2 font-bold text-black shadow-lg shadow-yellow-400/20 transition hover:scale-105"
                    >
                      {t.signup}
                    </Link>
                  </>
                )}
              </nav>

              {/* Mobile: language + menu */}
              <div className="flex items-center gap-2 md:hidden">
                <LanguageSelector />
                {user ? (
                  <Link
                    href={user.role === "OWNER" ? "/owner/dashboard" : user.role === "ADMIN" ? "/admin/dashboard" : "/worker/dashboard"}
                    className="rounded-full bg-yellow-400 px-4 py-2 text-sm font-bold text-black"
                  >
                    {t.menu}
                  </Link>
                ) : (
                  <Link
                    href="/login"
                    className="rounded-full bg-yellow-400 px-4 py-2 text-sm font-bold text-black"
                  >
                    {t.login}
                  </Link>
                )}
              </div>
            </div>
          </header>

          {/* PAGE CONTENT */}
          <main className="mx-auto max-w-7xl p-4">
            {children}
          </main>
        </LanguageProvider>
      </body>
    </html>
  );
}
