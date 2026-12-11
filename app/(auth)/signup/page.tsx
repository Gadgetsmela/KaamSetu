import { Suspense } from "react";
import SignupClient from "./SignupClient";

// useSearchParams() wale client component ko Suspense chahiye (production build ke liye)
export default function SignupPage() {
  return (
    <Suspense fallback={<div className="p-6 text-center">Loading...</div>}>
      <SignupClient />
    </Suspense>
  );
}
