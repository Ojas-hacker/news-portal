import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { LanguageProvider } from "@/context/LanguageContext";
import { SettingsProvider } from "@/context/SettingsContext";
import AnalyticsTracker from "@/components/AnalyticsTracker";

const inter = Inter({ subsets: ["latin"] });

// Dynamically generate metadata by fetching from backend
export async function generateMetadata(): Promise<Metadata> {
  let title = "Global News Portal";
  let description = "Bilingual news portal offering the latest updates.";
  let keywords = "news, global, updates";
  let favicon = "/favicon.ico";

  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/settings`, { next: { revalidate: 60 } });
    if (res.ok) {
      const settings = await res.json();
      title = settings.seo_title || title;
      description = settings.seo_description || description;
      keywords = settings.seo_keywords || keywords;
      if (settings.favicon_url) {
        favicon = settings.favicon_url;
      }
    }
  } catch (e) {
    console.error("Failed to fetch SEO settings", e);
  }

  return {
    title,
    description,
    keywords,
    icons: {
      icon: favicon
    }
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <SettingsProvider>
          <LanguageProvider>
            <AnalyticsTracker />
            {children}
          </LanguageProvider>
        </SettingsProvider>
      </body>
    </html>
  );
}
