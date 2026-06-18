"use client";

import React from "react";
import Link from "next/link";
import { Newspaper } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useSettings } from "@/context/SettingsContext";
import { fetchAllArticles } from "@/data/api";
import { Article } from "@/types";
import styles from "./Footer.module.css";

const FacebookIcon = ({ size }: { size: number }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>
);

const TwitterIcon = ({ size }: { size: number }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z"/></svg>
);

const YoutubeIcon = ({ size }: { size: number }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33 2.78 2.78 0 0 0 1.94 2c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.33 29 29 0 0 0-.46-5.33z"/><polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02"/></svg>
);

export default function Footer() {
  const { t, locale } = useLanguage();
  const settings = useSettings();
  
  const [evenMoreNews, setEvenMoreNews] = React.useState<Article[]>([]);
  const [categories, setCategories] = React.useState<any[]>([]);
  const [visitorCount, setVisitorCount] = React.useState<number | null>(null);

  React.useEffect(() => {
    // Fetch articles
    fetchAllArticles().then(articles => {
      setEvenMoreNews(articles.slice(0, 3));
    });

    // Fetch categories
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/categories`)
      .then(res => res.json())
      .then(data => setCategories(data))
      .catch(err => console.error(err));

    // Fetch visitor count
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/track/count`)
      .then(res => res.json())
      .then(data => setVisitorCount(data.totalVisitors))
      .catch(err => console.error(err));
  }, []);

  return (
    <footer className={styles.footer}>
      <div className={styles.container}>
        <div className={styles.grid}>
          <div className={styles.aboutColumn}>
            <Link href="/" className={styles.logo}>
              {settings.logo_url ? (
                <img src={settings.logo_url} alt={settings.site_name} style={{ height: '32px', objectFit: 'contain' }} />
              ) : (
                <Newspaper size={28} style={{ color: "var(--primary)" }} />
              )}
              <span>{settings.site_name}</span>
            </Link>
            <p className={styles.description}>
              {settings.seo_description}
            </p>
            <div className={styles.contactEmail}>
              Contact us: <a href={`mailto:${settings.contact_email}`}>{settings.contact_email}</a>
            </div>
            <div className={styles.social}>
              {settings.social_facebook && (
                <a href={settings.social_facebook} className={styles.socialIcon} aria-label="Facebook" target="_blank" rel="noopener noreferrer">
                  <FacebookIcon size={18} />
                </a>
              )}
              {settings.social_twitter && (
                <a href={settings.social_twitter} className={styles.socialIcon} aria-label="Twitter" target="_blank" rel="noopener noreferrer">
                  <TwitterIcon size={18} />
                </a>
              )}
              {settings.social_youtube && (
                <a href={settings.social_youtube} className={styles.socialIcon} aria-label="Youtube" target="_blank" rel="noopener noreferrer">
                  <YoutubeIcon size={18} />
                </a>
              )}
            </div>
          </div>
          
          <div className={styles.column}>
            <h3 className={styles.title}>{t.footer.evenMoreNews}</h3>
            <div className={styles.recentPosts}>
              {evenMoreNews.map(article => (
                <Link key={article.id} href={`/article/${article.id}`} className={styles.recentPost}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={article.image} alt={article.title[locale]} className={styles.recentThumb} />
                  <div className={styles.recentDetails}>
                    <h4 className={styles.recentTitle}>{article.title[locale]}</h4>
                    <span className={styles.recentDate}>
                      {new Date(article.publishedAt).toLocaleDateString(locale === 'hi' ? 'hi-IN' : 'en-US', { day: 'numeric', month: 'long', year: 'numeric' })}
                    </span>
                  </div>
                </Link>
              ))}
              {evenMoreNews.length === 0 && (
                <span style={{color: '#64748b'}}>Loading articles...</span>
              )}
            </div>
          </div>

          <div className={styles.column}>
            <h3 className={styles.title}>{t.categories.title}</h3>
            <ul className={styles.links}>
              {categories.map((cat: any) => (
                <li key={cat.id}>
                  <Link href={`/category/${cat.slug}`} className={styles.link}>
                    {locale === 'hi' && cat.name_hi ? cat.name_hi : cat.name_en}
                  </Link>
                </li>
              ))}
              {categories.length === 0 && (
                <li style={{color: '#64748b'}}>Loading categories...</li>
              )}
            </ul>
          </div>
        </div>
        
        <div className={styles.subFooter}>
          <div className={styles.subFooterLinks}>
            <Link href="/about">{t.footer.about}</Link>
            <Link href="/feedback">{t.footer.feedback}</Link>
            <Link href="/contact">{t.footer.contact}</Link>
            <Link href="/privacy">{t.footer.privacy}</Link>
          </div>
          <div className={styles.copyright}>
            <p>&copy; {new Date().getFullYear()} {settings.site_name}. {t.footer.rights}.</p>
            <div className={styles.visitorCount}>
              <span>
                You&apos;re Visitor No. <strong>{visitorCount !== null ? visitorCount.toLocaleString() : '...'}</strong>
              </span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
