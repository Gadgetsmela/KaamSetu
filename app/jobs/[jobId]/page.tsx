import { redirect } from "next/navigation";

// Job ka detail page ek hi jagah hai: /worker/jobs/[id]. Wahan Apply button
// sirf Worker ko dikhta hai, aur Owner/bina-login user ko sahi message.
// (Pehle ye page uski copy tha, jisme har kisi ko Apply button dikhta tha.)
export default async function JobDetailPage({
  params,
}: {
  params: Promise<{ jobId: string }>;
}) {
  const { jobId } = await params;
  redirect(`/worker/jobs/${jobId}`);
}
