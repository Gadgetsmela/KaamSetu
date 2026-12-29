import "./globals.css";
import { Mukta } from "next/font/google";
import Logo from "@/components/Logo";
import BottomNav from "@/components/BottomNav";
import Link from "next/link";
import { getLang } from "@/lib/i18n/server";
import { getMessages } from "@/lib/i18n/messages";
import { langDir } from "@/lib/i18n/languages";
import { LanguageProvider } from "@/components/LanguageProvider";
import LanguageSelector from "@/components/LanguageSelector";
import { getUser } from "@/lib/getUser";

// Mukta: Hindi (Devanagari) aur English dono saaf aur sundar dikhte hain
const mukta = Mukta({
  subsets: ["latin", "devanagari"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata = {
  title: "KaamSetu — हर हाथ को काम",
  description: "Verified local workers, OTP-confirmed bookings. Now in Aurangabad, Bihar.",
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
    <html lang={lang} dir={langDir(lang)} className={mukta.variable}>
      <body className="min-h-screen bg-[#0a0a0c] text-white">
        <LanguageProvider initialLang={lang}>
          {/* NAVBAR */}
          <header className="sticky top-0 z-50 border-b border-white/10 bg-[#0a0a0c]/85 backdrop-blur-xl">
            <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4">

              {/* Logo */}
              <Link href="/" aria-label="KaamSetu home">
                <Logo />
              </Link>

              {/* Desktop Nav */}
              <nav className="hidden items-center gap-3 md:flex">
                <Link
                  href="/jobs"
                  className="rounded-full px-4 py-2 text-sm font-semibold text-white/75 transition hover:bg-white/5 hover:text-white"
                >
                  {t.jobs}
                </Link>

                <Link
                  href="/worker/dashboard"
                  className="rounded-full px-4 py-2 text-sm font-semibold text-white/75 transition hover:bg-white/5 hover:text-white"
                >
                  {t.worker}
                </Link>

                <Link
                  href="/owner/dashboard"
                  className="rounded-full px-4 py-2 text-sm font-semibold text-white/75 transition hover:bg-white/5 hover:text-white"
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
                      className="relative rounded-full border border-white/10 px-3 py-2 transition hover:bg-white/5"
                    >
                      🔔
                    </Link>

                    {/* Profile */}
                    <Link
                      href="/profile"
                      className="flex items-center gap-2 rounded-full border border-white/10 px-3 py-1.5 font-semibold text-white transition hover:bg-white/5"
                    >
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-yellow-400 text-sm font-bold text-black">
                        {(user.name || "K").charAt(0).toUpperCase()}
                      </span>

                      {t.profile}
                    </Link>

                    {/* Logout */}
                    <Link
                      href="/api/auth/logout"
                      className="rounded-full px-4 py-2 text-sm font-semibold text-white/60 transition hover:text-white"
                    >
                      {t.logout}
                    </Link>
                  </>
                ) : (
                  <>
                    {/* Logged-out: login aur naya account */}
                    <Link
                      href="/login"
                      className="rounded-full border border-white/15 px-5 py-2 font-semibold text-white transition hover:bg-white/5"
                    >
                      {t.login}
                    </Link>
                    <Link
                      href="/signup"
                      className="rounded-full bg-yellow-400 px-5 py-2 font-bold text-black transition hover:bg-yellow-300"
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
                    href="/api/auth/logout"
                    className="rounded-full px-3 py-2 text-sm font-semibold text-white/60"
                  >
                    {t.logout}
                  </Link>
                ) : (
                  <Link
                    href="/signup"
                    className="rounded-full bg-yellow-400 px-4 py-2 text-sm font-bold text-black"
                  >
                    {t.signup}
                  </Link>
                )}
              </div>
            </div>
          </header>

          {/* PAGE CONTENT */}
          {/* Mobile par neeche navigation ke liye jagah chhodein */}
          <main className="mx-auto max-w-7xl p-4 pb-28 md:pb-4">
            {children}
          </main>

          <BottomNav role={user?.role ?? null} />
        </LanguageProvider>
      </body>
    </html>
  );
}
