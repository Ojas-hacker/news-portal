import React from "react";
import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";
import { Article } from "@/types";
import styles from "./SidebarWidget.module.css";

interface SidebarWidgetProps {
  title: string;
  articles: Article[];
  headerColor?: string;
  showImages?: boolean;
}

export default function SidebarWidget({ 
  title, 
  articles, 
  headerColor = "var(--primary)",
  showImages = true 
}: SidebarWidgetProps) {
  const { locale } = useLanguage();

  if (!articles || articles.length === 0) return null;

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString(locale === 'hi' ? 'hi-IN' : 'en-US', { 
      day: 'numeric', month: 'short', year: 'numeric' 
    });
  };

  return (
    <div className={styles.widget}>
      <div className={styles.header} style={{ borderColor: headerColor }}>
        <h3 className={styles.title} style={{ color: headerColor }}>{title}</h3>
      </div>

      <div className={`${styles.list} ${!showImages ? styles.listPlain : ''}`}>
        {articles.map(article => (
          <Link 
            key={article.id} 
            href={`/article/${article.id}`} 
            className={`${styles.item} ${!showImages ? styles.itemPlain : ''}`}
          >
            {showImages && (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img src={article.image} alt={article.title[locale]} className={styles.itemImage} />
            )}
            <div className={styles.itemContent}>
              <h4 className={styles.itemTitle}>{article.title[locale]}</h4>
              <div className={styles.meta}>
                {!showImages && <span className={styles.author}>{article.author[locale]} -</span>}
                <span>{formatDate(article.publishedAt)}</span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
