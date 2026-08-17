import { Database } from '../types/database.types';

export type CategoryRow = Database['public']['Tables']['categories']['Row'];
export type ProductRow = Database['public']['Tables']['products']['Row'];
export type ProfileRow = Database['public']['Tables']['product_nutrition_profiles']['Row'];
export type ProductNutrientRow = Database['public']['Tables']['product_nutrients']['Row'];
export type ServingRow = Database['public']['Tables']['product_servings']['Row'];
export type ProductImageRow = Database['public']['Tables']['product_images']['Row'];
export type BrandRow = Database['public']['Tables']['brands']['Row'];
export type AvailableProductRow =
  Database['public']['Functions']['search_available_products']['Returns'][number];

export interface ProductRecord {
  readonly product: ProductRow;
  readonly profile: ProfileRow;
  readonly nutrients: readonly ProductNutrientRow[];
  readonly servings: readonly ServingRow[];
  readonly images: readonly ProductImageRow[];
  readonly brand: BrandRow | undefined;
}

export interface GlobalProductSummaryRecord {
  readonly id: string;
  readonly name: string;
  readonly category_id: string;
  readonly verification_status: string;
  readonly icon_key: string | null;
  readonly color_hex: string | null;
  readonly brands: { readonly name: string } | null;
  readonly categories: { readonly name: string; readonly icon_key: string | null };
  readonly product_nutrition_profiles: {
    readonly reference_value: number;
    readonly reference_unit: string;
  } | null;
  readonly product_nutrients: readonly {
    readonly nutrient_code: string;
    readonly amount: number;
  }[];
  readonly product_servings: readonly ServingRow[];
  readonly product_images: readonly ProductImageRow[];
}
export interface CustomProductSummaryRecord {
  readonly id: string;
  readonly name: string;
  readonly category_id: string;
  readonly custom_brand_name: string | null;
  readonly updated_at: string;
  readonly icon_key: string | null;
  readonly color_hex: string | null;
  readonly categories: { readonly name: string; readonly icon_key: string | null };
  readonly product_nutrition_profiles: {
    readonly reference_value: number;
    readonly reference_unit: string;
  } | null;
  readonly product_nutrients: readonly {
    readonly nutrient_code: string;
    readonly amount: number;
  }[];
  readonly product_images: readonly ProductImageRow[];
}
