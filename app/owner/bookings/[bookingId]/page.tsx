import { redirect } from "next/navigation";

// Booking ke saare kaam (OTP dekhna, kaam complete karna) /owner/bookings par hain
export default function OwnerBookingDetails() {
  redirect("/owner/bookings");
}
