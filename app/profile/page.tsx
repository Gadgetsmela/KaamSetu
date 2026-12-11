import { redirect } from "next/navigation";
import { getUser } from "@/lib/getUser";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const user = await getUser();

  if (!user) {
    redirect("/login");
  }

  if (user.role === "WORKER") {
    redirect("/worker/profile");
  }

  if (user.role === "OWNER") {
    redirect("/owner/profile");
  }

  if (user.role === "ADMIN") {
    redirect("/admin/dashboard");
  }

  redirect("/");
}