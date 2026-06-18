"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Newspaper, Search, Menu, Cloud, Calendar } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useSettings } from "@/context/SettingsContext";
import styles from "./Header.module.css";

export default function Header() {
  const { locale, setLocale, t } = useLanguage();
  const settings = useSettings();
  const [currentDate, setCurrentDate] = useState("");
  const [weatherTemp, setWeatherTemp] = useState<number | null>(null);

  useEffect(() => {
    const dateOptions: Intl.DateTimeFormatOptions = { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    };
    setCurrentDate(new Date().toLocaleDateString(locale === 'hi' ? 'hi-IN' : 'en-US', dateOptions));
  }, [locale]);

  useEffect(() => {
    // Fetch live weather for Dehradun (Latitude: 30.3165, Longitude: 78.0322)
    fetch('https://api.open-meteo.com/v1/forecast?latitude=30.3165&longitude=78.0322&current_weather=true')
      .then(res => res.json())
      .then(data => {
        if (data && data.current_weather) {
          setWeatherTemp(Math.round(data.current_weather.temperature));
        }
      })
      .catch(err => console.error('Failed to fetch weather:', err));
  }, []);

  const [categories, setCategories] = useState([]);

  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/categories`)
      .then(res => res.json())
      .then(data => setCategories(data))
      .catch(err => console.error('Failed to fetch categories:', err));
  }, []);

  return (
    <header className={styles.header}>
      <div className={styles.topBar}>
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.85rem', color: 'var(--muted)' }}>
          <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
              <Cloud size={16} />
              <span>Dehradun {weatherTemp !== null ? `${weatherTemp}°C` : '...'}</span>
            </div>
            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
              <Calendar size={16} />
              <span>{currentDate}</span>
            </div>
          </div>
          <div className={styles.langToggle}>
            <button 
              className={`${styles.langBtn} ${locale === 'en' ? styles.langBtnActive : ''}`}
              onClick={() => setLocale('en')}
            >
              EN
            </button>
            <button 
              className={`${styles.langBtn} ${locale === 'hi' ? styles.langBtnActive : ''}`}
              onClick={() => setLocale('hi')}
            >
              HI
            </button>
          </div>
        </div>
      </div>
      
      <div className={`container ${styles.navContainer}`}>
        <Link href="/" className={styles.logo}>
          {settings.logo_url ? (
            <img src={settings.logo_url} alt={settings.site_name} style={{ height: '32px', objectFit: 'contain' }} />
          ) : (
            <Newspaper size={28} className="text-primary" />
          )}
          <span>{settings.site_name}</span>
        </Link>

        <nav className={styles.navLinks}>
          {categories.map((cat: any) => (
            <Link key={cat.id} href={`/category/${cat.slug}`} className={styles.navLink}>
              {locale === 'hi' && cat.name_hi ? cat.name_hi : cat.name_en}
            </Link>
          ))}
          {categories.length === 0 && (
            <span style={{color: '#64748b'}}>Loading categories...</span>
          )}
        </nav>

        <div className={styles.actions}>
          <button className="btn-icon" aria-label="Search">
            <Search size={20} />
          </button>
          
          <button className="btn-icon md:hidden" aria-label="Menu" style={{ display: 'none' /* We can handle mobile menu later */ }}>
            <Menu size={24} />
          </button>
        </div>
      </div>
    </header>
  );
}
