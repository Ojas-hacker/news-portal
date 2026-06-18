"use client";

import React from "react";
import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";
import { Article } from "@/types";
import styles from "./NewsGrid.module.css";

interface NewsGridProps {
  title: string;
  icon?: React.ReactNode;
  articles: Article[];
}

export default function NewsGrid({ title, icon, articles }: NewsGridProps) {
  const { t, locale } = useLanguage();

  if (!articles.length) return null;

  return (
    <section className={styles.gridContainer}>
      <div className={styles.header}>
        <h2 className={styles.title}>
          {icon}
          {title}
        </h2>
      </div>

      <div className={styles.grid}>
        {articles.map((article) => (
          <article key={article.id} className={`card ${styles.card}`}>
            <div className={styles.imageContainer}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={article.image} alt={article.title[locale]} className={styles.image} />
            </div>
            
            <div className={styles.content}>
              <div className={styles.meta}>
                <span className={styles.category}>
                  {t.navbar[article.category as keyof typeof t.navbar] || article.category}
                </span>
                <span>•</span>
                <span>{new Date(article.publishedAt).toLocaleDateString(locale === 'hi' ? 'hi-IN' : 'en-US', { day: 'numeric', month: 'short' })}</span>
              </div>
              
              <Link href={`/article/${article.id}`}>
                <h3 className={styles.cardTitle}>{article.title[locale]}</h3>
              </Link>
              
              <p className={styles.excerpt}>{article.excerpt[locale]}</p>
              
              <div className={styles.footer}>
                <span className={styles.author}>{article.author[locale]}</span>
                <Link href={`/article/${article.id}`} className="text-primary" style={{ fontWeight: 600, fontSize: '0.875rem' }}>
                  {t.hero.readMore}
                </Link>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
