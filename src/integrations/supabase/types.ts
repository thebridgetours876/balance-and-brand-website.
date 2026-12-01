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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      audit_log: {
        Row: {
          action: string
          actor: string | null
          created_at: string
          details: Json | null
          entity: string
          entity_id: string | null
          id: number
        }
        Insert: {
          action: string
          actor?: string | null
          created_at?: string
          details?: Json | null
          entity: string
          entity_id?: string | null
          id?: never
        }
        Update: {
          action?: string
          actor?: string | null
          created_at?: string
          details?: Json | null
          entity?: string
          entity_id?: string | null
          id?: never
        }
        Relationships: []
      }
      bookings: {
        Row: {
          consent_at: string | null
          created_at: string
          email: string
          id: string
          internal_notes: string
          ip_hash: string | null
          meeting_format: string
          name: string
          notes: string | null
          phone: string | null
          preferred_date: string
          preferred_time: string
          service: string | null
          status: Database["public"]["Enums"]["booking_status"]
          submission_id: string | null
          updated_at: string
        }
        Insert: {
          consent_at?: string | null
          created_at?: string
          email: string
          id?: string
          internal_notes?: string
          ip_hash?: string | null
          meeting_format?: string
          name: string
          notes?: string | null
          phone?: string | null
          preferred_date: string
          preferred_time: string
          service?: string | null
          status?: Database["public"]["Enums"]["booking_status"]
          submission_id?: string | null
          updated_at?: string
        }
        Update: {
          consent_at?: string | null
          created_at?: string
          email?: string
          id?: string
          internal_notes?: string
          ip_hash?: string | null
          meeting_format?: string
          name?: string
          notes?: string | null
          phone?: string | null
          preferred_date?: string
          preferred_time?: string
          service?: string | null
          status?: Database["public"]["Enums"]["booking_status"]
          submission_id?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      case_studies: {
        Row: {
          id: string
          image_url: string | null
          is_placeholder: boolean
          published: boolean
          sector: string
          sort_order: number
          summary: string
          title: string
          updated_at: string
        }
        Insert: {
          id?: string
          image_url?: string | null
          is_placeholder?: boolean
          published?: boolean
          sector?: string
          sort_order?: number
          summary?: string
          title: string
          updated_at?: string
        }
        Update: {
          id?: string
          image_url?: string | null
          is_placeholder?: boolean
          published?: boolean
          sector?: string
          sort_order?: number
          summary?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      inquiries: {
        Row: {
          company: string | null
          consent_at: string | null
          created_at: string
          email: string
          id: string
          internal_notes: string
          ip_hash: string | null
          message: string
          name: string
          phone: string | null
          service: string | null
          status: Database["public"]["Enums"]["request_status"]
          submission_id: string | null
          updated_at: string
        }
        Insert: {
          company?: string | null
          consent_at?: string | null
          created_at?: string
          email: string
          id?: string
          internal_notes?: string
          ip_hash?: string | null
          message: string
          name: string
          phone?: string | null
          service?: string | null
          status?: Database["public"]["Enums"]["request_status"]
          submission_id?: string | null
          updated_at?: string
        }
        Update: {
          company?: string | null
          consent_at?: string | null
          created_at?: string
          email?: string
          id?: string
          internal_notes?: string
          ip_hash?: string | null
          message?: string
          name?: string
          phone?: string | null
          service?: string | null
          status?: Database["public"]["Enums"]["request_status"]
          submission_id?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      invitations: {
        Row: {
          accepted_at: string | null
          created_at: string
          email: string
          expires_at: string
          id: string
          invited_by: string
          role: Database["public"]["Enums"]["app_role"]
        }
        Insert: {
          accepted_at?: string | null
          created_at?: string
          email: string
          expires_at?: string
          id?: string
          invited_by?: string
          role: Database["public"]["Enums"]["app_role"]
        }
        Update: {
          accepted_at?: string | null
          created_at?: string
          email?: string
          expires_at?: string
          id?: string
          invited_by?: string
          role?: Database["public"]["Enums"]["app_role"]
        }
        Relationships: []
      }
      notification_outbox: {
        Row: {
          created_at: string
          entity: string
          entity_id: string
          id: string
          recipient: string
          status: string
        }
        Insert: {
          created_at?: string
          entity: string
          entity_id: string
          id?: string
          recipient?: string
          status?: string
        }
        Update: {
          created_at?: string
          entity?: string
          entity_id?: string
          id?: string
          recipient?: string
          status?: string
        }
        Relationships: []
      }
      packages: {
        Row: {
          description: string
          featured: boolean
          features: string[]
          id: string
          name: string
          price_confirmed: boolean
          price_jmd: number | null
          price_suffix: string
          published: boolean
          sort_order: number
          updated_at: string
        }
        Insert: {
          description?: string
          featured?: boolean
          features?: string[]
          id?: string
          name: string
          price_confirmed?: boolean
          price_jmd?: number | null
          price_suffix?: string
          published?: boolean
          sort_order?: number
          updated_at?: string
        }
        Update: {
          description?: string
          featured?: boolean
          features?: string[]
          id?: string
          name?: string
          price_confirmed?: boolean
          price_jmd?: number | null
          price_suffix?: string
          published?: boolean
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      rate_limits: {
        Row: {
          hits: number
          key: string
          window_start: string
        }
        Insert: {
          hits?: number
          key: string
          window_start: string
        }
        Update: {
          hits?: number
          key?: string
          window_start?: string
        }
        Relationships: []
      }
      services: {
        Row: {
          body: string
          disclaimer: string
          id: string
          image_url: string | null
          includes: string[]
          published: boolean
          seo_description: string
          seo_title: string
          slug: string
          sort_order: number
          summary: string
          tagline: string
          title: string
          updated_at: string
        }
        Insert: {
          body?: string
          disclaimer?: string
          id?: string
          image_url?: string | null
          includes?: string[]
          published?: boolean
          seo_description?: string
          seo_title?: string
          slug: string
          sort_order?: number
          summary?: string
          tagline?: string
          title: string
          updated_at?: string
        }
        Update: {
          body?: string
          disclaimer?: string
          id?: string
          image_url?: string | null
          includes?: string[]
          published?: boolean
          seo_description?: string
          seo_title?: string
          slug?: string
          sort_order?: number
          summary?: string
          tagline?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      site_settings: {
        Row: {
          key: string
          label: string
          updated_at: string
          value: string
        }
        Insert: {
          key: string
          label?: string
          updated_at?: string
          value?: string
        }
        Update: {
          key?: string
          label?: string
          updated_at?: string
          value?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          email: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      accept_staff_invitation: { Args: never; Returns: boolean }
      check_rate_limit: {
        Args: { _key: string; _max: number; _window_seconds: number }
        Returns: boolean
      }
      current_role_raw: {
        Args: { _user_id: string }
        Returns: Database["public"]["Enums"]["app_role"]
      }
      has_min_role: {
        Args: { _role: Database["public"]["Enums"]["app_role"] }
        Returns: boolean
      }
      is_aal2: { Args: never; Returns: boolean }
      role_rank: {
        Args: { _role: Database["public"]["Enums"]["app_role"] }
        Returns: number
      }
      submit_public_lead: {
        Args: { _kind: string; _payload: Json }
        Returns: Json
      }
    }
    Enums: {
      app_role: "owner" | "admin" | "editor" | "viewer"
      booking_status:
        | "pending"
        | "confirmed"
        | "declined"
        | "completed"
        | "cancelled"
      request_status: "new" | "in_progress" | "closed" | "spam"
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
    Enums: {
      app_role: ["owner", "admin", "editor", "viewer"],
      booking_status: [
        "pending",
        "confirmed",
        "declined",
        "completed",
        "cancelled",
      ],
      request_status: ["new", "in_progress", "closed", "spam"],
    },
  },
} as const
