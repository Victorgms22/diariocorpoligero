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
      body_logs: {
        Row: {
          created_at: string
          hip: number | null
          id: string
          logged_on: string
          user_id: string
          waist: number | null
          weight: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          hip?: number | null
          id?: string
          logged_on?: string
          user_id: string
          waist?: number | null
          weight?: number | null
        }
        Update: {
          created_at?: string
          hip?: number | null
          id?: string
          logged_on?: string
          user_id?: string
          waist?: number | null
          weight?: number | null
        }
        Relationships: []
      }
      buyers: {
        Row: {
          cakto_order_id: string | null
          cakto_ref_id: string | null
          created_at: string
          email: string
          id: string
          name: string | null
          phone: string | null
          product_id: string | null
          purchased_at: string | null
          revoked_at: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          cakto_order_id?: string | null
          cakto_ref_id?: string | null
          created_at?: string
          email: string
          id?: string
          name?: string | null
          phone?: string | null
          product_id?: string | null
          purchased_at?: string | null
          revoked_at?: string | null
          status?: string
        }
        Update: {
          cakto_order_id?: string | null
          cakto_ref_id?: string | null
          created_at?: string
          email?: string
          id?: string
          name?: string | null
          phone?: string | null
          product_id?: string | null
          purchased_at?: string | null
          revoked_at?: string | null
          status?: string
        }
        Relationships: []
      }
      cravings: {
        Row: {
          alternative: string | null
          controlled: boolean
          craved_at: string
          craving: string
          created_at: string
          id: string
          intensity: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          alternative?: string | null
          controlled: boolean
          craved_at?: string
          craving: string
          created_at?: string
          id?: string
          intensity: number
          user_id: string
        }
        Update: {
          alternative?: string | null
          controlled?: boolean
          craved_at?: string
          craving?: string
          created_at?: string
          id?: string
          intensity?: number
          user_id?: string
        }
        Relationships: []
      }
      meals: {
        Row: {
          created_at: string
          description: string
          eaten_on: string
          feeling: string | null
          id: string
          meal_type: string
          photo_path: string | null
          satiety: number | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description: string
          eaten_on?: string
          feeling?: string | null
          id?: string
          meal_type: string
          photo_path?: string | null
          satiety?: number | null
          user_id: string
        }
        Update: {
          created_at?: string
          description?: string
          eaten_on?: string
          feeling?: string | null
          id?: string
          meal_type?: string
          photo_path?: string | null
          satiety?: number | null
          user_id?: string
        }
        Relationships: []
      }
      plan_checks: {
        Row: {
          created_at: string
          day: number
          meal: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          day: number
          meal: string
          user_id: string
        }
        Update: {
          created_at?: string
          day?: number
          meal?: string
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          id: string
          name: string | null
          water_goal: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id: string
          name?: string | null
          water_goal?: number
        }
        Update: {
          created_at?: string
          id?: string
          name?: string | null
          water_goal?: number
        }
        Relationships: []
      }
      shopping_items: {
        Row: {
          category: string
          checked: boolean
          created_at: string
          id: string
          name: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          checked?: boolean
          created_at?: string
          id?: string
          name: string
          user_id: string
        }
        Update: {
          category?: string
          checked?: boolean
          created_at?: string
          id?: string
          name?: string
          user_id?: string
        }
        Relationships: []
      }
      water_logs: {
        Row: {
          glasses: number
          log_date: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          glasses?: number
          log_date: string
          user_id: string
        }
        Update: {
          glasses?: number
          log_date?: string
          user_id?: string
        }
        Relationships: []
      }
      webhook_events: {
        Row: {
          cakto_order_id: string
          event: string
          id: string
          raw: Json | null
          received_at: string
        }
        ComputedFields: never
        Insert: {
          cakto_order_id: string
          event: string
          id?: string
          raw?: Json | null
          received_at?: string
        }
        Update: {
          cakto_order_id?: string
          event?: string
          id?: string
          raw?: Json | null
          received_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      is_active_buyer: { Args: Record<PropertyKey, never>; Returns: boolean }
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
