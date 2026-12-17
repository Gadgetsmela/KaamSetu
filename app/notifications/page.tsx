"use client";

import { useEffect, useState } from "react";
import { useLanguage } from "@/components/LanguageProvider";
import type { MessageKey } from "@/lib/i18n/messages";
import EmptyState from "@/components/EmptyState";

type Notification = {
  id: string;
  type: string;
  title: string;
  body: string;
  createdAt: string;
};

// Jaani-pehchaani notification ka title user ki bhasha me; baaki jaisa save hai
const titleKeys: Record<string, MessageKey> = {
  APPLICATION_NEW: "notif.APPLICATION_NEW",
  APPLICATION_ACCEPTED: "notif.APPLICATION_ACCEPTED",
  APPLICATION_REJECTED: "notif.APPLICATION_REJECTED",
  MESSAGE_NEW: "notif.MESSAGE_NEW",
  BOOKING_CONFIRMED: "notif.BOOKING_CONFIRMED",
  JOB_COMPLETED: "notif.JOB_COMPLETED",
  REVIEW_RECEIVED: "notif.REVIEW_RECEIVED",
};

export default function NotificationsPage() {
  const { t } = useLanguage();
  const [items, setItems] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/notifications", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => setItems(d.success ? d.data : []))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-2">
      <h2 className="text-xl font-semibold">{t("notifications")}</h2>
      {loading ? (
        <p className="rounded-xl bg-white p-3">{t("common.loading")}</p>
      ) : items.length === 0 ? (
        <EmptyState icon="🔔" text={t("notif.none")} />
      ) : (
        items.map((n) => (
          <div key={n.id} className="rounded-xl bg-white p-3">
            <p className="font-medium">{titleKeys[n.type] ? t(titleKeys[n.type]) : n.title}</p>
            <p className="text-sm">{n.body}</p>
            <p className="mt-1 text-xs opacity-60">
              {new Date(n.createdAt).toLocaleString("en-IN")}
            </p>
          </div>
        ))
      )}
    </div>
  );
}
