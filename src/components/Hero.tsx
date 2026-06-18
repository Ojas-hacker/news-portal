"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Clock } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { fetchBreakingNews } from "@/data/api";
import { Article } from "@/types";
import styles from "./Hero.module.css";

export default function Hero() {
  const { t, locale } = useLanguage();
  const [breakingNews, setBreakingNews] = useState<Article | undefined>(undefined);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const news = await fetchBreakingNews();
        setBreakingNews(news);
      } catch (err) {
        console.error("Failed to fetch breaking news", err);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  if (loading || !breakingNews) return null;

  return (
    <section className={styles.hero}>
      <div className={styles.imageContainer}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img 
          src={breakingNews.image} 
          alt={breakingNews.title[locale]} 
          className={styles.image}
        />
        <div className={styles.overlay}></div>
      </div>
      
      <div className={styles.content}>
        <div className={styles.badgeContainer}>
          <span className={styles.badge}>{t.hero.breaking}</span>
        </div>
        
        <h1 className={styles.title}>{breakingNews.title[locale]}</h1>
        
        <div className={styles.meta}>
          <div className={styles.metaItem}>
            <span style={{ fontWeight: 600, color: 'var(--primary)', textTransform: 'uppercase' }}>
              {t.navbar[breakingNews.category as keyof typeof t.navbar] || breakingNews.category}
            </span>
          </div>
          <div className={styles.metaItem}>
            <Clock size={16} />
            <span>{new Date(breakingNews.publishedAt).toLocaleDateString(locale === 'hi' ? 'hi-IN' : 'en-US', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
          </div>
        </div>

        <Link href={`/article/${breakingNews.id}`} className={styles.readMore}>
          {t.hero.readMore} <ArrowRight size={18} />
        </Link>
      </div>
    </section>
  );
}
