"use client";

import { useEffect, useState } from "react";
import VerifiedBadge from "@/components/VerifiedBadge";

export default function OwnerBookingsPage() {
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBookings();
  }, []);

  async function fetchBookings() {
    try {
      const res = await fetch("/api/owner/bookings");
      const data = await res.json();

      console.log("OWNER BOOKINGS API:", data);

      if (data.success) {
        setBookings(data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="p-6 text-white">
        Loading bookings...
      </div>
    );
  }

  return (
    <div className="p-6 text-white">
      <h1 className="mb-6 text-3xl font-bold">
        Owner Bookings
      </h1>

      <div className="space-y-4">
        {bookings.map((booking) => (
          <div
            key={booking.id}
            className="rounded-2xl border border-yellow-500/30 bg-zinc-900 p-5"
          >
            <h2 className="text-xl font-semibold">
              {booking.worker?.name || "Worker"}
            </h2>

            <div className="mt-2">
              <VerifiedBadge
                status={
                  booking.worker?.workerProfile
                    ?.verificationStatus
                }
              />
            </div>

            <p className="mt-2 text-zinc-300">
              OTP: {booking.otp || "OTP not generated"}
            </p>

            <p className="mt-2 text-green-400">
              Status: Booking Created
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}