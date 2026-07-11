import { MOCK_ARTICLES } from '@/data/mockData';
import type { Article, CreateArticlePayload } from '@/types/article';

// TODO: [BACKEND_INTEGRATION] Replace mock logic with real Supabase queries

export async function fetchArticles(): Promise<Article[]> {
  await new Promise(resolve => setTimeout(resolve, 500));
  return MOCK_ARTICLES as Article[];

  /*
  // REAL BACKEND LOGIC:
  import { supabase } from '../supabase'
  const { data, error } = await supabase.from('articles').select('*').eq('status', 'published')
  if (error) throw error
  return data
  */
}

export async function fetchArticleBySlug(slug: string): Promise<Article | null> {
  await new Promise(resolve => setTimeout(resolve, 300));
  return MOCK_ARTICLES.find(art => art.slug === slug) || null;

  /*
  // REAL BACKEND LOGIC:
  import { supabase } from '../supabase'
  const { data, error } = await supabase.from('articles').select('*').eq('slug', slug).single()
  if (error) throw error
  return data
  */
}

export async function createArticle(_payload: CreateArticlePayload): Promise<Article> {
  await new Promise(resolve => setTimeout(resolve, 500));
  return MOCK_ARTICLES[0] as Article;

  /*
  // REAL BACKEND LOGIC:
  import { supabase } from '../supabase'
  const { data, error } = await supabase.from('articles').insert(payload).select().single()
  if (error) throw error
  return data
  */
}
