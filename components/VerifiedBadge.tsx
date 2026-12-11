type Props = {
  status?: "PENDING" | "APPROVED" | "REJECTED" | string | null;
};

export default function VerifiedBadge({ status }: Props) {
  if (status === "APPROVED") {
    return (
      <span className="inline-flex items-center rounded-full border border-emerald-400/50 bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-300">
        ✅ Verified Worker
      </span>
    );
  }

  if (status === "REJECTED") {
    return (
      <span className="inline-flex items-center rounded-full border border-red-400/50 bg-red-500/15 px-3 py-1 text-xs font-bold text-red-300">
        ❌ Verification Rejected
      </span>
    );
  }

  return (
    <span className="inline-flex items-center rounded-full border border-yellow-400/50 bg-yellow-500/15 px-3 py-1 text-xs font-bold text-yellow-300">
      ⏳ Verification Pending
    </span>
  );
}