import type { Metadata } from "next";
import { Space_Grotesk, JetBrains_Mono } from "next/font/google";
import { ThemeProvider } from "next-themes";
import { Toaster } from "sonner";
import { Suspense } from "react";
import { MobileNav } from "@/components/layout/mobile-nav";
import { UrlToast } from "@/components/layout/url-toast";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { createClient } from "@/lib/supabase/server";
import { getViewer } from "@/lib/auth";
import "./globals.css";

const ui = Space_Grotesk({ subsets: ["latin"], variable: "--font-ui" });
const code = JetBrains_Mono({ subsets: ["latin"], variable: "--font-code" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: "DPIHEROX",
  description: "A community for security researchers, bug hunters and CTF players.",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const viewer = await getViewer();
  let unread = 0;
  if (viewer) {
    const db = await createClient();
    const { count } = await db.from("notifications").select("*", { count: "exact", head: true })
      .eq("user_id", viewer.id).is("read_at", null);
    unread = count ?? 0;
  }
  return (
    <html lang="en" className={`${ui.variable} ${code.variable}`} suppressHydrationWarning>
      <body>
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>
          <Header unread={unread}
            user={viewer ? { username: viewer.username, avatarUrl: viewer.avatar_url, staff: viewer.role !== "member" } : undefined} />
          <a href="#content" className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded focus:bg-neon focus:px-3 focus:py-2 focus:text-bg">Skip to content</a>
          <main id="content" tabIndex={-1} className="mx-auto max-w-6xl px-4">{children}</main>
          <Footer />
          <div className="h-16 md:hidden" />
          <MobileNav />
          <Toaster position="top-center" />
          <Suspense><UrlToast /></Suspense>
        </ThemeProvider>
      </body>
    </html>
  );
}
