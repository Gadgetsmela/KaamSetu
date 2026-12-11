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
  const safeTrustScore = Math.min(Math.max(trustScore, 0), 100);
  const safeProfileStrength = Math.min(Math.max(profileStrength, 0), 100);

  const isTopWorker =
    safeTrustScore >= 80 &&
    safeProfileStrength >= 70 &&
    aadhaarVerified &&
    experienceYears >= 1;

  const trustLevel =
    safeTrustScore >= 80
      ? "High Trust"
      : safeTrustScore >= 50
      ? "Medium Trust"
      : "Low Trust";

  const trustColorClass =
    safeTrustScore >= 80
      ? "border-emerald-400/40 text-emerald-400"
      : safeTrustScore >= 50
      ? "border-yellow-400/40 text-yellow-400"
      : "border-red-400/40 text-red-400";

  const strengthText =
    safeProfileStrength >= 80
      ? "Strong profile — owners trust this worker faster."
      : safeProfileStrength >= 50
      ? "Good profile — add Aadhaar and more details to improve."
      : "Complete your profile to improve trust and visibility.";

  return (
    <div className="mt-4 space-y-3">
      {isTopWorker && (
        <div className="rounded-full bg-gradient-to-r from-yellow-300 via-yellow-400 to-amber-600 px-4 py-2 text-center text-xs font-black text-black shadow-[0_0_25px_rgba(250,204,21,0.75)]">
          <Crown className="mr-1 inline h-4 w-4" />
          Top Worker
        </div>
      )}

      <div className="grid grid-cols-2 gap-3">
        <div
          className={`rounded-2xl border bg-black/70 p-3 text-center shadow-md ${trustColorClass}`}
        >
          <ShieldCheck className="mx-auto mb-1 h-5 w-5" />
          <p className="text-xs text-gray-400">Trust Score</p>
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

          <p className="text-xs text-gray-400">Verification</p>
          <p className="text-sm font-bold">
            {aadhaarVerified ? "Aadhaar Done" : "Pending"}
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

          <p className="text-xs text-gray-400">Status</p>
          <p className="text-sm font-bold">
            {isOnline ? "Online" : "Offline"}
          </p>
        </div>

        <div className="rounded-2xl border border-purple-400/40 bg-black/70 p-3 text-center text-purple-400 shadow-md">
          <Award className="mx-auto mb-1 h-5 w-5" />
          <p className="text-xs text-gray-400">Experience</p>
          <p className="text-sm font-bold">
            {experienceYears > 0 ? `${experienceYears}+ Years` : "Fresher"}
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
        <div className="mb-2 flex items-center justify-between">
          <p className="text-xs text-gray-400">Profile Strength</p>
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