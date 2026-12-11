import prisma from "@/lib/prisma";
import { requireRole } from "@/lib/auth/session";

export default async function WorkerNotificationsPage() {
  // Login nahi hai to seedha login page par bhej dega (khali "Please login again" nahi)
  const session = await requireRole("WORKER");
  const user = { userId: session.userId, name: session.name };

const userId = user.userId;

const notifications = await prisma.notification.findMany({
  where: { userId },
  orderBy: { createdAt: "desc" },
});

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold">Notifications</h2>

      {notifications.length === 0 ? (
        <p className="text-sm text-gray-500">No notifications yet.</p>
      ) : (
        notifications.map((notification) => (
          <div key={notification.id} className="rounded-xl border bg-white p-3">
            <p className="font-medium">{notification.title}</p>
            <p className="text-sm text-gray-600">{notification.body}</p>
            <p className="text-xs text-gray-400">{notification.type}</p>
          </div>
        ))
      )}
    </div>
  );
}
