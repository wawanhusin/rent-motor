// app/layout.tsx
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Navbar from "@/components/Navbar";
import { createClient } from "@/utils/supabase/server";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Rental Motor App",
  description: "Sistem persewaan motor modern",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // Mengambil sesi user di Server Side
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased bg-slate-50 text-slate-900`}>
        {/* Mengirim email user ke Navbar Client Component */}
        <Navbar userEmail={user?.email} />
        <main>
          {children}
        </main>
      </body>
    </html>
  );
}