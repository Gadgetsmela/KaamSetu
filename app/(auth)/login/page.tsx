import { Suspense } from "react";
import LoginClient from "./LoginClient";

export const metadata = { title: "Login | KaamSetu" };

export default function LoginPage() {
  // useSearchParams ke liye Suspense zaroori hai (warna build fail hota hai)
  return (
    <Suspense fallback={<div className="mx-auto mt-16 max-w-md text-center text-white/60">Loading...</div>}>
      <LoginClient />
    </Suspense>
  );
}
