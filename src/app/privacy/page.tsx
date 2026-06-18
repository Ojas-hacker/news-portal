"use client";

import { useSettings } from "@/context/SettingsContext";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

export default function PrivacyPage() {
  const settings = useSettings();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Header />
      <main className="container" style={{ padding: '4rem 1rem', minHeight: '60vh' }}>
        <div 
          style={{ maxWidth: '800px', margin: '0 auto', lineHeight: '1.8' }}
          dangerouslySetInnerHTML={{ __html: settings.page_privacy }}
        />
      </main>
      <Footer />
    </div>
  );
}
