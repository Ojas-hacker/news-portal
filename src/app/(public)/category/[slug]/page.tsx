"use client";

import React, { use, useEffect, useState } from "react";
import Link from "next/link";
import Header from "@/components/Header";
import SidebarWidget from "@/components/SidebarWidget";
import Pagination from "@/components/Pagination";
import { useLanguage } from "@/context/LanguageContext";
import { fetchArticlesByCategory, fetchTrendingArticles } from "@/data/api";
import { Article } from "@/types";
import styles from "./Category.module.css";

export default function CategoryPage({ 
  params,
  searchParams 
}: { 
  params: Promise<{ slug: string }>,
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  const resolvedParams = use(params);
  const resolvedSearchParams = use(searchParams);
  const { slug } = resolvedParams;
  
  const { locale, t } = useLanguage();
  
  const [loading, setLoading] = useState(true);
  const [allArticles, setAllArticles] = useState<Article[]>([]);
  const [trending, setTrending] = useState<Article[]>([]);
  
  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const [categoryRes, trendingRes] = await Promise.all([
          fetchArticlesByCategory(slug),
          fetchTrendingArticles(4)
        ]);
        setAllArticles(categoryRes);
        setTrending(trendingRes);
      } catch (err) {
        console.error("Failed to load category articles", err);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [slug]);

  const categoryName = t.navbar[slug as keyof typeof t.navbar] || slug;

  // Pagination Logic
  const itemsPerPage = 8;
  const currentPage = typeof resolvedSearchParams.page === 'string' ? Number(resolvedSearchParams.page) : 1;
  
  // Layout Logic: Top 5 articles go to featured grid if we are on page 1
  const isFirstPage = currentPage === 1;
  const featuredArticles = isFirstPage ? allArticles.slice(0, 5) : [];
  const remainingArticles = isFirstPage ? allArticles.slice(5) : allArticles;
  
  const totalPages = Math.ceil(remainingArticles.length / itemsPerPage);
  
  // Current page articles
  const startIndex = (currentPage - 1) * itemsPerPage;
  const currentArticles = remainingArticles.slice(startIndex, startIndex + itemsPerPage);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString(locale === 'hi' ? 'hi-IN' : 'en-US', { 
      day: 'numeric', month: 'long', year: 'numeric' 
    });
  };

  if (loading) {
    return (
      <>
        <Header />
        <main className="container" style={{ minHeight: '60vh', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          <h2>Loading category...</h2>
        </main>
      </>
    );
  }

  return (
    <>
      <Header />
      <main className="container">
        <div className={styles.container}>
          <header className={styles.header}>
            <h1 className={styles.title}>{categoryName}</h1>
          </header>

          {isFirstPage && featuredArticles.length > 0 && (
            <div className={styles.featuredGrid}>
              {featuredArticles.map((article, index) => (
                <Link 
                  key={article.id} 
                  href={`/article/${article.id}`} 
                  className={`${styles.featuredItem} ${index === 0 ? styles.featuredLarge : ''}`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={article.image} alt={article.title[locale]} className={styles.featuredImage} />
                  <div className={styles.featuredOverlay}></div>
                  <div className={styles.featuredContent}>
                    <h3 className={styles.featuredTitle}>{article.title[locale]}</h3>
                    <div className={styles.featuredMeta}>
                      <span>{article.author[locale]} - </span>
                      <span>{formatDate(article.publishedAt)}</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}

          <div className={styles.layout}>
            <div className={styles.mainContent}>
              {currentArticles.length > 0 ? (
                <>
                  <div className={styles.listGrid}>
                    {currentArticles.map(article => (
                      <Link key={article.id} href={`/article/${article.id}`} className={styles.listItem}>
                        <div className={styles.listItemImageContainer}>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={article.image} alt={article.title[locale]} className={styles.listItemImage} />
                        </div>
                        <h4 className={styles.listItemTitle}>{article.title[locale]}</h4>
                        <div className={styles.listItemMeta}>
                          <span>{formatDate(article.publishedAt)}</span>
                        </div>
                      </Link>
                    ))}
                  </div>
                  
                  {totalPages > 1 && <Pagination totalPages={totalPages} />}
                </>
              ) : (
                !isFirstPage && (
                  <div className={styles.emptyState}>
                    <p>No more articles found.</p>
                  </div>
                )
              )}
              
              {allArticles.length === 0 && (
                <div className={styles.emptyState}>
                  <p>No articles found for this category.</p>
                </div>
              )}
            </div>

            <aside className={styles.sidebar}>
              <SidebarWidget 
                title={t.sidebar.trending || "Trending"} 
                articles={trending} 
                headerColor="var(--primary)" 
              />
            </aside>
          </div>
        </div>
      </main>
    </>
  );
}
