import "./globals.css";
import SiteHeader from "@/components/SiteHeader";

export const metadata = {
  title: "KaamSetu",
  description: "Trusted Local Hiring Platform",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#050507] text-white">
        
        {/* PREMIUM NAVBAR: login ke hisaab se badalta hai */}
        <SiteHeader />

        {/* PAGE CONTENT */}
        <main className="mx-auto max-w-7xl p-4">
          {children}
        </main>
      </body>
    </html>
  );
}