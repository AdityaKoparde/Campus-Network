import type { Metadata } from "next";
import { Barlow, Shrikhand, Space_Mono } from "next/font/google";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { CAMPUS, SITE } from "@/lib/site";
import { StoreProvider } from "@/lib/store";
import "./globals.css";

const shrikhand = Shrikhand({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-shrikhand",
  display: "swap",
});

const barlow = Barlow({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-barlow",
  display: "swap",
});

const spaceMono = Space_Mono({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-space-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: `${SITE.name} — ${CAMPUS.short} notes, doubts and deadlines`,
  description: `Post the assignment, lab record or problem set you are stuck on, with the paper attached. A classmate from ${CAMPUS.short} picks it up for cash, UPI, a canteen favour, or free.`,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${shrikhand.variable} ${barlow.variable} ${spaceMono.variable}`}
    >
      <body>
        <StoreProvider>
          <TooltipProvider delayDuration={200}>
            <div className="grain" aria-hidden />
            <SiteHeader />
            <main>{children}</main>
            <SiteFooter />
            <Toaster />
          </TooltipProvider>
        </StoreProvider>
      </body>
    </html>
  );
}
