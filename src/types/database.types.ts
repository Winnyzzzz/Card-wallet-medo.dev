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
  graphql_public: {
    Tables: {
      [_ in never]: never
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      graphql: {
        Args: {
          extensions?: Json
          operationName?: string
          query?: string
          variables?: Json
        }
        Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
  public: {
    Tables: {
      cards: {
        Row: {
          balance: number
          card_number: string
          card_type: Database["public"]["Enums"]["card_type"]
          color_end: string
          color_start: string
          created_at: string
          cvv: string
          expiry_date: string
          holder_name: string
          id: string
          is_pinned: boolean
          issuer: string
          name: string
          notes: string
          owner_id: string
          updated_at: string
        }
        Insert: {
          balance?: number
          card_number?: string
          card_type?: Database["public"]["Enums"]["card_type"]
          color_end?: string
          color_start?: string
          created_at?: string
          cvv?: string
          expiry_date?: string
          holder_name?: string
          id?: string
          is_pinned?: boolean
          issuer?: string
          name: string
          notes?: string
          owner_id?: string
          updated_at?: string
        }
        Update: {
          balance?: number
          card_number?: string
          card_type?: Database["public"]["Enums"]["card_type"]
          color_end?: string
          color_start?: string
          created_at?: string
          cvv?: string
          expiry_date?: string
          holder_name?: string
          id?: string
          is_pinned?: boolean
          issuer?: string
          name?: string
          notes?: string
          owner_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "cards_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cards_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      offers: {
        Row: {
          accent_color: string
          brand: string
          category: string
          created_at: string
          description: string
          discount_label: string
          id: string
          is_active: boolean
          promo_code: string
          sort_order: number
          terms: string
          title: string
          valid_until: string | null
        }
        Insert: {
          accent_color?: string
          brand: string
          category?: string
          created_at?: string
          description: string
          discount_label: string
          id?: string
          is_active?: boolean
          promo_code: string
          sort_order?: number
          terms?: string
          title: string
          valid_until?: string | null
        }
        Update: {
          accent_color?: string
          brand?: string
          category?: string
          created_at?: string
          description?: string
          discount_label?: string
          id?: string
          is_active?: boolean
          promo_code?: string
          sort_order?: number
          terms?: string
          title?: string
          valid_until?: string | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          biometric_enabled: boolean
          created_at: string
          email: string | null
          full_name: string
          id: string
          notify_enabled: boolean
          phone: string | null
          role: Database["public"]["Enums"]["user_role"]
          theme_preference: string
          updated_at: string
        }
        Insert: {
          biometric_enabled?: boolean
          created_at?: string
          email?: string | null
          full_name?: string
          id: string
          notify_enabled?: boolean
          phone?: string | null
          role?: Database["public"]["Enums"]["user_role"]
          theme_preference?: string
          updated_at?: string
        }
        Update: {
          biometric_enabled?: boolean
          created_at?: string
          email?: string | null
          full_name?: string
          id?: string
          notify_enabled?: boolean
          phone?: string | null
          role?: Database["public"]["Enums"]["user_role"]
          theme_preference?: string
          updated_at?: string
        }
        Relationships: []
      }
      saved_offers: {
        Row: {
          created_at: string
          id: string
          offer_id: string
          owner_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          offer_id: string
          owner_id?: string
        }
        Update: {
          created_at?: string
          id?: string
          offer_id?: string
          owner_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "saved_offers_offer_id_fkey"
            columns: ["offer_id"]
            isOneToOne: false
            referencedRelation: "offers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "saved_offers_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "saved_offers_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      transactions: {
        Row: {
          amount: number
          card_id: string | null
          card_name: string
          category: Database["public"]["Enums"]["tx_category"]
          created_at: string
          id: string
          merchant: string
          note: string
          occurred_at: string
          owner_id: string
          tx_type: Database["public"]["Enums"]["tx_type"]
        }
        Insert: {
          amount: number
          card_id?: string | null
          card_name?: string
          category?: Database["public"]["Enums"]["tx_category"]
          created_at?: string
          id?: string
          merchant?: string
          note?: string
          occurred_at?: string
          owner_id?: string
          tx_type?: Database["public"]["Enums"]["tx_type"]
        }
        Update: {
          amount?: number
          card_id?: string | null
          card_name?: string
          category?: Database["public"]["Enums"]["tx_category"]
          created_at?: string
          id?: string
          merchant?: string
          note?: string
          occurred_at?: string
          owner_id?: string
          tx_type?: Database["public"]["Enums"]["tx_type"]
        }
        Relationships: [
          {
            foreignKeyName: "transactions_card_id_fkey"
            columns: ["card_id"]
            isOneToOne: false
            referencedRelation: "cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transactions_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transactions_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      public_profiles: {
        Row: {
          id: string | null
          role: Database["public"]["Enums"]["user_role"] | null
        }
        Insert: {
          id?: string | null
          role?: Database["public"]["Enums"]["user_role"] | null
        }
        Update: {
          id?: string | null
          role?: Database["public"]["Enums"]["user_role"] | null
        }
        Relationships: []
      }
    }
    Functions: {
      get_user_role: {
        Args: { uid: string }
        Returns: Database["public"]["Enums"]["user_role"]
      }
    }
    Enums: {
      card_type: "payment" | "loyalty" | "ticket" | "gift" | "id" | "key"
      tx_category:
        | "food"
        | "shopping"
        | "transport"
        | "bills"
        | "entertainment"
        | "health"
        | "education"
        | "travel"
        | "other"
      tx_type: "payment" | "income" | "refund"
      user_role: "user" | "admin"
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
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {
      card_type: ["payment", "loyalty", "ticket", "gift", "id", "key"],
      tx_category: [
        "food",
        "shopping",
        "transport",
        "bills",
        "entertainment",
        "health",
        "education",
        "travel",
        "other",
      ],
      tx_type: ["payment", "income", "refund"],
      user_role: ["user", "admin"],
    },
  },
} as const
