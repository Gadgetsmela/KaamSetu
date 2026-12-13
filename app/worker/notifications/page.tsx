import { redirect } from "next/navigation";

// Notifications ka ek hi page hai (/notifications), jo navbar ki 🔔 bhi kholti hai
export default function WorkerNotificationsPage() {
  redirect("/notifications");
}
