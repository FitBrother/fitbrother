export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  graphql_public: {
    Tables: {
      [_ in never]: never;
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      graphql: {
        Args: {
          extensions?: Json;
          operationName?: string;
          query?: string;
          variables?: Json;
        };
        Returns: Json;
      };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
  public: {
    Tables: {
      account_action_authorizations: {
        Row: {
          action: string;
          consumed_at: string | null;
          created_at: string;
          expires_at: string;
          id: string;
          method: string;
          original_session_id: string | null;
          provider: string | null;
          token_hash: string;
          user_id: string;
        };
        Insert: {
          action: string;
          consumed_at?: string | null;
          created_at?: string;
          expires_at: string;
          id?: string;
          method: string;
          original_session_id?: string | null;
          provider?: string | null;
          token_hash: string;
          user_id: string;
        };
        Update: {
          action?: string;
          consumed_at?: string | null;
          created_at?: string;
          expires_at?: string;
          id?: string;
          method?: string;
          original_session_id?: string | null;
          provider?: string | null;
          token_hash?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      account_audit_log: {
        Row: {
          action: string;
          created_at: string;
          id: string;
          metadata: Json;
          request_id: string | null;
          status: string;
          user_id: string | null;
        };
        Insert: {
          action: string;
          created_at?: string;
          id?: string;
          metadata?: Json;
          request_id?: string | null;
          status: string;
          user_id?: string | null;
        };
        Update: {
          action?: string;
          created_at?: string;
          id?: string;
          metadata?: Json;
          request_id?: string | null;
          status?: string;
          user_id?: string | null;
        };
        Relationships: [];
      };
      account_deletions: {
        Row: {
          cancelled_at: string | null;
          cancelled_request_id: string | null;
          last_purge_attempt_at: string | null;
          last_purge_error: string | null;
          purge_attempts: number;
          purged_at: string | null;
          reason: string | null;
          requested_at: string;
          scheduled_purge_at: string;
          user_id: string;
        };
        Insert: {
          cancelled_at?: string | null;
          cancelled_request_id?: string | null;
          last_purge_attempt_at?: string | null;
          last_purge_error?: string | null;
          purge_attempts?: number;
          purged_at?: string | null;
          reason?: string | null;
          requested_at?: string;
          scheduled_purge_at?: string;
          user_id: string;
        };
        Update: {
          cancelled_at?: string | null;
          cancelled_request_id?: string | null;
          last_purge_attempt_at?: string | null;
          last_purge_error?: string | null;
          purge_attempts?: number;
          purged_at?: string | null;
          reason?: string | null;
          requested_at?: string;
          scheduled_purge_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      achievements: {
        Row: {
          code: string;
          criteria_json: Json;
          description: string;
          icon: string;
          id: string;
          sort_order: number;
          title: string;
        };
        Insert: {
          code: string;
          criteria_json: Json;
          description: string;
          icon: string;
          id?: string;
          sort_order?: number;
          title: string;
        };
        Update: {
          code?: string;
          criteria_json?: Json;
          description?: string;
          icon?: string;
          id?: string;
          sort_order?: number;
          title?: string;
        };
        Relationships: [];
      };
      ai_extraction_hits: {
        Row: {
          id: string;
          input_hash: string;
          occurred_at: string;
          user_id: string;
          was_cache_hit: boolean;
        };
        Insert: {
          id?: string;
          input_hash: string;
          occurred_at?: string;
          user_id: string;
          was_cache_hit: boolean;
        };
        Update: {
          id?: string;
          input_hash?: string;
          occurred_at?: string;
          user_id?: string;
          was_cache_hit?: boolean;
        };
        Relationships: [
          {
            foreignKeyName: "ai_extraction_hits_input_hash_fkey";
            columns: ["input_hash"];
            isOneToOne: false;
            referencedRelation: "ai_extractions";
            referencedColumns: ["input_hash"];
          },
        ];
      };
      ai_extractions: {
        Row: {
          confidence: number | null;
          cost_cents: number;
          created_at: string;
          input_hash: string;
          model: string;
          prompt_version: string;
          result_json: Json;
          tokens_input: number;
          tokens_output: number;
        };
        Insert: {
          confidence?: number | null;
          cost_cents?: number;
          created_at?: string;
          input_hash: string;
          model: string;
          prompt_version: string;
          result_json: Json;
          tokens_input?: number;
          tokens_output?: number;
        };
        Update: {
          confidence?: number | null;
          cost_cents?: number;
          created_at?: string;
          input_hash?: string;
          model?: string;
          prompt_version?: string;
          result_json?: Json;
          tokens_input?: number;
          tokens_output?: number;
        };
        Relationships: [];
      };
      ai_insights: {
        Row: {
          created_at: string;
          id: string;
          payload: Json;
          period_start: string;
          period_type: Database["public"]["Enums"]["insight_period"];
          source_hash: string;
          user_id: string;
        };
        Insert: {
          created_at?: string;
          id: string;
          payload: Json;
          period_start: string;
          period_type: Database["public"]["Enums"]["insight_period"];
          source_hash: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          payload?: Json;
          period_start?: string;
          period_type?: Database["public"]["Enums"]["insight_period"];
          source_hash?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      ai_usage: {
        Row: {
          day: string;
          llm_cost_cents: number;
          llm_input_tokens: number;
          llm_output_tokens: number;
          transcription_cost_cents: number;
          transcription_seconds: number;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          day: string;
          llm_cost_cents?: number;
          llm_input_tokens?: number;
          llm_output_tokens?: number;
          transcription_cost_cents?: number;
          transcription_seconds?: number;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          day?: string;
          llm_cost_cents?: number;
          llm_input_tokens?: number;
          llm_output_tokens?: number;
          transcription_cost_cents?: number;
          transcription_seconds?: number;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      anthropometrics: {
        Row: {
          bmr_kcal: number | null;
          body_fat_pct: number | null;
          has_kidney_disease: boolean | null;
          has_type1_diabetes: boolean | null;
          height_cm: number;
          id: string;
          is_pregnant_or_lactating: boolean | null;
          measured_at: string;
          rate_kg_per_week: number | null;
          strength_training: boolean | null;
          target_weight_kg: number | null;
          tca_screening_positive: boolean | null;
          tdee_kcal: number | null;
          training_days_per_week: number | null;
          user_id: string;
          uses_glp1: boolean | null;
          weight_kg: number;
        };
        Insert: {
          bmr_kcal?: number | null;
          body_fat_pct?: number | null;
          has_kidney_disease?: boolean | null;
          has_type1_diabetes?: boolean | null;
          height_cm: number;
          id?: string;
          is_pregnant_or_lactating?: boolean | null;
          measured_at?: string;
          rate_kg_per_week?: number | null;
          strength_training?: boolean | null;
          target_weight_kg?: number | null;
          tca_screening_positive?: boolean | null;
          tdee_kcal?: number | null;
          training_days_per_week?: number | null;
          user_id: string;
          uses_glp1?: boolean | null;
          weight_kg: number;
        };
        Update: {
          bmr_kcal?: number | null;
          body_fat_pct?: number | null;
          has_kidney_disease?: boolean | null;
          has_type1_diabetes?: boolean | null;
          height_cm?: number;
          id?: string;
          is_pregnant_or_lactating?: boolean | null;
          measured_at?: string;
          rate_kg_per_week?: number | null;
          strength_training?: boolean | null;
          target_weight_kg?: number | null;
          tca_screening_positive?: boolean | null;
          tdee_kcal?: number | null;
          training_days_per_week?: number | null;
          user_id?: string;
          uses_glp1?: boolean | null;
          weight_kg?: number;
        };
        Relationships: [];
      };
      consent_log: {
        Row: {
          granted_at: string;
          id: string;
          policy_version: string;
          revoked_at: string | null;
          scope: Database["public"]["Enums"]["consent_scope"];
          user_id: string;
        };
        Insert: {
          granted_at?: string;
          id?: string;
          policy_version: string;
          revoked_at?: string | null;
          scope: Database["public"]["Enums"]["consent_scope"];
          user_id: string;
        };
        Update: {
          granted_at?: string;
          id?: string;
          policy_version?: string;
          revoked_at?: string | null;
          scope?: Database["public"]["Enums"]["consent_scope"];
          user_id?: string;
        };
        Relationships: [];
      };
      contact_links: {
        Row: {
          created_at: string;
          owner_id: string;
          phone_hash: string;
        };
        Insert: {
          created_at?: string;
          owner_id: string;
          phone_hash: string;
        };
        Update: {
          created_at?: string;
          owner_id?: string;
          phone_hash?: string;
        };
        Relationships: [];
      };
      daily_summaries: {
        Row: {
          carbs_g: number;
          day: string;
          fat_g: number;
          goal_carbs_g: number | null;
          goal_fat_g: number | null;
          goal_hit: boolean;
          goal_kcal: number | null;
          goal_protein_g: number | null;
          kcal: number;
          meals_count: number;
          protein_g: number;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          carbs_g?: number;
          day: string;
          fat_g?: number;
          goal_carbs_g?: number | null;
          goal_fat_g?: number | null;
          goal_hit?: boolean;
          goal_kcal?: number | null;
          goal_protein_g?: number | null;
          kcal?: number;
          meals_count?: number;
          protein_g?: number;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          carbs_g?: number;
          day?: string;
          fat_g?: number;
          goal_carbs_g?: number | null;
          goal_fat_g?: number | null;
          goal_hit?: boolean;
          goal_kcal?: number | null;
          goal_protein_g?: number | null;
          kcal?: number;
          meals_count?: number;
          protein_g?: number;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      follows: {
        Row: {
          created_at: string;
          followee_id: string;
          follower_id: string;
        };
        Insert: {
          created_at?: string;
          followee_id: string;
          follower_id: string;
        };
        Update: {
          created_at?: string;
          followee_id?: string;
          follower_id?: string;
        };
        Relationships: [];
      };
      food_aliases: {
        Row: {
          alias: string;
          alias_normalized: string;
          food_id: string;
          id: string;
        };
        Insert: {
          alias: string;
          alias_normalized: string;
          food_id: string;
          id?: string;
        };
        Update: {
          alias?: string;
          alias_normalized?: string;
          food_id?: string;
          id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "food_aliases_food_id_fkey";
            columns: ["food_id"];
            isOneToOne: false;
            referencedRelation: "foods";
            referencedColumns: ["id"];
          },
        ];
      };
      foods: {
        Row: {
          carbs_per_100g: number;
          created_at: string;
          fat_per_100g: number;
          id: string;
          kcal_per_100g: number;
          name: string;
          name_normalized: string;
          protein_per_100g: number;
          serving_grams: number | null;
          serving_label: string | null;
          source: Database["public"]["Enums"]["food_source"];
          updated_at: string;
          verified: boolean;
        };
        Insert: {
          carbs_per_100g: number;
          created_at?: string;
          fat_per_100g: number;
          id?: string;
          kcal_per_100g: number;
          name: string;
          name_normalized: string;
          protein_per_100g: number;
          serving_grams?: number | null;
          serving_label?: string | null;
          source: Database["public"]["Enums"]["food_source"];
          updated_at?: string;
          verified?: boolean;
        };
        Update: {
          carbs_per_100g?: number;
          created_at?: string;
          fat_per_100g?: number;
          id?: string;
          kcal_per_100g?: number;
          name?: string;
          name_normalized?: string;
          protein_per_100g?: number;
          serving_grams?: number | null;
          serving_label?: string | null;
          source?: Database["public"]["Enums"]["food_source"];
          updated_at?: string;
          verified?: boolean;
        };
        Relationships: [];
      };
      meal_items: {
        Row: {
          carbs_g: number;
          created_at: string;
          deleted_at: string | null;
          density_assumed: boolean;
          description: string;
          fat_g: number;
          food_id: string | null;
          id: string;
          kcal: number;
          meal_id: string;
          protein_g: number;
          quantity: number;
          unit: Database["public"]["Enums"]["unit"];
        };
        Insert: {
          carbs_g: number;
          created_at?: string;
          deleted_at?: string | null;
          density_assumed?: boolean;
          description: string;
          fat_g: number;
          food_id?: string | null;
          id?: string;
          kcal: number;
          meal_id: string;
          protein_g: number;
          quantity: number;
          unit: Database["public"]["Enums"]["unit"];
        };
        Update: {
          carbs_g?: number;
          created_at?: string;
          deleted_at?: string | null;
          density_assumed?: boolean;
          description?: string;
          fat_g?: number;
          food_id?: string | null;
          id?: string;
          kcal?: number;
          meal_id?: string;
          protein_g?: number;
          quantity?: number;
          unit?: Database["public"]["Enums"]["unit"];
        };
        Relationships: [
          {
            foreignKeyName: "meal_items_food_id_fkey";
            columns: ["food_id"];
            isOneToOne: false;
            referencedRelation: "foods";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "meal_items_meal_id_fkey";
            columns: ["meal_id"];
            isOneToOne: false;
            referencedRelation: "meals";
            referencedColumns: ["id"];
          },
        ];
      };
      meals: {
        Row: {
          account_deleted_at: string | null;
          ai_feedback: string | null;
          audio_deleted_at: string | null;
          audio_path: string | null;
          confidence: number | null;
          consumed_at: string;
          created_at: string;
          deleted_at: string | null;
          id: string;
          image_path: string | null;
          meal_type: Database["public"]["Enums"]["meal_type"];
          raw_input: string | null;
          review_required: boolean;
          source: Database["public"]["Enums"]["meal_source"];
          total_carbs_g: number;
          total_fat_g: number;
          total_kcal: number;
          total_protein_g: number;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          account_deleted_at?: string | null;
          ai_feedback?: string | null;
          audio_deleted_at?: string | null;
          audio_path?: string | null;
          confidence?: number | null;
          consumed_at?: string;
          created_at?: string;
          deleted_at?: string | null;
          id: string;
          image_path?: string | null;
          meal_type: Database["public"]["Enums"]["meal_type"];
          raw_input?: string | null;
          review_required?: boolean;
          source: Database["public"]["Enums"]["meal_source"];
          total_carbs_g?: number;
          total_fat_g?: number;
          total_kcal?: number;
          total_protein_g?: number;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          account_deleted_at?: string | null;
          ai_feedback?: string | null;
          audio_deleted_at?: string | null;
          audio_path?: string | null;
          confidence?: number | null;
          consumed_at?: string;
          created_at?: string;
          deleted_at?: string | null;
          id?: string;
          image_path?: string | null;
          meal_type?: Database["public"]["Enums"]["meal_type"];
          raw_input?: string | null;
          review_required?: boolean;
          source?: Database["public"]["Enums"]["meal_source"];
          total_carbs_g?: number;
          total_fat_g?: number;
          total_kcal?: number;
          total_protein_g?: number;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      metrics_daily: {
        Row: {
          computed_at: string;
          day: string;
          metric: string;
          model: string;
          provider: string;
          sample_count: number;
          source: string;
          stage: string;
          value: number;
        };
        Insert: {
          computed_at?: string;
          day: string;
          metric: string;
          model?: string;
          provider?: string;
          sample_count?: number;
          source?: string;
          stage?: string;
          value: number;
        };
        Update: {
          computed_at?: string;
          day?: string;
          metric?: string;
          model?: string;
          provider?: string;
          sample_count?: number;
          source?: string;
          stage?: string;
          value?: number;
        };
        Relationships: [];
      };
      notifications: {
        Row: {
          channel: Database["public"]["Enums"]["notification_channel"];
          created_at: string;
          delivered_at: string | null;
          error: string | null;
          id: string;
          kind: Database["public"]["Enums"]["notification_kind"];
          payload: Json;
          sent_at: string | null;
          template: string;
          user_id: string;
        };
        Insert: {
          channel: Database["public"]["Enums"]["notification_channel"];
          created_at?: string;
          delivered_at?: string | null;
          error?: string | null;
          id?: string;
          kind: Database["public"]["Enums"]["notification_kind"];
          payload?: Json;
          sent_at?: string | null;
          template: string;
          user_id: string;
        };
        Update: {
          channel?: Database["public"]["Enums"]["notification_channel"];
          created_at?: string;
          delivered_at?: string | null;
          error?: string | null;
          id?: string;
          kind?: Database["public"]["Enums"]["notification_kind"];
          payload?: Json;
          sent_at?: string | null;
          template?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      nutrition_goals: {
        Row: {
          blocked: boolean;
          carbs_g: number;
          created_at: string;
          effective_from: string;
          effective_to: string | null;
          fat_g: number;
          fiber_g: number | null;
          id: string;
          kcal: number;
          protein_g: number;
          tdee_source: string;
          user_id: string;
          warnings: Json;
        };
        Insert: {
          blocked?: boolean;
          carbs_g: number;
          created_at?: string;
          effective_from?: string;
          effective_to?: string | null;
          fat_g: number;
          fiber_g?: number | null;
          id?: string;
          kcal: number;
          protein_g: number;
          tdee_source?: string;
          user_id: string;
          warnings?: Json;
        };
        Update: {
          blocked?: boolean;
          carbs_g?: number;
          created_at?: string;
          effective_from?: string;
          effective_to?: string | null;
          fat_g?: number;
          fiber_g?: number | null;
          id?: string;
          kcal?: number;
          protein_g?: number;
          tdee_source?: string;
          user_id?: string;
          warnings?: Json;
        };
        Relationships: [];
      };
      onboarding_progress: {
        Row: {
          answers: Json;
          current_block: string;
          reminder_sent_at: string | null;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          answers?: Json;
          current_block: string;
          reminder_sent_at?: string | null;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          answers?: Json;
          current_block?: string;
          reminder_sent_at?: string | null;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      pipeline_events: {
        Row: {
          cache_hit: boolean | null;
          confidence: number | null;
          duration_ms: number;
          error_code: string | null;
          id: number;
          meal_id: string | null;
          model: string;
          occurred_at: string;
          provider: string;
          request_id: string;
          source: string;
          stage: string;
          success: boolean;
        };
        Insert: {
          cache_hit?: boolean | null;
          confidence?: number | null;
          duration_ms: number;
          error_code?: string | null;
          id?: never;
          meal_id?: string | null;
          model?: string;
          occurred_at?: string;
          provider?: string;
          request_id: string;
          source: string;
          stage: string;
          success: boolean;
        };
        Update: {
          cache_hit?: boolean | null;
          confidence?: number | null;
          duration_ms?: number;
          error_code?: string | null;
          id?: never;
          meal_id?: string | null;
          model?: string;
          occurred_at?: string;
          provider?: string;
          request_id?: string;
          source?: string;
          stage?: string;
          success?: boolean;
        };
        Relationships: [];
      };
      post_comments: {
        Row: {
          account_deleted_at: string | null;
          body: string;
          created_at: string;
          deleted_at: string | null;
          id: string;
          post_id: string;
          user_id: string;
        };
        Insert: {
          account_deleted_at?: string | null;
          body: string;
          created_at?: string;
          deleted_at?: string | null;
          id: string;
          post_id: string;
          user_id: string;
        };
        Update: {
          account_deleted_at?: string | null;
          body?: string;
          created_at?: string;
          deleted_at?: string | null;
          id?: string;
          post_id?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "post_comments_post_id_fkey";
            columns: ["post_id"];
            isOneToOne: false;
            referencedRelation: "posts";
            referencedColumns: ["id"];
          },
        ];
      };
      post_likes: {
        Row: {
          account_deleted_at: string | null;
          created_at: string;
          post_id: string;
          user_id: string;
        };
        Insert: {
          account_deleted_at?: string | null;
          created_at?: string;
          post_id: string;
          user_id: string;
        };
        Update: {
          account_deleted_at?: string | null;
          created_at?: string;
          post_id?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "post_likes_post_id_fkey";
            columns: ["post_id"];
            isOneToOne: false;
            referencedRelation: "posts";
            referencedColumns: ["id"];
          },
        ];
      };
      posts: {
        Row: {
          account_deleted_at: string | null;
          achievement_id: string | null;
          caption: string | null;
          comment_count: number;
          created_at: string;
          deleted_at: string | null;
          id: string;
          image_path: string | null;
          like_count: number;
          meal_id: string | null;
          post_type: string;
          total_carbs_g: number;
          total_fat_g: number;
          total_kcal: number;
          total_protein_g: number;
          user_id: string;
        };
        Insert: {
          account_deleted_at?: string | null;
          achievement_id?: string | null;
          caption?: string | null;
          comment_count?: number;
          created_at?: string;
          deleted_at?: string | null;
          id: string;
          image_path?: string | null;
          like_count?: number;
          meal_id?: string | null;
          post_type?: string;
          total_carbs_g?: number;
          total_fat_g?: number;
          total_kcal?: number;
          total_protein_g?: number;
          user_id: string;
        };
        Update: {
          account_deleted_at?: string | null;
          achievement_id?: string | null;
          caption?: string | null;
          comment_count?: number;
          created_at?: string;
          deleted_at?: string | null;
          id?: string;
          image_path?: string | null;
          like_count?: number;
          meal_id?: string | null;
          post_type?: string;
          total_carbs_g?: number;
          total_fat_g?: number;
          total_kcal?: number;
          total_protein_g?: number;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "posts_achievement_id_fkey";
            columns: ["achievement_id"];
            isOneToOne: false;
            referencedRelation: "achievements";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "posts_meal_id_fkey";
            columns: ["meal_id"];
            isOneToOne: false;
            referencedRelation: "meals";
            referencedColumns: ["id"];
          },
        ];
      };
      profiles: {
        Row: {
          activity_level: Database["public"]["Enums"]["activity_level"] | null;
          avatar_url: string | null;
          birth_date: string | null;
          created_at: string;
          day_start_hour: number;
          full_name: string | null;
          goal: Database["public"]["Enums"]["goal"] | null;
          lgpd_consent_at: string | null;
          locale: string;
          onboarding_context: Json;
          sex: Database["public"]["Enums"]["sex"] | null;
          soft_mode: boolean;
          timezone: string;
          tutorial_completed_at: string | null;
          updated_at: string;
          user_id: string;
          username: string | null;
          wa_window_expires_at: string | null;
        };
        Insert: {
          activity_level?: Database["public"]["Enums"]["activity_level"] | null;
          avatar_url?: string | null;
          birth_date?: string | null;
          created_at?: string;
          day_start_hour?: number;
          full_name?: string | null;
          goal?: Database["public"]["Enums"]["goal"] | null;
          lgpd_consent_at?: string | null;
          locale?: string;
          onboarding_context?: Json;
          sex?: Database["public"]["Enums"]["sex"] | null;
          soft_mode?: boolean;
          timezone: string;
          tutorial_completed_at?: string | null;
          updated_at?: string;
          user_id: string;
          username?: string | null;
          wa_window_expires_at?: string | null;
        };
        Update: {
          activity_level?: Database["public"]["Enums"]["activity_level"] | null;
          avatar_url?: string | null;
          birth_date?: string | null;
          created_at?: string;
          day_start_hour?: number;
          full_name?: string | null;
          goal?: Database["public"]["Enums"]["goal"] | null;
          lgpd_consent_at?: string | null;
          locale?: string;
          onboarding_context?: Json;
          sex?: Database["public"]["Enums"]["sex"] | null;
          soft_mode?: boolean;
          timezone?: string;
          tutorial_completed_at?: string | null;
          updated_at?: string;
          user_id?: string;
          username?: string | null;
          wa_window_expires_at?: string | null;
        };
        Relationships: [];
      };
      profiles_private: {
        Row: {
          phone_e164: string | null;
          phone_hash: string | null;
          phone_verified_at: string | null;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          phone_e164?: string | null;
          phone_hash?: string | null;
          phone_verified_at?: string | null;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          phone_e164?: string | null;
          phone_hash?: string | null;
          phone_verified_at?: string | null;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      push_tokens: {
        Row: {
          created_at: string;
          id: string;
          platform: Database["public"]["Enums"]["device_platform"];
          revoked_at: string | null;
          token: string;
          user_id: string;
        };
        Insert: {
          created_at?: string;
          id?: string;
          platform: Database["public"]["Enums"]["device_platform"];
          revoked_at?: string | null;
          token: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          platform?: Database["public"]["Enums"]["device_platform"];
          revoked_at?: string | null;
          token?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      streaks: {
        Row: {
          current_streak: number;
          freezes_available: number;
          last_hit_day: string | null;
          longest_streak: number;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          current_streak?: number;
          freezes_available?: number;
          last_hit_day?: string | null;
          longest_streak?: number;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          current_streak?: number;
          freezes_available?: number;
          last_hit_day?: string | null;
          longest_streak?: number;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      stripe_events: {
        Row: {
          event_id: string;
          processed_at: string | null;
          received_at: string;
          type: string;
        };
        Insert: {
          event_id: string;
          processed_at?: string | null;
          received_at?: string;
          type: string;
        };
        Update: {
          event_id?: string;
          processed_at?: string | null;
          received_at?: string;
          type?: string;
        };
        Relationships: [];
      };
      subscriptions: {
        Row: {
          created_at: string;
          current_period_end: string | null;
          current_period_start: string | null;
          plan: Database["public"]["Enums"]["subscription_plan"];
          provider: string | null;
          provider_subscription_id: string | null;
          status: Database["public"]["Enums"]["subscription_status"];
          stripe_customer_id: string | null;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          created_at?: string;
          current_period_end?: string | null;
          current_period_start?: string | null;
          plan?: Database["public"]["Enums"]["subscription_plan"];
          provider?: string | null;
          provider_subscription_id?: string | null;
          status?: Database["public"]["Enums"]["subscription_status"];
          stripe_customer_id?: string | null;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          current_period_end?: string | null;
          current_period_start?: string | null;
          plan?: Database["public"]["Enums"]["subscription_plan"];
          provider?: string | null;
          provider_subscription_id?: string | null;
          status?: Database["public"]["Enums"]["subscription_status"];
          stripe_customer_id?: string | null;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      transcriptions: {
        Row: {
          audio_hash: string;
          cost_cents: number;
          created_at: string;
          duration_s: number;
          language: string | null;
          model: string;
          text: string;
        };
        Insert: {
          audio_hash: string;
          cost_cents?: number;
          created_at?: string;
          duration_s: number;
          language?: string | null;
          model: string;
          text: string;
        };
        Update: {
          audio_hash?: string;
          cost_cents?: number;
          created_at?: string;
          duration_s?: number;
          language?: string | null;
          model?: string;
          text?: string;
        };
        Relationships: [];
      };
      trial_fingerprints: {
        Row: {
          created_at: string;
          fingerprint: string;
          first_user_id: string | null;
        };
        Insert: {
          created_at?: string;
          fingerprint: string;
          first_user_id?: string | null;
        };
        Update: {
          created_at?: string;
          fingerprint?: string;
          first_user_id?: string | null;
        };
        Relationships: [];
      };
      user_achievements: {
        Row: {
          achievement_id: string;
          unlocked_at: string;
          user_id: string;
        };
        Insert: {
          achievement_id: string;
          unlocked_at?: string;
          user_id: string;
        };
        Update: {
          achievement_id?: string;
          unlocked_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "user_achievements_achievement_id_fkey";
            columns: ["achievement_id"];
            isOneToOne: false;
            referencedRelation: "achievements";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: {
      following_summaries_view: {
        Row: {
          day: string | null;
          followee_id: string | null;
          goal_hit: boolean | null;
          meals_count: number | null;
        };
        Relationships: [];
      };
      public_profiles: {
        Row: {
          avatar_url: string | null;
          display_name: string | null;
          user_id: string | null;
          username: string | null;
        };
        Insert: {
          avatar_url?: string | null;
          display_name?: string | null;
          user_id?: string | null;
          username?: string | null;
        };
        Update: {
          avatar_url?: string | null;
          display_name?: string | null;
          user_id?: string | null;
          username?: string | null;
        };
        Relationships: [];
      };
      vw_today_summary: {
        Row: {
          carbs_g: number | null;
          day: string | null;
          fat_g: number | null;
          goal_carbs_g: number | null;
          goal_fat_g: number | null;
          goal_hit: boolean | null;
          goal_kcal: number | null;
          goal_protein_g: number | null;
          kcal: number | null;
          meals_count: number | null;
          protein_g: number | null;
          updated_at: string | null;
          user_id: string | null;
        };
        Insert: {
          carbs_g?: number | null;
          day?: string | null;
          fat_g?: number | null;
          goal_carbs_g?: number | null;
          goal_fat_g?: number | null;
          goal_hit?: boolean | null;
          goal_kcal?: number | null;
          goal_protein_g?: number | null;
          kcal?: number | null;
          meals_count?: number | null;
          protein_g?: number | null;
          updated_at?: string | null;
          user_id?: string | null;
        };
        Update: {
          carbs_g?: number | null;
          day?: string | null;
          fat_g?: number | null;
          goal_carbs_g?: number | null;
          goal_fat_g?: number | null;
          goal_hit?: boolean | null;
          goal_kcal?: number | null;
          goal_protein_g?: number | null;
          kcal?: number | null;
          meals_count?: number | null;
          protein_g?: number | null;
          updated_at?: string | null;
          user_id?: string | null;
        };
        Relationships: [];
      };
    };
    Functions: {
      complete_onboarding: { Args: { payload: Json }; Returns: Json };
      complete_onboarding_impl: { Args: { payload: Json }; Returns: Json };
      create_meal_with_items: { Args: { payload: Json }; Returns: Json };
      fitbrother_abandoned_signups: {
        Args: never;
        Returns: {
          user_id: string;
        }[];
      };
      fitbrother_account_is_active: {
        Args: { p_user_id: string };
        Returns: boolean;
      };
      fitbrother_apply_streak: {
        Args: { p_day: string; p_user_id: string };
        Returns: undefined;
      };
      fitbrother_assert_ai_cap: {
        Args: { p_cap: number; p_kind: string; p_user_id: string };
        Returns: undefined;
      };
      fitbrother_assert_required_consents: {
        Args: { payload: Json };
        Returns: undefined;
      };
      fitbrother_cancel_account_deletion: {
        Args: { p_request_id?: string };
        Returns: {
          cancelled_at: string;
          reactivated: boolean;
        }[];
      };
      fitbrother_compute_metrics_daily: {
        Args: { p_day: string };
        Returns: number;
      };
      fitbrother_consume_account_action_authorization: {
        Args: { p_action: string; p_token_hash: string };
        Returns: boolean;
      };
      fitbrother_evaluate_achievements: {
        Args: { p_user_id: string };
        Returns: undefined;
      };
      fitbrother_find_signup_conflict: {
        Args: { p_email: string; p_user_id: string };
        Returns: {
          email_change_sent_at: string;
          has_profile: boolean;
          is_anonymous: boolean;
          user_id: string;
        }[];
      };
      fitbrother_foods_autocomplete: {
        Args: { p_limit?: number; p_query: string };
        Returns: {
          carbs_g: number;
          carbs_per_100g: number;
          fat_g: number;
          fat_per_100g: number;
          food_id: string;
          kcal: number;
          kcal_per_100g: number;
          kind: string;
          name: string;
          protein_g: number;
          protein_per_100g: number;
          quantity: number;
          score: number;
          serving_grams: number;
          serving_label: string;
          unit: Database["public"]["Enums"]["unit"];
        }[];
      };
      fitbrother_foods_fuzzy_match: {
        Args: { p_needle: string; p_threshold?: number };
        Returns: {
          carbs_per_100g: number;
          fat_per_100g: number;
          id: string;
          kcal_per_100g: number;
          name: string;
          protein_per_100g: number;
          serving_grams: number;
          similarity: number;
        }[];
      };
      fitbrother_goal_reminder: { Args: never; Returns: number };
      fitbrother_increment_purge_attempt: {
        Args: { p_user_id: string };
        Returns: undefined;
      };
      fitbrother_insight_targets: {
        Args: { p_period: string };
        Returns: {
          payload: Json;
          period_start: string;
          user_id: string;
        }[];
      };
      fitbrother_nutritional_day: {
        Args: { p_ts?: string; p_user_id: string };
        Returns: string;
      };
      fitbrother_onboarding_reminder: { Args: never; Returns: number };
      fitbrother_recompute_daily_summary: {
        Args: { p_day: string; p_user_id: string };
        Returns: undefined;
      };
      fitbrother_recompute_meal_totals: {
        Args: { p_meal_id: string };
        Returns: undefined;
      };
      fitbrother_record_ai_usage: {
        Args: {
          p_llm_cost_cents?: number;
          p_llm_input_tokens?: number;
          p_llm_output_tokens?: number;
          p_transcription_cost_cents?: number;
          p_transcription_seconds?: number;
          p_user_id: string;
        };
        Returns: undefined;
      };
      fitbrother_request_account_deletion: {
        Args: { p_reason?: string; p_request_id?: string };
        Returns: {
          requested_at: string;
          scheduled_purge_at: string;
        }[];
      };
      fitbrother_streak_alert: { Args: never; Returns: number };
      fitbrother_streak_at_risk: {
        Args: { p_user_id: string };
        Returns: boolean;
      };
      fitbrother_streak_tick: { Args: never; Returns: number };
      fitbrother_today: { Args: { p_user_id: string }; Returns: string };
      fitbrother_weekly_leaderboard: {
        Args: { p_user_id: string };
        Returns: {
          full_name: string;
          user_id: string;
          weekly_hits: number;
          window_streak: number;
        }[];
      };
      show_limit: { Args: never; Returns: number };
      show_trgm: { Args: { "": string }; Returns: string[] };
      unaccent: { Args: { "": string }; Returns: string };
    };
    Enums: {
      activity_level: "sedentary" | "light" | "moderate" | "active" | "very_active";
      consent_scope:
        | "terms"
        | "privacy"
        | "marketing"
        | "ai_processing"
        | "data_export"
        | "health_data";
      device_platform: "ios" | "android";
      food_source: "taco" | "usda" | "openfoodfacts" | "ai" | "user";
      friendship_status: "pending" | "accepted" | "blocked";
      goal: "lose" | "maintain" | "gain";
      insight_period: "day" | "week" | "month";
      meal_source:
        | "app_text"
        | "app_audio"
        | "wa_text"
        | "wa_audio"
        | "manual"
        | "app_photo"
        | "app_barcode";
      meal_type: "breakfast" | "lunch" | "snack" | "dinner" | "other";
      notification_channel: "push" | "wa" | "email";
      notification_kind:
        | "streak_alert"
        | "goal_reminder"
        | "friend_activity"
        | "meal_confirmation"
        | "achievement"
        | "post_like"
        | "post_comment"
        | "insight_ready"
        | "onboarding_reminder";
      sex: "male" | "female" | "other";
      subscription_plan: "free" | "pro";
      subscription_status: "active" | "past_due" | "canceled" | "trialing";
      unit: "g" | "ml" | "unit" | "slice" | "cup" | "tbsp" | "tsp";
      wa_direction: "in" | "out";
      wa_kind: "text" | "audio" | "image" | "status";
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {
      activity_level: ["sedentary", "light", "moderate", "active", "very_active"],
      consent_scope: [
        "terms",
        "privacy",
        "marketing",
        "ai_processing",
        "data_export",
        "health_data",
      ],
      device_platform: ["ios", "android"],
      food_source: ["taco", "usda", "openfoodfacts", "ai", "user"],
      friendship_status: ["pending", "accepted", "blocked"],
      goal: ["lose", "maintain", "gain"],
      insight_period: ["day", "week", "month"],
      meal_source: [
        "app_text",
        "app_audio",
        "wa_text",
        "wa_audio",
        "manual",
        "app_photo",
        "app_barcode",
      ],
      meal_type: ["breakfast", "lunch", "snack", "dinner", "other"],
      notification_channel: ["push", "wa", "email"],
      notification_kind: [
        "streak_alert",
        "goal_reminder",
        "friend_activity",
        "meal_confirmation",
        "achievement",
        "post_like",
        "post_comment",
        "insight_ready",
        "onboarding_reminder",
      ],
      sex: ["male", "female", "other"],
      subscription_plan: ["free", "pro"],
      subscription_status: ["active", "past_due", "canceled", "trialing"],
      unit: ["g", "ml", "unit", "slice", "cup", "tbsp", "tsp"],
      wa_direction: ["in", "out"],
      wa_kind: ["text", "audio", "image", "status"],
    },
  },
} as const;
