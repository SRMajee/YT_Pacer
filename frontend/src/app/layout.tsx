import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { ThemeProvider } from "next-themes";
import { Analytics } from "@vercel/analytics/next";
import { NavigationProgressProvider } from "@/components/navigation-progress";
import { FaqSection } from "@/components/faq-section";
import { SiteFooter } from "@/components/site-footer";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const ogTitle = "YT Pacer — YouTube Playlist Length Calculator & Study Planner";
const ogDescription =
  "Fast, zero-ad YouTube playlist duration calculator, non-linear progress tracker, and .ics study planner.";

export const metadata: Metadata = {
  metadataBase: new URL("https://yt-pacer.vercel.app"),
  title: ogTitle,
  description: ogDescription,
  openGraph: {
    title: ogTitle,
    description: ogDescription,
    url: "https://yt-pacer.vercel.app",
    siteName: "YT Pacer",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: ogTitle,
    description: ogDescription,
  },
  verification: {
    google: "8jb78H_I5xUCYutviXdW7vfFmBxeUSoCcun6lFuWLbk",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} min-h-screen antialiased`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <NavigationProgressProvider>
            <div className="flex min-h-screen flex-col pb-14">
              <div className="flex-1">{children}</div>
              <FaqSection />
              <SiteFooter />
            </div>
          </NavigationProgressProvider>
        </ThemeProvider>
        <Analytics />
      </body>
    </html>
  );
}
