"use client";

import React, { use, useEffect, useState } from "react";
import Header from "@/components/Header";
import { useLanguage } from "@/context/LanguageContext";
import { fetchArticleById, fetchArticlesByCategory } from "@/data/api";
import { Article } from "@/types";
import { ArrowLeft, Clock, User, Eye, MessageSquare, MessageCircle } from "lucide-react";
import NewsGrid from "@/components/NewsGrid";
import { useRouter } from "next/navigation";
import styles from "./Article.module.css";

const FacebookIcon = ({ size }: { size: number }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>
);

const TwitterIcon = ({ size }: { size: number }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z"/></svg>
);

export default function ArticlePage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const { id } = resolvedParams;
  const { t, locale } = useLanguage();
  const router = useRouter();
  
  const [loading, setLoading] = useState(true);
  const [article, setArticle] = useState<Article | undefined>(undefined);
  const [related, setRelated] = useState<Article[]>([]);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const articleData = await fetchArticleById(id);
        setArticle(articleData);
        if (articleData) {
          const relatedData = await fetchArticlesByCategory(articleData.category, 3);
          // Filter out the current article from related
          setRelated(relatedData.filter(a => a.id !== articleData.id).slice(0, 3));
        }
      } catch (err) {
        console.error("Failed to load article", err);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [id]);

  if (loading) {
    return (
      <>
        <Header />
        <main className="container" style={{ textAlign: 'center', padding: '6rem 0' }}>
          <h2>Loading article...</h2>
        </main>
      </>
    );
  }

  if (!article) {
    return (
      <>
        <Header />
        <main className="container" style={{ textAlign: 'center', padding: '6rem 0' }}>
          <h2>Article not found</h2>
          <button onClick={() => router.push('/')} className="btn btn-primary" style={{ marginTop: '1rem' }}>
            {t.article.back}
          </button>
        </main>
      </>
    );
  }

  return (
    <>
      <Header />
      <article className={styles.articleContainer}>
        <div className={styles.backBtnContainer}>
          <button onClick={() => router.back()} className={styles.backBtn}>
            <ArrowLeft size={20} />
            {t.article.back}
          </button>
        </div>

        <span className={styles.category}>
          {t.navbar[article.category as keyof typeof t.navbar] || article.category}
        </span>
        
        <h1 className={styles.title}>{article.title[locale]}</h1>
        
        <div className={styles.meta}>
          <div className={styles.metaItem}>
            <User size={18} />
            <span>{t.article.by} {article.author[locale]}</span>
          </div>
          <div className={styles.metaItem}>
            <Clock size={18} />
            <span>
              {t.article.publishedOn} {new Date(article.publishedAt).toLocaleDateString(locale === 'hi' ? 'hi-IN' : 'en-US', { day: 'numeric', month: 'long', year: 'numeric' })}
            </span>
          </div>
          <div className={styles.metaItem}>
            <Eye size={18} />
            <span>{(article.id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0) % 500) + 100}</span>
          </div>
          <div className={styles.metaItem}>
            <MessageSquare size={18} />
            <span>0</span>
          </div>
        </div>

        <div className={styles.shareSection}>
          <span className={styles.shareTitle}>SHARE</span>
          <button className={`${styles.socialBtn} ${styles.socialFacebook}`} aria-label="Share on Facebook"><FacebookIcon size={18} /></button>
          <button className={`${styles.socialBtn} ${styles.socialTwitter}`} aria-label="Share on Twitter"><TwitterIcon size={18} /></button>
          <button className={`${styles.socialBtn} ${styles.socialWhatsapp}`} aria-label="Share on WhatsApp"><MessageCircle size={18} /></button>
        </div>

        <div className={styles.imageContainer}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={article.image} alt={article.title[locale]} className={styles.image} />
        </div>

        <div className={styles.content}>
          {article.content[locale].split('\n').map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}
        </div>

        <div className={styles.shareSectionBottom}>
          <span className={styles.shareTitle}>SHARE</span>
          <button className={`${styles.socialBtn} ${styles.socialFacebook}`} aria-label="Share on Facebook"><FacebookIcon size={18} /></button>
          <button className={`${styles.socialBtn} ${styles.socialTwitter}`} aria-label="Share on Twitter"><TwitterIcon size={18} /></button>
          <button className={`${styles.socialBtn} ${styles.socialWhatsapp}`} aria-label="Share on WhatsApp"><MessageCircle size={18} /></button>
        </div>

        <div className={styles.relatedSection}>
          <NewsGrid 
            title="RELATED ARTICLES" 
            articles={related} 
            icon={<Clock size={24} className="text-primary" />} 
          />
        </div>
      </article>
    </>
  );
}
