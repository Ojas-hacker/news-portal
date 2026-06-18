export interface Article {
  id: string;
  title: {
    en: string;
    hi: string;
  };
  excerpt: {
    en: string;
    hi: string;
  };
  content: {
    en: string;
    hi: string;
  };
  category: string; // world, national, business, tech, sports, entertainment
  image: string;
  publishedAt: string;
  author: {
    en: string;
    hi: string;
  };
  isTrending?: boolean;
  isBreaking?: boolean;
}
