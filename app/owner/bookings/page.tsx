"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import VerifiedBadge from "@/components/VerifiedBadge";
import { useLanguage } from "@/components/LanguageProvider";
import type { MessageKey } from "@/lib/i18n/messages";
import EmptyState from "@/components/EmptyState";
import BookingSteps from "@/components/BookingSteps";

type Booking = {
  id: string;
  status: string;
  otp: string | null;
  otpVerified: boolean;
  workerId: string;
  job?: { title?: string };
  worker?: { name?: string; workerProfile?: { verificationStatus?: string } | null };
};

const bookingStatusKeys: Record<string, MessageKey> = {
  CONFIRMED: "booking.CONFIRMED",
  IN_PROGRESS: "booking.IN_PROGRESS",
  COMPLETED: "booking.COMPLETED",
  REVIEWED: "booking.REVIEWED",
  CANCELLED: "booking.CANCELLED",
};

export default function OwnerBookingsPage() {
  const { t } = useLanguage();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState("");

  async function fetchBookings() {
    try {
      const res = await fetch("/api/owner/bookings", { cache: "no-store" });
      const data = await res.json();
      if (data.success) setBookings(data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchBookings();
  }, []);

  async function updateBooking(bookingId: string, body: Record<string, unknown>) {
    setBusy(bookingId);
    setMessage("");
    try {
      const res = await fetch(`/api/bookings/${bookingId}/progress`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!data.success) setMessage(data.message || t("common.somethingWrong"));
      await fetchBookings();
    } finally {
      setBusy(null);
    }
  }

  if (loading) {
    return <div className="p-6 text-white">{t("common.loading")}</div>;
  }

  return (
    <div className="p-6 text-white">
      <h1 className="mb-6 text-3xl font-bold">{t("ob.title")}</h1>

      {message && <p className="mb-4 rounded-xl bg-red-500/10 p-3 font-bold text-red-300">{message}</p>}

      {bookings.length === 0 ? (
        <EmptyState icon="📅" text={t("wb.none")} actionHref="/owner/jobs/new" actionLabel={t("od.firstJob")} />
      ) : (
        <div className="space-y-4">
          {bookings.map((booking) => (
            <div key={booking.id} className="rounded-2xl border border-white/10 bg-zinc-900 p-5">
              <p className="text-sm text-zinc-400">{booking.job?.title}</p>

              <Link href={`/owner/workers/${booking.workerId}`} className="text-xl font-semibold underline">
                {booking.worker?.name || t("worker")}
              </Link>

              <div className="mt-2">
                <VerifiedBadge status={booking.worker?.workerProfile?.verificationStatus} />
              </div>

              <p className="mt-2 text-green-400">
                {t("trust.status")}:{" "}
                {bookingStatusKeys[booking.status] ? t(bookingStatusKeys[booking.status]) : booking.status}
              </p>

              <BookingSteps status={booking.status} />

              {/* OTP sirf tab tak, jab tak worker ne kaam shuru nahi kiya */}
              {booking.status === "CONFIRMED" && !booking.otpVerified && booking.otp && (
                <div className="mt-3 rounded-xl border border-yellow-400/40 bg-yellow-400/10 p-3">
                  <p className="text-sm text-yellow-200">{t("ob.otpHint")}</p>
                  <p className="mt-1 text-3xl font-black tracking-[0.3em] text-yellow-300">{booking.otp}</p>
                  <button
                    type="button"
                    onClick={() => updateBooking(booking.id, { newOtp: true })}
                    disabled={busy === booking.id}
                    className="mt-2 rounded-lg border border-yellow-400/60 px-3 py-1 text-sm font-bold text-yellow-200 disabled:opacity-60"
                  >
                    {t("ob.newOtp")}
                  </button>
                </div>
              )}

              {booking.status === "IN_PROGRESS" && (
                <button
                  type="button"
                  onClick={() => updateBooking(booking.id, { status: "COMPLETED" })}
                  disabled={busy === booking.id}
                  className="mt-3 rounded-xl bg-yellow-400 px-4 py-2 font-bold text-black disabled:opacity-60"
                >
                  {busy === booking.id ? t("wb.verifying") : t("ob.markCompleted")}
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
