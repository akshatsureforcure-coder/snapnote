export type Source = "photo" | "screenshot";

export interface Category {
  id: string;
  user_id: string;
  name: string;
  created_at: string;
}

export interface Photo {
  id: string;
  user_id: string;
  image_path: string;
  caption: string;
  source: Source;
  category_id: string | null;
  created_at: string;
}

export interface PhotoWithCategory extends Photo {
  category: Category | null;
  url: string; // signed URL, attached client-side
}

export interface AnalyzeResult {
  caption: string;
  category: string;
  source: Source;
}
