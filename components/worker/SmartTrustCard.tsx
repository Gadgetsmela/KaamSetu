"use client";

import { useLanguage } from "@/components/LanguageProvider";
import {
  CheckCircle2,
  ShieldCheck,
  Wifi,
  Award,
  Crown,
  AlertCircle,
} from "lucide-react";

type SmartTrustCardProps = {
  trustScore?: number;
  aadhaarVerified?: boolean;
  isOnline?: boolean;
  experienceYears?: number;
  profileStrength?: number;
};

export default function SmartTrustCard({
  trustScore = 0,
  aadhaarVerified = false,
  isOnline = false,
  experienceYears = 0,
  profileStrength = 0,
}: SmartTrustCardProps) {
  const { t } = useLanguage();
  const safeTrustScore = Math.min(Math.max(trustScore, 0), 100);
  const safeProfileStrength = Math.min(Math.max(profileStrength, 0), 100);

  const isTopWorker =
    safeTrustScore >= 80 &&
    safeProfileStrength >= 70 &&
    aadhaarVerified &&
    experienceYears >= 1;

  const trustLevel =
    safeTrustScore >= 80
      ? t("trust.high")
      : safeTrustScore >= 50
      ? t("trust.medium")
      : t("trust.low");

  const trustColorClass =
    safeTrustScore >= 80
      ? "border-emerald-400/40 text-emerald-400"
      : safeTrustScore >= 50
      ? "border-yellow-400/40 text-yellow-400"
      : "border-red-400/40 text-red-400";

  const strengthText =
    safeProfileStrength >= 80
      ? t("trust.strong")
      : safeProfileStrength >= 50
      ? t("trust.good")
      : t("trust.weak");

  return (
    <div className="mt-4 space-y-3">
      {isTopWorker && (
        <div className="rounded-full bg-gradient-to-r from-yellow-300 via-yellow-400 to-amber-600 px-4 py-2 text-center text-xs font-black text-black shadow-[0_0_25px_rgba(250,204,21,0.75)]">
          <Crown className="mr-1 inline h-4 w-4" />
          {t("trust.top")}
        </div>
      )}

      <div className="grid grid-cols-2 gap-3">
        <div
          className={`rounded-2xl border bg-black/70 p-3 text-center shadow-md ${trustColorClass}`}
        >
          <ShieldCheck className="mx-auto mb-1 h-5 w-5" />
          <p className="text-xs text-gray-400">{t("stats.trust")}</p>
          <p className="text-lg font-black">{safeTrustScore}%</p>
          <p className="text-[10px] font-semibold">{trustLevel}</p>
        </div>

        <div
          className={`rounded-2xl border bg-black/70 p-3 text-center shadow-md ${
            aadhaarVerified
              ? "border-emerald-400/40 text-emerald-400"
              : "border-yellow-400/40 text-yellow-400"
          }`}
        >
          {aadhaarVerified ? (
            <CheckCircle2 className="mx-auto mb-1 h-5 w-5" />
          ) : (
            <AlertCircle className="mx-auto mb-1 h-5 w-5" />
          )}

          <p className="text-xs text-gray-400">{t("trust.verification")}</p>
          <p className="text-sm font-bold">
            {aadhaarVerified ? t("trust.aadhaarDone") : t("trust.pending")}
          </p>
        </div>

        <div
          className={`rounded-2xl border bg-black/70 p-3 text-center shadow-md ${
            isOnline
              ? "border-blue-400/40 text-blue-400"
              : "border-gray-500/40 text-gray-400"
          }`}
        >
          <div className="relative mx-auto mb-1 h-5 w-5">
            <Wifi className="h-5 w-5" />
            {isOnline && (
              <span className="absolute -right-1 -top-1 h-2 w-2 animate-ping rounded-full bg-blue-400" />
            )}
          </div>

          <p className="text-xs text-gray-400">{t("trust.status")}</p>
          <p className="text-sm font-bold">
            {isOnline ? t("trust.online") : t("trust.offline")}
          </p>
        </div>

        <div className="rounded-2xl border border-purple-400/40 bg-black/70 p-3 text-center text-purple-400 shadow-md">
          <Award className="mx-auto mb-1 h-5 w-5" />
          <p className="text-xs text-gray-400">{t("trust.experience")}</p>
          <p className="text-sm font-bold">
            {experienceYears > 0 ? t("trust.years", { count: experienceYears }) : t("trust.fresher")}
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
        <div className="mb-2 flex items-center justify-between">
          <p className="text-xs text-gray-400">{t("trust.strength")}</p>
          <p className="text-xs font-bold text-yellow-400">
            {safeProfileStrength}%
          </p>
        </div>

        <div className="h-2 overflow-hidden rounded-full bg-gray-800">
          <div
            className="h-full rounded-full bg-gradient-to-r from-yellow-300 via-yellow-400 to-amber-600 transition-all duration-500"
            style={{ width: `${safeProfileStrength}%` }}
          />
        </div>

        <p className="mt-2 text-xs text-gray-400">{strengthText}</p>
      </div>
    </div>
  );
}