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
          created_at: string | null
          currency: string | null
          customer_email: string | null
          customer_name: string
          customer_phone: string
          exchange_rate: number | null
          id: string
          idempotency_key: string | null
          notes: string | null
          order_number: string
          original_user_id: string | null
          payment_method: string | null
          shipping: number
          status: string | null
          subtotal: number
          total: number
          total_cost: number | null
          updated_at: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          address: string
          city: string
          created_at?: string | null
          currency?: string | null
          customer_email?: string | null
          customer_name: string
          customer_phone: string
          exchange_rate?: number | null
          id?: string
          idempotency_key?: string | null
          notes?: string | null
          order_number: string
          original_user_id?: string | null
          payment_method?: string | null
          shipping: number
          status?: string | null
          subtotal: number
          total: number
          total_cost?: number | null
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          address?: string
          city?: string
          created_at?: string | null
          currency?: string | null
          customer_email?: string | null
          customer_name?: string
          customer_phone?: string
          exchange_rate?: number | null
          id?: string
          idempotency_key?: string | null
          notes?: string | null
          order_number?: string
          original_user_id?: string | null
          payment_method?: string | null
          shipping?: number
          status?: string | null
          subtotal?: number
          total?: number
          total_cost?: number | null
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      products: {
        Row: {
          barcode: string | null
          brand: string | null
          category: string
          cost_price: number | null
          created_at: string | null
          description: string | null
          id: string
          images: NonNullable<Json>
          in_stock: boolean | null
          is_active: boolean | null
          is_best_seller: boolean | null
          is_featured: boolean | null
          is_new: boolean | null
          name: string
          notes: NonNullable<Json>
          old_price: number | null
          price: number
          rating: number | null
          reviews_count: number | null
          size_label: string | null
          sku: string | null
          stock: number | null
          updated_at: string | null
          variants: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          barcode?: string | null
          brand?: string | null
          category: string
          cost_price?: number | null
          created_at?: string | null
          description?: string | null
          id?: string
          images?: NonNullable<Json>
          in_stock?: boolean | null
          is_active?: boolean | null
          is_best_seller?: boolean | null
          is_featured?: boolean | null
          is_new?: boolean | null
          name: string
          notes?: NonNullable<Json>
          old_price?: number | null
          price: number
          rating?: number | null
          reviews_count?: number | null
          size_label?: string | null
          sku?: string | null
          stock?: number | null
          updated_at?: string | null
          variants?: NonNullable<Json>
        }
        Update: {
          barcode?: string | null
          brand?: string | null
          category?: string
          cost_price?: number | null
          created_at?: string | null
          description?: string | null
          id?: string
          images?: NonNullable<Json>
          in_stock?: boolean | null
          is_active?: boolean | null
          is_best_seller?: boolean | null
          is_featured?: boolean | null
          is_new?: boolean | null
          name?: string
          notes?: NonNullable<Json>
          old_price?: number | null
          price?: number
          rating?: number | null
          reviews_count?: number | null
          size_label?: string | null
          sku?: string | null
          stock?: number | null
          updated_at?: string | null
          variants?: NonNullable<Json>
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
      is_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
      link_imported_identity: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      place_order: { Args: { input: Json }; Returns: Json }
      track_order: { Args: { number: string; phone: string }; Returns: Json }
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
