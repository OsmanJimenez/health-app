export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  public: {
    Tables: {
      brands: {
        Row: {
          created_at: string;
          id: string;
          is_active: boolean;
          name: string;
          normalized_name: string | null;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          id?: string;
          is_active?: boolean;
          name: string;
          normalized_name?: string | null;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          is_active?: boolean;
          name?: string;
          normalized_name?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      categories: {
        Row: {
          created_at: string;
          description: string | null;
          icon_key: string | null;
          id: string;
          is_active: boolean;
          name: string;
          normalized_name: string | null;
          slug: string;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          description?: string | null;
          icon_key?: string | null;
          id?: string;
          is_active?: boolean;
          name: string;
          normalized_name?: string | null;
          slug: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          description?: string | null;
          icon_key?: string | null;
          id?: string;
          is_active?: boolean;
          name?: string;
          normalized_name?: string | null;
          slug?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      favorite_products: {
        Row: {
          created_at: string;
          product_id: string;
          product_source: string;
          user_id: string;
        };
        Insert: {
          created_at?: string;
          product_id: string;
          product_source: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          product_id?: string;
          product_source?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'favorite_products_product_id_fkey';
            columns: ['product_id'];
            isOneToOne: false;
            referencedRelation: 'products';
            referencedColumns: ['id'];
          },
        ];
      };
      food_diary_entries: {
        Row: {
          brand_name_snapshot: string | null;
          calculation_factor: number;
          category_name_snapshot: string;
          consumed_on: string;
          created_at: string;
          id: string;
          meal_type: string;
          nutrition_reference_unit_snapshot: string;
          nutrition_reference_value_snapshot: number;
          product_id: string | null;
          product_name_snapshot: string;
          product_source_snapshot: string;
          quantity: number;
          quantity_mode: string;
          quantity_unit_snapshot: string;
          selected_serving_id_snapshot: string | null;
          serving_equivalent_unit_snapshot: string | null;
          serving_equivalent_value_snapshot: number | null;
          serving_label_snapshot: string | null;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          brand_name_snapshot?: string | null;
          calculation_factor: number;
          category_name_snapshot: string;
          consumed_on: string;
          created_at?: string;
          id?: string;
          meal_type: string;
          nutrition_reference_unit_snapshot: string;
          nutrition_reference_value_snapshot: number;
          product_id?: string | null;
          product_name_snapshot: string;
          product_source_snapshot: string;
          quantity: number;
          quantity_mode: string;
          quantity_unit_snapshot: string;
          selected_serving_id_snapshot?: string | null;
          serving_equivalent_unit_snapshot?: string | null;
          serving_equivalent_value_snapshot?: number | null;
          serving_label_snapshot?: string | null;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          brand_name_snapshot?: string | null;
          calculation_factor?: number;
          category_name_snapshot?: string;
          consumed_on?: string;
          created_at?: string;
          id?: string;
          meal_type?: string;
          nutrition_reference_unit_snapshot?: string;
          nutrition_reference_value_snapshot?: number;
          product_id?: string | null;
          product_name_snapshot?: string;
          product_source_snapshot?: string;
          quantity?: number;
          quantity_mode?: string;
          quantity_unit_snapshot?: string;
          selected_serving_id_snapshot?: string | null;
          serving_equivalent_unit_snapshot?: string | null;
          serving_equivalent_value_snapshot?: number | null;
          serving_label_snapshot?: string | null;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'food_diary_entries_product_id_fkey';
            columns: ['product_id'];
            isOneToOne: false;
            referencedRelation: 'products';
            referencedColumns: ['id'];
          },
        ];
      };
      food_diary_entry_nutrients: {
        Row: {
          amount_per_reference_snapshot: number;
          created_at: string;
          entry_id: string;
          nutrient_code: string;
          total_amount: number;
          unit_snapshot: string;
          updated_at: string;
        };
        Insert: {
          amount_per_reference_snapshot: number;
          created_at?: string;
          entry_id: string;
          nutrient_code: string;
          total_amount: number;
          unit_snapshot: string;
          updated_at?: string;
        };
        Update: {
          amount_per_reference_snapshot?: number;
          created_at?: string;
          entry_id?: string;
          nutrient_code?: string;
          total_amount?: number;
          unit_snapshot?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'food_diary_entry_nutrients_entry_id_fkey';
            columns: ['entry_id'];
            isOneToOne: false;
            referencedRelation: 'food_diary_entries';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'food_diary_entry_nutrients_nutrient_code_fkey';
            columns: ['nutrient_code'];
            isOneToOne: false;
            referencedRelation: 'nutrients';
            referencedColumns: ['code'];
          },
        ];
      };
      meal_sections: {
        Row: {
          created_at: string;
          id: string;
          is_active: boolean;
          name: string;
          sort_order: number;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          created_at?: string;
          id?: string;
          is_active?: boolean;
          name: string;
          sort_order: number;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          is_active?: boolean;
          name?: string;
          sort_order?: number;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      nutrients: {
        Row: {
          code: string;
          created_at: string;
          is_active: boolean;
          name: string;
          unit: string;
          updated_at: string;
        };
        Insert: {
          code: string;
          created_at?: string;
          is_active?: boolean;
          name: string;
          unit: string;
          updated_at?: string;
        };
        Update: {
          code?: string;
          created_at?: string;
          is_active?: boolean;
          name?: string;
          unit?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      nutrition_goal_sets: {
        Row: {
          created_at: string;
          effective_from: string;
          effective_to: string | null;
          id: string;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          created_at?: string;
          effective_from: string;
          effective_to?: string | null;
          id?: string;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          effective_from?: string;
          effective_to?: string | null;
          id?: string;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      nutrition_goal_values: {
        Row: {
          comparison_type: string;
          created_at: string;
          goal_set_id: string;
          nutrient_code: string;
          target_amount: number;
          unit: string;
          updated_at: string;
        };
        Insert: {
          comparison_type: string;
          created_at?: string;
          goal_set_id: string;
          nutrient_code: string;
          target_amount: number;
          unit: string;
          updated_at?: string;
        };
        Update: {
          comparison_type?: string;
          created_at?: string;
          goal_set_id?: string;
          nutrient_code?: string;
          target_amount?: number;
          unit?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'nutrition_goal_values_goal_set_id_fkey';
            columns: ['goal_set_id'];
            isOneToOne: false;
            referencedRelation: 'nutrition_goal_sets';
            referencedColumns: ['id'];
          },
        ];
      };
      product_images: {
        Row: {
          alt_text: string | null;
          created_at: string;
          id: string;
          is_primary: boolean;
          product_id: string;
          sort_order: number;
          storage_path: string;
          updated_at: string;
        };
        Insert: {
          alt_text?: string | null;
          created_at?: string;
          id?: string;
          is_primary?: boolean;
          product_id: string;
          sort_order?: number;
          storage_path: string;
          updated_at?: string;
        };
        Update: {
          alt_text?: string | null;
          created_at?: string;
          id?: string;
          is_primary?: boolean;
          product_id?: string;
          sort_order?: number;
          storage_path?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'product_images_product_id_fkey';
            columns: ['product_id'];
            isOneToOne: false;
            referencedRelation: 'products';
            referencedColumns: ['id'];
          },
        ];
      };
      product_nutrients: {
        Row: {
          amount: number;
          created_at: string;
          nutrient_code: string;
          product_id: string;
          updated_at: string;
        };
        Insert: {
          amount: number;
          created_at?: string;
          nutrient_code: string;
          product_id: string;
          updated_at?: string;
        };
        Update: {
          amount?: number;
          created_at?: string;
          nutrient_code?: string;
          product_id?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'product_nutrients_nutrient_code_fkey';
            columns: ['nutrient_code'];
            isOneToOne: false;
            referencedRelation: 'nutrients';
            referencedColumns: ['code'];
          },
          {
            foreignKeyName: 'product_nutrients_product_id_fkey';
            columns: ['product_id'];
            isOneToOne: false;
            referencedRelation: 'products';
            referencedColumns: ['id'];
          },
        ];
      };
      product_nutrition_profiles: {
        Row: {
          created_at: string;
          product_id: string;
          reference_unit: string;
          reference_value: number;
          source_updated_at: string | null;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          product_id: string;
          reference_unit: string;
          reference_value: number;
          source_updated_at?: string | null;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          product_id?: string;
          reference_unit?: string;
          reference_value?: number;
          source_updated_at?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'product_nutrition_profiles_product_id_fkey';
            columns: ['product_id'];
            isOneToOne: true;
            referencedRelation: 'products';
            referencedColumns: ['id'];
          },
        ];
      };
      product_servings: {
        Row: {
          created_at: string;
          equivalent_unit: string;
          equivalent_value: number;
          id: string;
          is_default: boolean;
          label: string;
          product_id: string;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          equivalent_unit: string;
          equivalent_value: number;
          id?: string;
          is_default?: boolean;
          label: string;
          product_id: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          equivalent_unit?: string;
          equivalent_value?: number;
          id?: string;
          is_default?: boolean;
          label?: string;
          product_id?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'product_servings_product_id_fkey';
            columns: ['product_id'];
            isOneToOne: false;
            referencedRelation: 'products';
            referencedColumns: ['id'];
          },
        ];
      };
      products: {
        Row: {
          barcode: string | null;
          brand_id: string | null;
          category_id: string;
          color_hex: string | null;
          created_at: string;
          custom_brand_name: string | null;
          description: string | null;
          icon_key: string | null;
          id: string;
          is_active: boolean;
          name: string;
          normalized_name: string | null;
          owner_user_id: string | null;
          source: string;
          updated_at: string;
          verification_status: string;
        };
        Insert: {
          barcode?: string | null;
          brand_id?: string | null;
          category_id: string;
          color_hex?: string | null;
          created_at?: string;
          custom_brand_name?: string | null;
          description?: string | null;
          icon_key?: string | null;
          id?: string;
          is_active?: boolean;
          name: string;
          normalized_name?: string | null;
          owner_user_id?: string | null;
          source: string;
          updated_at?: string;
          verification_status?: string;
        };
        Update: {
          barcode?: string | null;
          brand_id?: string | null;
          category_id?: string;
          color_hex?: string | null;
          created_at?: string;
          custom_brand_name?: string | null;
          description?: string | null;
          icon_key?: string | null;
          id?: string;
          is_active?: boolean;
          name?: string;
          normalized_name?: string | null;
          owner_user_id?: string | null;
          source?: string;
          updated_at?: string;
          verification_status?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'products_brand_id_fkey';
            columns: ['brand_id'];
            isOneToOne: false;
            referencedRelation: 'brands';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'products_category_id_fkey';
            columns: ['category_id'];
            isOneToOne: false;
            referencedRelation: 'categories';
            referencedColumns: ['id'];
          },
        ];
      };
      recent_products: {
        Row: {
          created_at: string;
          last_used_at: string;
          product_id: string;
          product_source: string;
          updated_at: string;
          usage_count: number;
          user_id: string;
        };
        Insert: {
          created_at?: string;
          last_used_at?: string;
          product_id: string;
          product_source: string;
          updated_at?: string;
          usage_count?: number;
          user_id: string;
        };
        Update: {
          created_at?: string;
          last_used_at?: string;
          product_id?: string;
          product_source?: string;
          updated_at?: string;
          usage_count?: number;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'recent_products_product_id_fkey';
            columns: ['product_id'];
            isOneToOne: false;
            referencedRelation: 'products';
            referencedColumns: ['id'];
          },
        ];
      };
      user_preferences: {
        Row: {
          accent_palette: string;
          created_at: string;
          dashboard_configuration: Json;
          theme_preference: string;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          accent_palette?: string;
          created_at?: string;
          dashboard_configuration?: Json;
          theme_preference?: string;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          accent_palette?: string;
          created_at?: string;
          dashboard_configuration?: Json;
          theme_preference?: string;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      user_profiles: {
        Row: {
          activity_level: string;
          biography: string | null;
          birth_date: string | null;
          created_at: string;
          display_name: string;
          height_cm: number | null;
          onboarding_completed_at: string | null;
          primary_goal: string;
          unit_system: string;
          updated_at: string;
          user_id: string;
          weight_kg: number | null;
        };
        Insert: {
          activity_level: string;
          biography?: string | null;
          birth_date?: string | null;
          created_at?: string;
          display_name: string;
          height_cm?: number | null;
          onboarding_completed_at?: string | null;
          primary_goal: string;
          unit_system?: string;
          updated_at?: string;
          user_id: string;
          weight_kg?: number | null;
        };
        Update: {
          activity_level?: string;
          biography?: string | null;
          birth_date?: string | null;
          created_at?: string;
          display_name?: string;
          height_cm?: number | null;
          onboarding_completed_at?: string | null;
          primary_goal?: string;
          unit_system?: string;
          updated_at?: string;
          user_id?: string;
          weight_kg?: number | null;
        };
        Relationships: [];
      };
      wellness_daily_logs: {
        Row: {
          created_at: string;
          id: string;
          logged_on: string;
          mood: number | null;
          updated_at: string;
          user_id: string;
          water_ml: number;
          water_target_ml: number;
          weight_kg: number | null;
        };
        Insert: {
          created_at?: string;
          id?: string;
          logged_on: string;
          mood?: number | null;
          updated_at?: string;
          user_id: string;
          water_ml?: number;
          water_target_ml?: number;
          weight_kg?: number | null;
        };
        Update: {
          created_at?: string;
          id?: string;
          logged_on?: string;
          mood?: number | null;
          updated_at?: string;
          user_id?: string;
          water_ml?: number;
          water_target_ml?: number;
          weight_kg?: number | null;
        };
        Relationships: [];
      };
      wellness_reminders: {
        Row: {
          created_at: string;
          id: string;
          is_active: boolean;
          reminder_time: string;
          title: string;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          created_at?: string;
          id?: string;
          is_active?: boolean;
          reminder_time: string;
          title: string;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          is_active?: boolean;
          reminder_time?: string;
          title?: string;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      convert_measurement: {
        Args: { p_from: string; p_to: string; p_value: number };
        Returns: number;
      };
      create_custom_product: {
        Args: {
          p_barcode: string;
          p_category_id: string;
          p_custom_brand_name: string;
          p_description: string;
          p_name: string;
          p_nutrients: Json;
          p_reference_unit: string;
          p_reference_value: number;
          p_servings: Json;
        };
        Returns: string;
      };
      create_food_diary_entry: {
        Args: {
          p_consumed_on: string;
          p_meal_type: string;
          p_product_id: string;
          p_product_source: string;
          p_quantity: number;
          p_quantity_mode: string;
          p_selected_serving_id?: string;
        };
        Returns: string;
      };
      deactivate_custom_product: {
        Args: { p_product_id: string };
        Returns: boolean;
      };
      delete_food_diary_entry: {
        Args: { p_entry_id: string };
        Returns: undefined;
      };
      get_daily_nutrition_history: {
        Args: { p_end_date: string; p_start_date: string };
        Returns: {
          carbohydrates_informed_entry_count: number;
          carbohydrates_total: number;
          consumed_on: string;
          energy_informed_entry_count: number;
          energy_total: number;
          entry_count: number;
          fat_informed_entry_count: number;
          fat_total: number;
          fiber_informed_entry_count: number;
          fiber_total: number;
          protein_informed_entry_count: number;
          protein_total: number;
          sodium_informed_entry_count: number;
          sodium_total: number;
          sugar_informed_entry_count: number;
          sugar_total: number;
        }[];
      };
      get_product_for_diary: {
        Args: { p_product_id: string; p_product_source: string };
        Returns: Json;
      };
      list_saved_products: {
        Args: { p_kind: string; p_limit?: number };
        Returns: {
          brand_name: string;
          category_icon_key: string;
          category_name: string;
          energy_kcal: number;
          primary_image_path: string;
          product_category_id: string;
          product_color_hex: string;
          product_icon_key: string;
          product_id: string;
          product_name: string;
          product_source: string;
          product_updated_at: string;
          reference_unit: string;
          reference_value: number;
          saved_at: string;
          usage_count: number;
          verification_status: string;
        }[];
      };
      meal_section_is_available: {
        Args: { p_meal_type: string; p_user: string };
        Returns: boolean;
      };
      measurement_family: { Args: { p_unit: string }; Returns: string };
      normalize_name: { Args: { value: string }; Returns: string };
      remove_custom_product_image: {
        Args: { p_product_id: string };
        Returns: string;
      };
      save_meal_section: {
        Args: {
          p_active?: boolean;
          p_id: string;
          p_name: string;
          p_sort_order: number;
        };
        Returns: string;
      };
      search_available_products: {
        Args: {
          category_id?: string;
          result_limit?: number;
          result_offset?: number;
          search_query?: string;
          source_filter?: string;
        };
        Returns: {
          brand_name: string;
          category_icon_key: string;
          category_name: string;
          energy_kcal: number;
          primary_image_path: string;
          product_category_id: string;
          product_color_hex: string;
          product_icon_key: string;
          product_id: string;
          product_name: string;
          product_source: string;
          product_updated_at: string;
          reference_unit: string;
          reference_value: number;
          verification_status: string;
        }[];
      };
      set_custom_product_image: {
        Args: { p_product_id: string; p_storage_path: string };
        Returns: string;
      };
      set_custom_product_visual: {
        Args: { p_color_hex: string; p_icon_key: string; p_product_id: string };
        Returns: boolean;
      };
      set_nutrition_goals: {
        Args: {
          p_carbohydrates?: number;
          p_effective_from: string;
          p_energy_kcal: number;
          p_fat?: number;
          p_fiber?: number;
          p_protein?: number;
          p_sodium?: number;
          p_sugar?: number;
        };
        Returns: string;
      };
      set_product_favorite: {
        Args: {
          p_favorite: boolean;
          p_product_id: string;
          p_product_source: string;
        };
        Returns: undefined;
      };
      update_custom_product: {
        Args: {
          p_barcode: string;
          p_category_id: string;
          p_custom_brand_name: string;
          p_description: string;
          p_name: string;
          p_nutrients: Json;
          p_product_id: string;
          p_reference_unit: string;
          p_reference_value: number;
          p_servings: Json;
        };
        Returns: string;
      };
      update_food_diary_entry: {
        Args: {
          p_consumed_on: string;
          p_entry_id: string;
          p_meal_type: string;
          p_quantity: number;
        };
        Returns: string;
      };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, 'public'>];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema['Tables'] & DefaultSchema['Views'])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema['Tables'] & DefaultSchema['Views'])
    ? (DefaultSchema['Tables'] & DefaultSchema['Views'])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema['Tables'] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
    ? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema['Tables'] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
    ? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    keyof DefaultSchema['Enums'] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums']
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums'][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema['Enums']
    ? DefaultSchema['Enums'][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    keyof DefaultSchema['CompositeTypes'] | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes']
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes'][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema['CompositeTypes']
    ? DefaultSchema['CompositeTypes'][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {},
  },
} as const;
