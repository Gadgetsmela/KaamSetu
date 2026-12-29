"use client";

import { useEffect, useState } from "react";
import { useLanguage } from "@/components/LanguageProvider";
import type { MessageKey } from "@/lib/i18n/messages";
import EmptyState from "@/components/EmptyState";
import BookingSteps from "@/components/BookingSteps";

type Booking = {
  id: string;
  status: string;
  otpVerified: boolean;
  job?: { title?: string; location?: string; budgetMin?: number; budgetMax?: number };
  owner?: { name?: string };
};

const bookingStatusKeys: Record<string, MessageKey> = {
  CONFIRMED: "booking.CONFIRMED",
  IN_PROGRESS: "booking.IN_PROGRESS",
  COMPLETED: "booking.COMPLETED",
  REVIEWED: "booking.REVIEWED",
  CANCELLED: "booking.CANCELLED",
};

export default function WorkerBookingsPage() {
  const { t } = useLanguage();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  // Har booking ke liye OTP ka input aur message
  const [otp, setOtp] = useState<Record<string, string>>({});
  const [otpMessage, setOtpMessage] = useState<Record<string, string>>({});
  const [verifying, setVerifying] = useState<string | null>(null);

  async function fetchBookings() {
    try {
      const res = await fetch("/api/worker/bookings", { credentials: "include", cache: "no-store" });
      const data = await res.json();
      if (data.success) setBookings(data.data);
    } catch (error) {
      console.error("Worker bookings error:", error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchBookings();
  }, []);

  // Worker kaam par pahunch kar owner se OTP leta hai aur yahan daalta hai
  async function verifyOtp(bookingId: string) {
    const code = (otp[bookingId] || "").trim();
    if (!/^\d{4,6}$/.test(code)) {
      setOtpMessage((m) => ({ ...m, [bookingId]: t("wb.otpInvalidFormat") }));
      return;
    }

    setVerifying(bookingId);
    setOtpMessage((m) => ({ ...m, [bookingId]: "" }));
    try {
      const res = await fetch(`/api/bookings/${bookingId}/verify-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ otpCode: code }),
      });
      const data = await res.json();
      if (!data.success) {
        setOtpMessage((m) => ({ ...m, [bookingId]: data.message || t("wb.otpWrong") }));
        return;
      }
      await fetchBookings();
    } catch {
      setOtpMessage((m) => ({ ...m, [bookingId]: t("auth.networkError") }));
    } finally {
      setVerifying(null);
    }
  }

  if (loading) {
    return <div className="p-6 font-bold text-white">{t("common.loading")}</div>;
  }

  return (
    <div className="space-y-5 pb-28">
      <h1 className="text-3xl font-extrabold text-white">{t("wb.title")}</h1>

      {bookings.length === 0 ? (
        <EmptyState icon="📅" text={t("wb.none")} actionHref="/jobs" actionLabel={t("home.footer.findJobs")} />
      ) : (
        bookings.map((booking) => (
          <div key={booking.id} className="card space-y-3">
            <h2 className="text-xl font-bold text-white">{booking.job?.title}</h2>

            <p className="text-white/80">📍 {booking.job?.location || "-"}</p>

            <p className="font-bold text-yellow-300">
              ₹{booking.job?.budgetMin || 0} - ₹{booking.job?.budgetMax || 0}
            </p>

            <p className="text-white/80">
              {t("owner")}: {booking.owner?.name || "-"}
            </p>

            <span className="badge">
              {bookingStatusKeys[booking.status] ? t(bookingStatusKeys[booking.status]) : booking.status}
            </span>

            <BookingSteps status={booking.status} />

            {/* OTP: sirf confirmed booking par, jab tak kaam shuru nahi hua */}
            {booking.status === "CONFIRMED" && !booking.otpVerified && (
              <div className="space-y-2 rounded-xl border border-white/10 bg-yellow-500/10 p-3">
                <p className="font-bold text-yellow-300">{t("wb.otpHint")}</p>
                <div className="flex gap-2">
                  <input
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    value={otp[booking.id] || ""}
                    onChange={(e) =>
                      setOtp((o) => ({ ...o, [booking.id]: e.target.value.replace(/\D/g, "") }))
                    }
                    placeholder={t("wb.otpPlaceholder")}
                    aria-label={t("wb.otpPlaceholder")}
                    className="w-full rounded-lg p-3 text-lg tracking-[0.3em]"
                  />
                  <button
                    type="button"
                    onClick={() => verifyOtp(booking.id)}
                    disabled={verifying === booking.id}
                    className="btn-primary whitespace-nowrap disabled:opacity-60"
                  >
                    {verifying === booking.id ? t("wb.verifying") : t("wb.startWork")}
                  </button>
                </div>
                {otpMessage[booking.id] && (
                  <p className="text-sm font-bold text-red-300">{otpMessage[booking.id]}</p>
                )}
              </div>
            )}

            {booking.otpVerified && booking.status === "IN_PROGRESS" && (
              <p className="rounded-xl border border-green-400/40 bg-green-500/10 p-3 font-bold text-green-300">
                {t("wb.started")}
              </p>
            )}
          </div>
        ))
      )}
    </div>
  );
}
