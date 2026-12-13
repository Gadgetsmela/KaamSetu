import { redirect } from "next/navigation";

// Booking ki saari jaankari (aur OTP enter karna) /worker/bookings par hai
export default function WorkerBookingDetailPage() {
  redirect("/worker/bookings");
}
