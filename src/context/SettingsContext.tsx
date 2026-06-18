"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";

export interface SiteSettings {
  site_name: string;
  seo_title: string;
  seo_description: string;
  seo_keywords: string;
  contact_email: string;
  logo_url: string;
  favicon_url: string;
  social_facebook: string;
  social_twitter: string;
  social_youtube: string;
  page_about: string;
  page_privacy: string;
}

const defaultSettings: SiteSettings = {
  site_name: 'GlobalNews',
  seo_title: 'Global News Portal',
  seo_description: 'Bilingual news portal offering the latest updates.',
  seo_keywords: 'news, global, updates',
  contact_email: 'info@globalnews.in',
  logo_url: '',
  favicon_url: '',
  social_facebook: '',
  social_twitter: '',
  social_youtube: '',
  page_about: '<h1>About Us</h1><p>Welcome to our news portal.</p>',
  page_privacy: '<h1>Privacy Policy</h1><p>We respect your privacy.</p>'
};

const SettingsContext = createContext<SiteSettings>(defaultSettings);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<SiteSettings>(defaultSettings);

  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/settings`)
      .then(res => res.json())
      .then(data => {
        if (data && Object.keys(data).length > 0) {
          setSettings({
            site_name: data.site_name || defaultSettings.site_name,
            seo_title: data.seo_title || defaultSettings.seo_title,
            seo_description: data.seo_description || defaultSettings.seo_description,
            seo_keywords: data.seo_keywords || defaultSettings.seo_keywords,
            contact_email: data.contact_email || defaultSettings.contact_email,
            logo_url: data.logo_url || '',
            favicon_url: data.favicon_url || '',
            social_facebook: data.social_facebook || '',
            social_twitter: data.social_twitter || '',
            social_youtube: data.social_youtube || '',
            page_about: data.page_about || defaultSettings.page_about,
            page_privacy: data.page_privacy || defaultSettings.page_privacy
          });
        }
      })
      .catch(err => console.error("Failed to fetch settings", err));
  }, []);

  return (
    <SettingsContext.Provider value={settings}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  return useContext(SettingsContext);
}
