import type { Metadata } from "next";
import { Inter, Manrope } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import { Toaster } from "sonner";
import { OnboardingModal } from "@/components/OnboardingModal";
import { ThemeProvider } from "@/components/ThemeProvider";
import { Navbar } from "@/components/layout/Navbar";

// Removed Geist

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope" });

export const metadata: Metadata = {
  title: "AdventureBound - Travel Social Platform",
  description: "Connect with others to join adventurous travel ideas.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={cn("light", "font-sans")} suppressHydrationWarning>
      <head>
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" rel="stylesheet" />
      </head>
      <body
        className={`${inter.variable} ${manrope.variable} font-body bg-surface text-on-surface selection:bg-primary-container selection:text-on-primary-container min-h-screen flex flex-col`}
        suppressHydrationWarning
      >
        <ThemeProvider attribute="class" defaultTheme="light" disableTransitionOnChange>
           <Navbar />
           <main className="flex-1 pb-20 md:pb-0">
              {children}
           </main>
           <footer className="py-8 mt-auto border-t border-outline-variant/10 text-center text-sm font-bold tracking-widest uppercase text-on-surface-variant bg-surface pb-28 md:pb-8">
              WanderMatch &copy; 2026 &mdash; The Digital Sanctuary
           </footer>
           <Toaster position="bottom-center" richColors />
           <OnboardingModal />
        </ThemeProvider>
      </body>
    </html>
  );
}
