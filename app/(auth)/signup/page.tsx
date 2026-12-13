import { Suspense } from "react";
import SignupClient from "./SignupClient";

// Pehle ye file SignupClient.tsx ki poori copy thi. Ab form ek hi jagah hai.
// Suspense zaroori hai kyunki form URL (?role=) padhta hai.
export default function SignupPage() {
  return (
    <Suspense fallback={null}>
      <SignupClient />
    </Suspense>
  );
}
