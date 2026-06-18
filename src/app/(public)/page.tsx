"use client";

import React, { use, useEffect, useState } from "react";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import CategoryBlock from "@/components/CategoryBlock";
import SidebarWidget from "@/components/SidebarWidget";
import Newsletter from "@/components/Newsletter";
import Pagination from "@/components/Pagination";
import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";
import { fetchAllArticles, fetchArticlesByCategory, fetchTrendingArticles } from "@/data/api";
import { Article } from "@/types";
import styles from "./Home.module.css";
import categoryStyles from "./category/[slug]/Category.module.css";

export default function Home({
  searchParams
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  const resolvedSearchParams = use(searchParams);
  const { locale, t } = useLanguage();
  
  const [loading, setLoading] = useState(true);
  const [trending, setTrending] = useState<Article[]>([]);
  const [latest, setLatest] = useState<Article[]>([]);
  const [editorials, setEditorials] = useState<Article[]>([]);
  const [moreNewsArticles, setMoreNewsArticles] = useState<Article[]>([]);

  const [categories, setCategories] = useState<any[]>([]);
  const [categoryArticles, setCategoryArticles] = useState<{ [key: string]: Article[] }>({});

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const [
          allArticlesRes,
          trendingRes,
          categoriesRes
        ] = await Promise.all([
          fetchAllArticles(),
          fetchTrendingArticles(4),
          fetch(`${process.env.NEXT_PUBLIC_API_URL}/categories`).then(r => r.json())
        ]);

        setCategories(categoriesRes);
        setTrending(trendingRes);
        setLatest(allArticlesRes.slice(0, 6));

        // Group articles by category dynamically
        const grouped: { [key: string]: Article[] } = {};
        const featuredIds = new Set<string>();
        
        // Let's feature the first 2 categories dynamically, and put the rest in "More News"
        // Also keep editorials for the sidebar if it exists
        const editorials = categoriesRes.find((c: any) => c.slug === 'editorials');
        if (editorials) {
          const edArticles = allArticlesRes.filter((a: Article) => a.category === 'editorials').slice(0, 5);
          setEditorials(edArticles);
          edArticles.forEach(a => featuredIds.add(a.id));
        }

        const mainCategories = categoriesRes.filter((c: any) => c.slug !== 'editorials').slice(0, 2);
        
        mainCategories.forEach((cat: any) => {
          const arts = allArticlesRes.filter((a: Article) => a.category === cat.slug).slice(0, 6);
          grouped[cat.slug] = arts;
          arts.forEach(a => featuredIds.add(a.id));
        });

        setCategoryArticles(grouped);
        setMoreNewsArticles(allArticlesRes.filter(a => !featuredIds.has(a.id)));
      } catch (err) {
        console.error("Failed to load articles", err);
      } finally {
        setLoading(false);
      }
    };
    
    loadData();
  }, []);

  // Pagination Logic for "More News"
  const itemsPerPage = 8;
  const currentPage = typeof resolvedSearchParams.page === 'string' ? Number(resolvedSearchParams.page) : 1;
  const isFirstPage = currentPage === 1;
  
  const totalPages = Math.ceil(moreNewsArticles.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const currentMoreNews = moreNewsArticles.slice(startIndex, startIndex + itemsPerPage);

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
          <h2>Loading latest news...</h2>
        </main>
      </>
    );
  }

  return (
    <>
      <Header />
      <main className="container">
        {isFirstPage && <Hero />}
        
        <div className={styles.layout}>
          <div className={styles.mainContent}>
            {isFirstPage && (
              <>
                {categories.filter((c: any) => c.slug !== 'editorials').slice(0, 2).map((cat: any, index: number) => {
                  const arts = categoryArticles[cat.slug];
                  if (!arts || arts.length === 0) return null;
                  return (
                    <CategoryBlock 
                      key={cat.id}
                      title={locale === 'hi' && cat.name_hi ? cat.name_hi : cat.name_en} 
                      articles={arts} 
                      headerColor={index === 0 ? "var(--primary)" : "#0b8d5d"}
                    />
                  );
                })}
              </>
            )}

            {/* Paginated "More News" Section */}
            <div style={{ marginTop: '3rem' }}>
              <div style={{ borderBottom: '2px solid var(--primary)', marginBottom: '1.5rem', paddingBottom: '0.5rem' }}>
                <h2 style={{ fontSize: '1.5rem', fontWeight: 800, textTransform: 'uppercase', margin: 0 }}>More News</h2>
              </div>
              
              <div className={categoryStyles.listGrid}>
                {currentMoreNews.map(article => (
                  <Link key={article.id} href={`/article/${article.id}`} className={categoryStyles.listItem}>
                    <div className={categoryStyles.listItemImageContainer}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={article.image} alt={article.title[locale]} className={categoryStyles.listItemImage} />
                    </div>
                    <h4 className={categoryStyles.listItemTitle}>{article.title[locale]}</h4>
                    <div className={categoryStyles.listItemMeta}>
                      <span>{formatDate(article.publishedAt)}</span>
                    </div>
                  </Link>
                ))}
              </div>
              
              {totalPages > 1 && <Pagination totalPages={totalPages} />}
            </div>

          </div>
          
          <aside className={styles.sidebar}>
            <SidebarWidget 
              title={t.sidebar.trending} 
              articles={trending} 
              headerColor="#e74c3c" 
            />
            
            {editorials.length > 0 && (
              <SidebarWidget 
                title={t.navbar.editorials} 
                articles={editorials} 
                headerColor="#a55110" 
                showImages={false}
              />
            )}
            
            <SidebarWidget 
              title={t.sidebar.latest} 
              articles={latest} 
              headerColor="#4db2ec" 
            />
            
            <Newsletter />
          </aside>
        </div>
      </main>
    </>
  );
}
