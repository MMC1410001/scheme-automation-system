import { supabase } from './supabase';

export interface ProductCategory {
  id: string;
  name: string;
  sort_order: number;
}

export interface ProductSubcategory {
  id: string;
  category_id: string;
  name: string;
  sort_order: number;
}

export interface ProductItem {
  id: string;
  subcategory_id: string;
  name: string;
  sort_order: number;
}

export interface ProductMaster {
  categories: ProductCategory[];
  subcategories: ProductSubcategory[];
  products: ProductItem[];
}

let cached: ProductMaster | null = null;

export async function fetchProductMaster(): Promise<ProductMaster> {
  if (cached) return cached;

  const [catsRes, subsRes, prodsRes] = await Promise.all([
    supabase.from('categories').select('*').order('sort_order'),
    supabase.from('subcategories').select('*').order('sort_order'),
    supabase.from('products').select('*').order('sort_order'),
  ]);

  cached = {
    categories: (catsRes.data ?? []) as ProductCategory[],
    subcategories: (subsRes.data ?? []) as ProductSubcategory[],
    products: (prodsRes.data ?? []) as ProductItem[],
  };

  return cached;
}

export function getSubcategoriesForCategory(master: ProductMaster, categoryId: string): ProductSubcategory[] {
  return master.subcategories.filter(s => s.category_id === categoryId);
}

export function getProductsForSubcategory(master: ProductMaster, subcategoryId: string): ProductItem[] {
  return master.products.filter(p => p.subcategory_id === subcategoryId);
}

export function getProductsForCategory(master: ProductMaster, categoryId: string): ProductItem[] {
  const subIds = new Set(master.subcategories.filter(s => s.category_id === categoryId).map(s => s.id));
  return master.products.filter(p => subIds.has(p.subcategory_id));
}
