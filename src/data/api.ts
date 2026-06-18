import { Article as TypeArticle } from "../types";

// Helper to convert DB model to Frontend Article interface
const mapDBToArticle = (dbArticle: any): TypeArticle => ({
  id: dbArticle.id.toString(),
  title: {
    en: dbArticle.title_en,
    hi: dbArticle.title_hi
  },
  excerpt: {
    en: dbArticle.excerpt_en || '',
    hi: dbArticle.excerpt_hi || ''
  },
  content: {
    en: dbArticle.content_en || '',
    hi: dbArticle.content_hi || ''
  },
  category: dbArticle.category,
  image: dbArticle.image || 'https://images.unsplash.com/photo-1585829365295-ab7cd400c167?q=80&w=800&auto=format&fit=crop',
  publishedAt: dbArticle.publishedAt,
  author: {
    en: dbArticle.author_en,
    hi: dbArticle.author_hi
  },
  isTrending: dbArticle.isTrending,
  isBreaking: dbArticle.isBreaking
});

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export const fetchAllArticles = async (): Promise<TypeArticle[]> => {
  const res = await fetch(`${API_URL}/articles`);
  if (!res.ok) return [];
  const data = await res.json();
  return data.map(mapDBToArticle);
};

export const fetchArticleById = async (id: string): Promise<TypeArticle | undefined> => {
  const res = await fetch(`${API_URL}/articles/${id}`);
  if (!res.ok) return undefined;
  const data = await res.json();
  return mapDBToArticle(data);
};

export const fetchArticlesByCategory = async (category: string, limit?: number): Promise<TypeArticle[]> => {
  const url = limit ? `${API_URL}/articles?category=${category}&limit=${limit}` : `${API_URL}/articles?category=${category}`;
  const res = await fetch(url);
  if (!res.ok) return [];
  const data = await res.json();
  return data.map(mapDBToArticle);
};

export const fetchTrendingArticles = async (limit: number = 3): Promise<TypeArticle[]> => {
  const res = await fetch(`${API_URL}/articles?isTrending=true&limit=${limit}`);
  if (!res.ok) return [];
  const data = await res.json();
  return data.map(mapDBToArticle);
};

export const fetchBreakingNews = async (): Promise<TypeArticle | undefined> => {
  const res = await fetch(`${API_URL}/articles?isBreaking=true&limit=1`);
  if (!res.ok) return undefined;
  const data = await res.json();
  return data.length > 0 ? mapDBToArticle(data[0]) : undefined;
};
