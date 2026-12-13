export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      app_settings: {
        Row: {
          key: string
          updated_at: string | null
          value: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          key: string
          updated_at?: string | null
          value: NonNullable<Json>
        }
        Update: {
          key?: string
          updated_at?: string | null
          value?: NonNullable<Json>
        }
        Relationships: []
      }
      audit_logs: {
        Row: {
          action: string
          actor_id: string | null
          created_at: string
          id: number
          new_data: Json | null
          old_data: Json | null
          row_id: string | null
          table_name: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id?: string | null
          created_at?: string
          id?: never
          new_data?: Json | null
          old_data?: Json | null
          row_id?: string | null
          table_name: string
        }
        Update: {
          action?: string
          actor_id?: string | null
          created_at?: string
          id?: never
          new_data?: Json | null
          old_data?: Json | null
          row_id?: string | null
          table_name?: string
        }
        Relationships: []
      }
      banners: {
        Row: {
          created_at: string | null
          ends_at: string | null
          id: string
          image: string | null
          is_visible: boolean
          link: string | null
          placement: string
          sort_order: number
          starts_at: string | null
          subtitle: string | null
          title: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          ends_at?: string | null
          id?: string
          image?: string | null
          is_visible?: boolean
          link?: string | null
          placement?: string
          sort_order?: number
          starts_at?: string | null
          subtitle?: string | null
          title: string
        }
        Update: {
          created_at?: string | null
          ends_at?: string | null
          id?: string
          image?: string | null
          is_visible?: boolean
          link?: string | null
          placement?: string
          sort_order?: number
          starts_at?: string | null
          subtitle?: string | null
          title?: string
        }
        Relationships: []
      }
      brands: {
        Row: {
          category_id: string | null
          color: string | null
          created_at: string | null
          description: string | null
          icon: string | null
          id: string
          image: string | null
          is_visible: boolean
          name: string
          seo_description: string | null
          seo_title: string | null
          slug: string | null
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          category_id?: string | null
          color?: string | null
          created_at?: string | null
          description?: string | null
          icon?: string | null
          id?: string
          image?: string | null
          is_visible?: boolean
          name: string
          seo_description?: string | null
          seo_title?: string | null
          slug?: string | null
          sort_order?: number
        }
        Update: {
          category_id?: string | null
          color?: string | null
          created_at?: string | null
          description?: string | null
          icon?: string | null
          id?: string
          image?: string | null
          is_visible?: boolean
          name?: string
          seo_description?: string | null
          seo_title?: string | null
          slug?: string | null
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "brands_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
      categories: {
        Row: {
          color: string | null
          created_at: string | null
          description: string | null
          icon: string | null
          id: string
          image: string | null
          is_visible: boolean
          name: string
          parent_id: string | null
          seo_description: string | null
          seo_keywords: string | null
          seo_title: string | null
          sort_order: number
          type: string
        }
        ComputedFields: never
        Insert: {
          color?: string | null
          created_at?: string | null
          description?: string | null
          icon?: string | null
          id?: string
          image?: string | null
          is_visible?: boolean
          name: string
          parent_id?: string | null
          seo_description?: string | null
          seo_keywords?: string | null
          seo_title?: string | null
          sort_order?: number
          type?: string
        }
        Update: {
          color?: string | null
          created_at?: string | null
          description?: string | null
          icon?: string | null
          id?: string
          image?: string | null
          is_visible?: boolean
          name?: string
          parent_id?: string | null
          seo_description?: string | null
          seo_keywords?: string | null
          seo_title?: string | null
          sort_order?: number
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "categories_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
      coupons: {
        Row: {
          category_ids: string[]
          code: string
          created_at: string | null
          discount_type: string
          ends_at: string | null
          id: string
          is_visible: boolean
          max_uses: number | null
          min_subtotal: number
          product_ids: string[]
          starts_at: string | null
          title: string | null
          used_count: number
          value: number
        }
        ComputedFields: never
        Insert: {
          category_ids?: string[]
          code: string
          created_at?: string | null
          discount_type?: string
          ends_at?: string | null
          id?: string
          is_visible?: boolean
          max_uses?: number | null
          min_subtotal?: number
          product_ids?: string[]
          starts_at?: string | null
          title?: string | null
          used_count?: number
          value: number
        }
        Update: {
          category_ids?: string[]
          code?: string
          created_at?: string | null
          discount_type?: string
          ends_at?: string | null
          id?: string
          is_visible?: boolean
          max_uses?: number | null
          min_subtotal?: number
          product_ids?: string[]
          starts_at?: string | null
          title?: string | null
          used_count?: number
          value?: number
        }
        Relationships: []
      }
      customers: {
        Row: {
          avatar_url: string | null
          created_at: string | null
          default_address: string | null
          email: string | null
          id: string
          name: string
          original_user_id: string | null
          phone: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string | null
          default_address?: string | null
          email?: string | null
          id?: string
          name: string
          original_user_id?: string | null
          phone?: string | null
          user_id?: string | null
        }
        Update: {
          avatar_url?: string | null
          created_at?: string | null
          default_address?: string | null
          email?: string | null
          id?: string
          name?: string
          original_user_id?: string | null
          phone?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      delivery_zones: {
        Row: {
          created_at: string | null
          eta: string | null
          fee: number | null
          id: string
          is_visible: boolean
          level: string
          name: string
          parent_id: string | null
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          eta?: string | null
          fee?: number | null
          id?: string
          is_visible?: boolean
          level: string
          name: string
          parent_id?: string | null
          sort_order?: number
        }
        Update: {
          created_at?: string | null
          eta?: string | null
          fee?: number | null
          id?: string
          is_visible?: boolean
          level?: string
          name?: string
          parent_id?: string | null
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "delivery_zones_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "delivery_zones"
            referencedColumns: ["id"]
          },
        ]
      }
      migration_identities: {
        Row: {
          auth_user_id: string | null
          created_at: string | null
          email: string
          original_user_id: string
          profile: Json | null
        }
        ComputedFields: never
        Insert: {
          auth_user_id?: string | null
          created_at?: string | null
          email: string
          original_user_id: string
          profile?: Json | null
        }
        Update: {
          auth_user_id?: string | null
          created_at?: string | null
          email?: string
          original_user_id?: string
          profile?: Json | null
        }
        Relationships: []
      }
      notifications: {
        Row: {
          body: string
          created_at: string | null
          id: string
          is_admin: boolean | null
          is_read: boolean | null
          link: string | null
          title: string
          type: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string | null
          id?: string
          is_admin?: boolean | null
          is_read?: boolean | null
          link?: string | null
          title: string
          type?: string | null
          user_id?: string | null
        }
        Update: {
          body?: string
          created_at?: string | null
          id?: string
          is_admin?: boolean | null
          is_read?: boolean | null
          link?: string | null
          title?: string
          type?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      order_events: {
        Row: {
          actor_id: string | null
          created_at: string
          id: number
          note: string | null
          order_id: string
          status: string
        }
        ComputedFields: never
        Insert: {
          actor_id?: string | null
          created_at?: string
          id?: never
          note?: string | null
          order_id: string
          status: string
        }
        Update: {
          actor_id?: string | null
          created_at?: string
          id?: never
          note?: string | null
          order_id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "order_events_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      order_items: {
        Row: {
          created_at: string | null
          id: string
          image: string | null
          order_id: string
          product_id: string | null
          product_name: string
          quantity: number
          unit_cost: number | null
          unit_price: number
          variant_label: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          image?: string | null
          order_id: string
          product_id?: string | null
          product_name: string
          quantity: number
          unit_cost?: number | null
          unit_price: number
          variant_label?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          image?: string | null
          order_id?: string
          product_id?: string | null
          product_name?: string
          quantity?: number
          unit_cost?: number | null
          unit_price?: number
          variant_label?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "order_items_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          address: string
          city: string
          coupon_code: string | null
          created_at: string | null
          currency: string | null
          customer_email: string | null
          customer_name: string
          customer_phone: string
          discount: number
          exchange_rate: number | null
          id: string
          idempotency_key: string | null
          notes: string | null
          order_number: string
          original_user_id: string | null
          payment_label: string | null
          payment_method: string | null
          payment_method_id: string | null
          shipping: number
          status: string | null
          subtotal: number
          total: number
          total_cost: number | null
          updated_at: string | null
          user_id: string | null
          zone_id: string | null
          zone_path: string | null
        }
        ComputedFields: never
        Insert: {
          address: string
          city: string
          coupon_code?: string | null
          created_at?: string | null
          currency?: string | null
          customer_email?: string | null
          customer_name: string
          customer_phone: string
          discount?: number
          exchange_rate?: number | null
          id?: string
          idempotency_key?: string | null
          notes?: string | null
          order_number: string
          original_user_id?: string | null
          payment_label?: string | null
          payment_method?: string | null
          payment_method_id?: string | null
          shipping: number
          status?: string | null
          subtotal: number
          total: number
          total_cost?: number | null
          updated_at?: string | null
          user_id?: string | null
          zone_id?: string | null
          zone_path?: string | null
        }
        Update: {
          address?: string
          city?: string
          coupon_code?: string | null
          created_at?: string | null
          currency?: string | null
          customer_email?: string | null
          customer_name?: string
          customer_phone?: string
          discount?: number
          exchange_rate?: number | null
          id?: string
          idempotency_key?: string | null
          notes?: string | null
          order_number?: string
          original_user_id?: string | null
          payment_label?: string | null
          payment_method?: string | null
          payment_method_id?: string | null
          shipping?: number
          status?: string | null
          subtotal?: number
          total?: number
          total_cost?: number | null
          updated_at?: string | null
          user_id?: string | null
          zone_id?: string | null
          zone_path?: string | null
        }
        Relationships: []
      }
      payment_methods: {
        Row: {
          account_details: string | null
          created_at: string | null
          description: string | null
          id: string
          instructions: string | null
          is_visible: boolean
          kind: string
          logo: string | null
          name: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          account_details?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          instructions?: string | null
          is_visible?: boolean
          kind?: string
          logo?: string | null
          name: string
          sort_order?: number
        }
        Update: {
          account_details?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          instructions?: string | null
          is_visible?: boolean
          kind?: string
          logo?: string | null
          name?: string
          sort_order?: number
        }
        Relationships: []
      }
      product_options: {
        Row: {
          color_hex: string | null
          created_at: string | null
          id: string
          is_visible: boolean
          kind: string
          label: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          color_hex?: string | null
          created_at?: string | null
          id?: string
          is_visible?: boolean
          kind: string
          label: string
          sort_order?: number
        }
        Update: {
          color_hex?: string | null
          created_at?: string | null
          id?: string
          is_visible?: boolean
          kind?: string
          label?: string
          sort_order?: number
        }
        Relationships: []
      }
      products: {
        Row: {
          barcode: string | null
          brand: string | null
          brand_id: string | null
          category: string
          cost_price: number | null
          created_at: string | null
          description: string | null
          id: string
          images: NonNullable<Json>
          in_stock: boolean | null
          ingredients: string | null
          is_active: boolean | null
          is_best_seller: boolean | null
          is_featured: boolean | null
          is_new: boolean | null
          is_recommended: boolean
          name: string
          notes: NonNullable<Json>
          old_price: number | null
          price: number
          rating: number | null
          reviews_count: number | null
          size_label: string | null
          sku: string | null
          stock: number | null
          subcategory_id: string | null
          updated_at: string | null
          usage_instructions: string | null
          variants: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          barcode?: string | null
          brand?: string | null
          brand_id?: string | null
          category: string
          cost_price?: number | null
          created_at?: string | null
          description?: string | null
          id?: string
          images?: NonNullable<Json>
          in_stock?: boolean | null
          ingredients?: string | null
          is_active?: boolean | null
          is_best_seller?: boolean | null
          is_featured?: boolean | null
          is_new?: boolean | null
          is_recommended?: boolean
          name: string
          notes?: NonNullable<Json>
          old_price?: number | null
          price: number
          rating?: number | null
          reviews_count?: number | null
          size_label?: string | null
          sku?: string | null
          stock?: number | null
          subcategory_id?: string | null
          updated_at?: string | null
          usage_instructions?: string | null
          variants?: NonNullable<Json>
        }
        Update: {
          barcode?: string | null
          brand?: string | null
          brand_id?: string | null
          category?: string
          cost_price?: number | null
          created_at?: string | null
          description?: string | null
          id?: string
          images?: NonNullable<Json>
          in_stock?: boolean | null
          ingredients?: string | null
          is_active?: boolean | null
          is_best_seller?: boolean | null
          is_featured?: boolean | null
          is_new?: boolean | null
          is_recommended?: boolean
          name?: string
          notes?: NonNullable<Json>
          old_price?: number | null
          price?: number
          rating?: number | null
          reviews_count?: number | null
          size_label?: string | null
          sku?: string | null
          stock?: number | null
          subcategory_id?: string | null
          updated_at?: string | null
          usage_instructions?: string | null
          variants?: NonNullable<Json>
        }
        Relationships: []
      }
      reviews: {
        Row: {
          author_name: string
          comment: string
          created_at: string | null
          id: string
          product_id: string | null
          rating: number
          reply: string | null
          status: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          author_name: string
          comment?: string
          created_at?: string | null
          id?: string
          product_id?: string | null
          rating: number
          reply?: string | null
          status?: string
          user_id?: string | null
        }
        Update: {
          author_name?: string
          comment?: string
          created_at?: string | null
          id?: string
          product_id?: string | null
          rating?: number
          reply?: string | null
          status?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "reviews_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      staff_permissions: {
        Row: {
          can_edit: boolean
          section: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          can_edit?: boolean
          section: string
          user_id: string
        }
        Update: {
          can_edit?: boolean
          section?: string
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          role: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          role: string
          user_id: string
        }
        Update: {
          role?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      admin_list_team: { Args: Record<PropertyKey, never>; Returns: Json }
      admin_role: { Args: Record<PropertyKey, never>; Returns: string }
      admin_set_member: {
        Args: { member_email: string; new_role: string; perms: Json }
        Returns: undefined
      }
      can_edit: { Args: { section: string }; Returns: boolean }
      can_view: { Args: { section: string }; Returns: boolean }
      coupon_discount: {
        Args: { coupon_code: string; lines: Json }
        Returns: Json
      }
      is_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
      link_imported_identity: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      media_section: { Args: { path: string }; Returns: string }
      place_order: { Args: { input: Json }; Returns: Json }
      preview_coupon: {
        Args: { coupon_code: string; items: Json }
        Returns: Json
      }
      track_order: { Args: { number: string; phone: string }; Returns: Json }
      zone_fee: { Args: { zone: string }; Returns: Json }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
