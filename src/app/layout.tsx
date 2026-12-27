import type { Metadata } from "next";
import { Space_Grotesk, JetBrains_Mono } from "next/font/google";
import { ThemeProvider } from "next-themes";
import { Toaster } from "sonner";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { createClient } from "@/lib/supabase/server";
import { getViewer } from "@/lib/auth";
import "./globals.css";

const ui = Space_Grotesk({ subsets: ["latin"], variable: "--font-ui" });
const code = JetBrains_Mono({ subsets: ["latin"], variable: "--font-code" });

export const metadata: Metadata = {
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
          <Header username={viewer?.username} unread={unread} />
          <main className="mx-auto max-w-6xl px-4">{children}</main>
          <Footer />
          <Toaster position="bottom-right" />
        </ThemeProvider>
      </body>
    </html>
  );
}
