// Login/signup ke baad kahan bhejna hai.
// `next` sirf app ke andar ka path ho sakta hai ("/worker/dashboard"),
// bahar ki site ("//evil.com", "https://...") nahi, taaki koi login link
// se user ko fake site par na bhej sake.
export function safeNextPath(next: string | null | undefined): string | null {
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.includes("\\")) {
    return null;
  }
  return next;
}

export function dashboardFor(role: string): string {
  if (role === "OWNER") return "/owner/dashboard";
  if (role === "ADMIN") return "/admin/dashboard";
  return "/worker/dashboard";
}
