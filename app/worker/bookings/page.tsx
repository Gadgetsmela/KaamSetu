"use client";

import { useEffect, useState } from "react";

export default function WorkerBookingsPage() {
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchBookings() {
      try {
        const res = await fetch("/api/worker/bookings", {
          credentials: "include",
        });

        const data = await res.json();
        console.log("WORKER BOOKINGS API:", data);

        if (data.success) {
          setBookings(data.data);
        }
      } catch (error) {
        console.error("Worker bookings error:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchBookings();
  }, []);

  if (loading) {
    return <div className="p-6 font-bold text-white">Loading bookings...</div>;
  }

  return (
    <div className="space-y-5 pb-28">
      <h1 className="text-3xl font-extrabold text-white">My Bookings</h1>

      {bookings.length === 0 ? (
        <div className="card font-bold text-white">No bookings yet.</div>
      ) : (
        bookings.map((booking) => (
          <div key={booking.id} className="card space-y-3">
            <h2 className="text-xl font-bold text-white">
              {booking.job?.title || "Job"}
            </h2>

            <p className="text-white/80">
              📍 {booking.job?.location || "Location not available"}
            </p>

            <p className="font-bold text-yellow-300">
              ₹{booking.job?.budgetMin || 0} - ₹{booking.job?.budgetMax || 0}
            </p>

            <p className="text-white/80">
              Owner: {booking.owner?.name || "Owner"}
            </p>

            <p className="rounded-xl border border-yellow-500/30 bg-yellow-500/10 p-3 font-bold text-yellow-300">
              {booking.otpVerified
                ? "Kaam shuru ho gaya ✅"
                : "Kaam par pahunch kar Owner se OTP lein aur enter karein"}
            </p>
            
            <p className="text-white/80">
              OTP Verified: {booking.otpVerified ? "Yes ✅" : "No ❌"}
            </p>

            <span className="badge">
              {booking.status || "PENDING"}
            </span>
          </div>
        ))
      )}
    </div>
  );
}