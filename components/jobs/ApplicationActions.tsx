"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useLanguage } from "@/components/LanguageProvider";

export default function ApplicationActions({
  applicationId,
}: {
  applicationId: string;
}) {
  const router = useRouter();
  const { t } = useLanguage();
  const [loading, setLoading] = useState(false);

  const handleAction = async (status: "ACCEPTED" | "REJECTED") => {
    try {
      setLoading(true);

      const res = await fetch(`/api/owner/applications/${applicationId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status }),
      });

      const data = await res.json();

      if (!data.success) {
        alert(data.message || t("common.somethingWrong"));
        return;
      }

      router.refresh();
    } catch (error) {
      console.error("APPLICATION ACTION ERROR:", error);
      alert(t("common.somethingWrong"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex gap-2">
      <button
        type="button"
        disabled={loading}
        onClick={() => handleAction("ACCEPTED")}
        className="rounded-xl bg-yellow-400 px-4 py-2 font-bold text-black disabled:opacity-60"
      >
        {t("oa.accept")}
      </button>

      <button
        type="button"
        disabled={loading}
        onClick={() => handleAction("REJECTED")}
        className="rounded-xl bg-red-500 px-4 py-2 font-bold text-white disabled:opacity-60"
      >
        {t("oa.reject")}
      </button>
    </div>
  );
}