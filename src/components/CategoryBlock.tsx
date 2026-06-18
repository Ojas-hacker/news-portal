import React from "react";
import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";
import { Article } from "@/types";
import styles from "./CategoryBlock.module.css";

interface CategoryBlockProps {
  title: string;
  articles: Article[];
  headerColor?: string;
}

export default function CategoryBlock({ title, articles, headerColor = "var(--primary)" }: CategoryBlockProps) {
  const { locale, t } = useLanguage();

  if (!articles || articles.length === 0) return null;

  const featured = articles.slice(0, 2);
  const compact = articles.slice(2, 6);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString(locale === 'hi' ? 'hi-IN' : 'en-US', { 
      day: 'numeric', month: 'long', year: 'numeric' 
    });
  };

  return (
    <div className={styles.block}>
      <div className={styles.header} style={{ borderColor: headerColor }}>
        <h3 className={styles.title} style={{ color: headerColor }}>{title}</h3>
      </div>

      <div className={styles.featuredGrid}>
        {featured.map(article => (
          <Link key={article.id} href={`/article/${article.id}`} className={styles.featuredItem}>
            <div className={styles.featuredImageContainer}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={article.image} alt={article.title[locale]} className={styles.featuredImage} />
            </div>
            <h4 className={styles.featuredTitle}>{article.title[locale]}</h4>
            <div className={styles.meta}>
              <span className={styles.author}>{article.author[locale]}</span>
              <span>-</span>
              <span>{formatDate(article.publishedAt)}</span>
            </div>
          </Link>
        ))}
      </div>

      {compact.length > 0 && (
        <div className={styles.compactGrid}>
          {compact.map(article => (
            <Link key={article.id} href={`/article/${article.id}`} className={styles.compactItem}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={article.image} alt={article.title[locale]} className={styles.compactImage} />
              <div className={styles.compactContent}>
                <h4 className={styles.compactTitle}>{article.title[locale]}</h4>
                <div className={styles.meta}>
                  <span>{formatDate(article.publishedAt)}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
