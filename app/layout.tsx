import { Footer } from "@/components/layout/footer";
import { TopNavbar } from "@/components/layout/top-navbar";
import QueryProvider from "@/components/providers/query-provider";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AssistantLauncher } from "@/features/assistant/components/assistant-launcher";
import {
  getAssistantConfig,
  isAssistantKeyConfigured,
} from "@/features/assistant/services/config.service";
import { getQuestCoverImage } from "@/features/quests/services/quest.service";
import { getSiteUrl } from "@/lib/base-url";
import { getSettings, getSiteViews } from "@/lib/settings";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import type { Metadata } from "next";
import { Geist_Mono, JetBrains_Mono } from "next/font/google";
import { ReactNode, Suspense } from "react";
import "./globals.css";

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Thu Rein Htet",
    template: "%s | Thu Rein Htet's Portfolio",
  },
  description:
    "Software developer who enjoys building modern web, mobile and software applications using React, Next.js. Focusing on creating clean, efficient, and user-friendly solutions using modern technologies. My goal is to turn ideas into functional and scalable digital products.",
  keywords: [
    "Thu Rein Htet",
    "React Developer",
    "React Native Developer",
    "Typescript Developer",
    "TypeScript",
    "JavaScript",
    "Next.js",
    "React",
    "React Native",
    "Node.js",
    "Express.js",
    "Expo",
    "Web Developer",
    "Frontend Developer",
    "Backend Developer",
    "Myanmar Developer",
  ],
  authors: [{ name: "Thu Rein Htet" }],
  creator: "Thu Rein Htet",
  publisher: "Thu Rein Htet",
  metadataBase: new URL(getSiteUrl()),
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    title: "Thu Rein Htet - Software Developer from Myanmar",
    description:
      "Software developer who enjoys building modern web, mobile and software applications using React, Next.js. My goal is to turn ideas into functional and scalable digital products.",
    siteName: "Thu Rein Htet Portfolio",
    images: [
      {
        url: "/TRH.png",
        width: 1200,
        height: 630,
        alt: "Thu Rein Htet - Software Developer from Myanmar",
      },
    ],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  const [settings, siteViews, assistantConfig, questsImage] = await Promise.all(
    [
      getSettings(),
      // Read live (uncached) so the navbar reflects the latest count
      // immediately after the homepage has incremented it.
      getSiteViews(),
      getAssistantConfig(),
      getQuestCoverImage(),
    ],
  );

  const viewCount = siteViews.toLocaleString();
  // Hidden unless a key is configured and the owner has switched it on.
  const assistantAvailable =
    isAssistantKeyConfigured() && assistantConfig.enabled;

  return (
    <html lang="en">
      <body
        className={`${jetbrainsMono.variable} ${geistMono.variable} antialiased font-sans`}
      >
        <QueryProvider>
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:absolute focus:z-[100] focus:bg-primary focus:text-background focus:px-4 focus:py-2 focus:text-sm focus:font-medium"
          >
            Skip to main content
          </a>
          <main className="min-h-screen">
            <div className="mx-auto flex w-full flex-col justify-center">
              <TopNavbar
                viewCount={viewCount}
                githubUrl={settings.githubUrl || ""}
                linkedinUrl={settings.linkedinUrl || ""}
                emailUrl={settings.emailUrl || ""}
                questsImage={questsImage}
              />
              <Suspense>
                <TooltipProvider>
                  <div id="main-content">{children}</div>
                </TooltipProvider>
              </Suspense>
            </div>
            {/* With the assistant on, toasts stack above its floating button. */}
            <Toaster
              {...(assistantAvailable && {
                offset: { right: 24, bottom: 44 },
                mobileOffset: { bottom: 76 },
              })}
            />
          </main>
          <Footer />
          {assistantAvailable && (
            <>
              <AssistantLauncher />
            </>
          )}
        </QueryProvider>
        <SpeedInsights />
        <Analytics />
      </body>
    </html>
  );
}
