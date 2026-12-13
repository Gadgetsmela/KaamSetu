"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, Briefcase, CalendarCheck, Home, LogIn, PlusCircle, User } from "lucide-react";
import { useLanguage } from "./LanguageProvider";
import type { MessageKey } from "@/lib/i18n/messages";

type Role = "WORKER" | "OWNER" | "ADMIN" | null;

type Item = { href: string; label: MessageKey; icon: typeof Home; primary?: boolean };

// Mobile par neeche ki navigation: anguthe ke paas, har role ke 4-5 zaroori raaste
function itemsFor(role: Role): Item[] {
  if (role === "WORKER") {
    return [
      { href: "/worker/dashboard", label: "nav.home", icon: Home },
      { href: "/jobs", label: "jobs", icon: Briefcase },
      { href: "/worker/bookings", label: "nav.bookings", icon: CalendarCheck },
      { href: "/notifications", label: "nav.alerts", icon: Bell },
      { href: "/worker/profile", label: "profile", icon: User },
    ];
  }
  if (role === "OWNER") {
    return [
      { href: "/owner/dashboard", label: "nav.home", icon: Home },
      { href: "/owner/bookings", label: "nav.bookings", icon: CalendarCheck },
      { href: "/owner/jobs/new", label: "nav.post", icon: PlusCircle, primary: true },
      { href: "/notifications", label: "nav.alerts", icon: Bell },
      { href: "/owner/profile", label: "profile", icon: User },
    ];
  }
  if (role === "ADMIN") return [];
  return [
    { href: "/", label: "nav.home", icon: Home },
    { href: "/jobs", label: "jobs", icon: Briefcase },
    { href: "/login", label: "login", icon: LogIn },
  ];
}

export default function BottomNav({ role }: { role: Role }) {
  const pathname = usePathname() || "/";
  const { t } = useLanguage();
  const items = itemsFor(role);
  if (items.length === 0) return null;

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <nav
      aria-label={t("menu")}
      className="fixed inset-x-0 bottom-0 z-50 border-t border-white/10 bg-[#0a0a0c]/95 backdrop-blur-xl md:hidden"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <ul className="mx-auto flex max-w-md items-stretch justify-around">
        {items.map(({ href, label, icon: Icon, primary }) => {
          const active = isActive(href);
          return (
            <li key={href} className="flex-1">
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex flex-col items-center gap-0.5 py-2 text-[11px] font-semibold ${
                  active ? "text-yellow-400" : "text-zinc-400"
                }`}
              >
                {primary ? (
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-yellow-400">
                    <Icon size={20} className="text-black" />
                  </span>
                ) : (
                  <Icon size={22} />
                )}
                {t(label)}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
