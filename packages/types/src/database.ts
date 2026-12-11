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
      account_invitations: {
        Row: {
          account_id: string
          created_at: string
          email: string
          expires_at: string
          id: string
          invited_by: string | null
          role: string
          token: string | null
        }
        Insert: {
          account_id: string
          created_at?: string
          email: string
          expires_at: string
          id?: string
          invited_by?: string | null
          role: string
          token?: string | null
        }
        Update: {
          account_id?: string
          created_at?: string
          email?: string
          expires_at?: string
          id?: string
          invited_by?: string | null
          role?: string
          token?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "account_invitations_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      account_members: {
        Row: {
          account_id: string
          id: string
          invited_at: string | null
          joined_at: string | null
          role: string
          status: string
          user_id: string
        }
        Insert: {
          account_id: string
          id?: string
          invited_at?: string | null
          joined_at?: string | null
          role: string
          status?: string
          user_id: string
        }
        Update: {
          account_id?: string
          id?: string
          invited_at?: string | null
          joined_at?: string | null
          role?: string
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "account_members_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      accounts: {
        Row: {
          brand_color: string | null
          business_context: string | null
          business_context_source: string | null
          business_context_updated_at: string | null
          created_at: string
          help_center_url: string | null
          id: string
          industry: string | null
          language: string
          name: string
          onboarding_completed_at: string | null
          onboarding_offered_at: string | null
          plan_id: string
          privacy_url: string | null
          seat_limit: number | null
          signature_html: string | null
          signature_plain: string | null
          slug: string
          status_url: string | null
          ticket_prefix: string
          unsubscribe_url: string | null
        }
        Insert: {
          brand_color?: string | null
          business_context?: string | null
          business_context_source?: string | null
          business_context_updated_at?: string | null
          created_at?: string
          help_center_url?: string | null
          id?: string
          industry?: string | null
          language?: string
          name: string
          onboarding_completed_at?: string | null
          onboarding_offered_at?: string | null
          plan_id: string
          privacy_url?: string | null
          seat_limit?: number | null
          signature_html?: string | null
          signature_plain?: string | null
          slug: string
          status_url?: string | null
          ticket_prefix?: string
          unsubscribe_url?: string | null
        }
        Update: {
          brand_color?: string | null
          business_context?: string | null
          business_context_source?: string | null
          business_context_updated_at?: string | null
          created_at?: string
          help_center_url?: string | null
          id?: string
          industry?: string | null
          language?: string
          name?: string
          onboarding_completed_at?: string | null
          onboarding_offered_at?: string | null
          plan_id?: string
          privacy_url?: string | null
          seat_limit?: number | null
          signature_html?: string | null
          signature_plain?: string | null
          slug?: string
          status_url?: string | null
          ticket_prefix?: string
          unsubscribe_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "accounts_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "plans"
            referencedColumns: ["id"]
          },
        ]
      }
      admin_audit_log: {
        Row: {
          action: string
          admin_user_id: string
          changes: Json | null
          created_at: string
          id: string
          target_id: string | null
          target_table: string
        }
        Insert: {
          action: string
          admin_user_id: string
          changes?: Json | null
          created_at?: string
          id?: string
          target_id?: string | null
          target_table: string
        }
        Update: {
          action?: string
          admin_user_id?: string
          changes?: Json | null
          created_at?: string
          id?: string
          target_id?: string | null
          target_table?: string
        }
        Relationships: [
          {
            foreignKeyName: "admin_audit_log_admin_user_id_fkey"
            columns: ["admin_user_id"]
            isOneToOne: false
            referencedRelation: "admin_users"
            referencedColumns: ["id"]
          },
        ]
      }
      admin_users: {
        Row: {
          auth_uid: string
          avatar_url: string | null
          created_at: string
          display_name: string
          email: string
          id: string
          is_active: boolean
          last_login_at: string | null
          role: string
          updated_at: string
        }
        Insert: {
          auth_uid: string
          avatar_url?: string | null
          created_at?: string
          display_name: string
          email: string
          id?: string
          is_active?: boolean
          last_login_at?: string | null
          role?: string
          updated_at?: string
        }
        Update: {
          auth_uid?: string
          avatar_url?: string | null
          created_at?: string
          display_name?: string
          email?: string
          id?: string
          is_active?: boolean
          last_login_at?: string | null
          role?: string
          updated_at?: string
        }
        Relationships: []
      }
      categorization_feedback: {
        Row: {
          confidence_score: number
          created_at: string
          final_category: string | null
          final_priority: string | null
          final_sentiment: string | null
          id: string
          is_correction: boolean
          model_version: string
          outcome: string
          predicted_category: string | null
          predicted_priority: string | null
          predicted_sentiment: string | null
          proposal_id: string
          ticket_id: string | null
        }
        Insert: {
          confidence_score: number
          created_at?: string
          final_category?: string | null
          final_priority?: string | null
          final_sentiment?: string | null
          id?: string
          is_correction?: boolean
          model_version: string
          outcome: string
          predicted_category?: string | null
          predicted_priority?: string | null
          predicted_sentiment?: string | null
          proposal_id: string
          ticket_id?: string | null
        }
        Update: {
          confidence_score?: number
          created_at?: string
          final_category?: string | null
          final_priority?: string | null
          final_sentiment?: string | null
          id?: string
          is_correction?: boolean
          model_version?: string
          outcome?: string
          predicted_category?: string | null
          predicted_priority?: string | null
          predicted_sentiment?: string | null
          proposal_id?: string
          ticket_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "categorization_feedback_proposal_id_fkey"
            columns: ["proposal_id"]
            isOneToOne: false
            referencedRelation: "ticket_proposals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "categorization_feedback_ticket_id_fkey"
            columns: ["ticket_id"]
            isOneToOne: false
            referencedRelation: "tickets"
            referencedColumns: ["id"]
          },
        ]
      }
      channel_integrations: {
        Row: {
          account_id: string
          created_at: string
          display_name: string | null
          external_account_id: string
          gmail_history_id: string | null
          id: string
          is_active: boolean
          last_synced_at: string | null
          provider: string
          updated_at: string
        }
        Insert: {
          account_id: string
          created_at?: string
          display_name?: string | null
          external_account_id: string
          gmail_history_id?: string | null
          id?: string
          is_active?: boolean
          last_synced_at?: string | null
          provider: string
          updated_at?: string
        }
        Update: {
          account_id?: string
          created_at?: string
          display_name?: string | null
          external_account_id?: string
          gmail_history_id?: string | null
          id?: string
          is_active?: boolean
          last_synced_at?: string | null
          provider?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "channel_integrations_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      classification_feedback: {
        Row: {
          account_id: string
          ai_category: string | null
          ai_confidence: number | null
          ai_derivation_version: string | null
          ai_mail_facts: Json | null
          ai_model_verdict: Json | null
          ai_model_version: string | null
          ai_priority: string | null
          ai_prompt_version: string | null
          ai_routing_policy_version: string | null
          ai_sentiment: string | null
          ai_ticket_type: string | null
          correct_category: string | null
          correct_priority: string | null
          correct_sentiment: string | null
          correct_ticket_type: string | null
          corrected_by: string
          created_at: string
          id: string
          notes: string | null
          submitted_by_user_id: string | null
          ticket_id: string
        }
        Insert: {
          account_id: string
          ai_category?: string | null
          ai_confidence?: number | null
          ai_derivation_version?: string | null
          ai_mail_facts?: Json | null
          ai_model_verdict?: Json | null
          ai_model_version?: string | null
          ai_priority?: string | null
          ai_prompt_version?: string | null
          ai_routing_policy_version?: string | null
          ai_sentiment?: string | null
          ai_ticket_type?: string | null
          correct_category?: string | null
          correct_priority?: string | null
          correct_sentiment?: string | null
          correct_ticket_type?: string | null
          corrected_by: string
          created_at?: string
          id?: string
          notes?: string | null
          submitted_by_user_id?: string | null
          ticket_id: string
        }
        Update: {
          account_id?: string
          ai_category?: string | null
          ai_confidence?: number | null
          ai_derivation_version?: string | null
          ai_mail_facts?: Json | null
          ai_model_verdict?: Json | null
          ai_model_version?: string | null
          ai_priority?: string | null
          ai_prompt_version?: string | null
          ai_routing_policy_version?: string | null
          ai_sentiment?: string | null
          ai_ticket_type?: string | null
          correct_category?: string | null
          correct_priority?: string | null
          correct_sentiment?: string | null
          correct_ticket_type?: string | null
          corrected_by?: string
          created_at?: string
          id?: string
          notes?: string | null
          submitted_by_user_id?: string | null
          ticket_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "classification_feedback_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "classification_feedback_ticket_id_fkey"
            columns: ["ticket_id"]
            isOneToOne: false
            referencedRelation: "tickets"
            referencedColumns: ["id"]
          },
        ]
      }
      clients: {
        Row: {
          account_id: string
          authorized_emails: string[] | null
          contact_persons: Json | null
          created_at: string | null
          id: string
          internal_id: string
          legal_id: string | null
          name: string
          plan_type: string | null
          sla_level: string | null
          telephone: string | null
          updated_at: string | null
        }
        Insert: {
          account_id: string
          authorized_emails?: string[] | null
          contact_persons?: Json | null
          created_at?: string | null
          id?: string
          internal_id: string
          legal_id?: string | null
          name: string
          plan_type?: string | null
          sla_level?: string | null
          telephone?: string | null
          updated_at?: string | null
        }
        Update: {
          account_id?: string
          authorized_emails?: string[] | null
          contact_persons?: Json | null
          created_at?: string | null
          id?: string
          internal_id?: string
          legal_id?: string | null
          name?: string
          plan_type?: string | null
          sla_level?: string | null
          telephone?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "clients_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      conversations: {
        Row: {
          account_id: string
          channel_integration_id: string
          created_at: string
          customer_avatar_url: string | null
          customer_display_name: string | null
          customer_external_id: string
          external_thread_id: string | null
          id: string
          status: string
          updated_at: string
        }
        Insert: {
          account_id: string
          channel_integration_id: string
          created_at?: string
          customer_avatar_url?: string | null
          customer_display_name?: string | null
          customer_external_id: string
          external_thread_id?: string | null
          id?: string
          status?: string
          updated_at?: string
        }
        Update: {
          account_id?: string
          channel_integration_id?: string
          created_at?: string
          customer_avatar_url?: string | null
          customer_display_name?: string | null
          customer_external_id?: string
          external_thread_id?: string | null
          id?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "conversations_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversations_channel_integration_id_fkey"
            columns: ["channel_integration_id"]
            isOneToOne: false
            referencedRelation: "channel_integrations"
            referencedColumns: ["id"]
          },
        ]
      }
      csat_events: {
        Row: {
          comment: string | null
          id: string
          score: number | null
          submitted_at: string | null
          ticket_id: string
        }
        Insert: {
          comment?: string | null
          id?: string
          score?: number | null
          submitted_at?: string | null
          ticket_id: string
        }
        Update: {
          comment?: string | null
          id?: string
          score?: number | null
          submitted_at?: string | null
          ticket_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "csat_events_ticket_id_fkey"
            columns: ["ticket_id"]
            isOneToOne: false
            referencedRelation: "tickets"
            referencedColumns: ["id"]
          },
        ]
      }
      decision_work_breaker: {
        Row: {
          changed_at: string
          half_open: boolean
          id: boolean
          level: number
          open_until: string | null
        }
        Insert: {
          changed_at?: string
          half_open?: boolean
          id?: boolean
          level?: number
          open_until?: string | null
        }
        Update: {
          changed_at?: string
          half_open?: boolean
          id?: boolean
          level?: number
          open_until?: string | null
        }
        Relationships: []
      }
      decision_work_items: {
        Row: {
          account_id: string
          attempts: number
          available_at: string
          contract: string
          created_at: string
          dedupe_key: string
          first_failed_at: string | null
          id: string
          knowledge_version_id: string | null
          last_error: string | null
          message_id: string | null
          requeued_at: string | null
          requeued_by: string | null
          status: string
          ticket_id: string | null
        }
        Insert: {
          account_id: string
          attempts?: number
          available_at?: string
          contract: string
          created_at?: string
          dedupe_key: string
          first_failed_at?: string | null
          id?: string
          knowledge_version_id?: string | null
          last_error?: string | null
          message_id?: string | null
          requeued_at?: string | null
          requeued_by?: string | null
          status?: string
          ticket_id?: string | null
        }
        Update: {
          account_id?: string
          attempts?: number
          available_at?: string
          contract?: string
          created_at?: string
          dedupe_key?: string
          first_failed_at?: string | null
          id?: string
          knowledge_version_id?: string | null
          last_error?: string | null
          message_id?: string | null
          requeued_at?: string | null
          requeued_by?: string | null
          status?: string
          ticket_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "decision_work_items_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "decision_work_items_knowledge_version_id_fkey"
            columns: ["knowledge_version_id"]
            isOneToOne: false
            referencedRelation: "current_knowledge"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "decision_work_items_knowledge_version_id_fkey"
            columns: ["knowledge_version_id"]
            isOneToOne: false
            referencedRelation: "knowledge_versions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "decision_work_items_knowledge_version_id_fkey"
            columns: ["knowledge_version_id"]
            isOneToOne: false
            referencedRelation: "latest_knowledge"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "decision_work_items_message_id_fkey"
            columns: ["message_id"]
            isOneToOne: false
            referencedRelation: "messages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "decision_work_items_ticket_id_fkey"
            columns: ["ticket_id"]
            isOneToOne: false
            referencedRelation: "tickets"
            referencedColumns: ["id"]
          },
        ]
      }
      decision_work_outcomes: {
        Row: {
          id: number
          ok: boolean
          outage_failure: boolean
          recorded_at: string
        }
        Insert: {
          id?: never
          ok: boolean
          outage_failure: boolean
          recorded_at?: string
        }
        Update: {
          id?: never
          ok?: boolean
          outage_failure?: boolean
          recorded_at?: string
        }
        Relationships: []
      }
      draft_contact: {
        Row: {
          account_id: string
          confidence: number
          confirmed_at: string | null
          confirmed_by: string | null
          created_at: string
          display_name: string | null
          email: string | null
          evidence_count: number
          external_ref: string | null
          external_source: string | null
          first_seen_at: string
          id: string
          last_seen_at: string
          merged_into_id: string | null
          metadata: Json
          organization: string | null
          origin: Database["public"]["Enums"]["draft_contact_origin"]
          phone: string | null
          source_tickets: string[]
          status: Database["public"]["Enums"]["draft_contact_status"]
          updated_at: string
        }
        Insert: {
          account_id: string
          confidence?: number
          confirmed_at?: string | null
          confirmed_by?: string | null
          created_at?: string
          display_name?: string | null
          email?: string | null
          evidence_count?: number
          external_ref?: string | null
          external_source?: string | null
          first_seen_at?: string
          id?: string
          last_seen_at?: string
          merged_into_id?: string | null
          metadata?: Json
          organization?: string | null
          origin?: Database["public"]["Enums"]["draft_contact_origin"]
          phone?: string | null
          source_tickets?: string[]
          status?: Database["public"]["Enums"]["draft_contact_status"]
          updated_at?: string
        }
        Update: {
          account_id?: string
          confidence?: number
          confirmed_at?: string | null
          confirmed_by?: string | null
          created_at?: string
          display_name?: string | null
          email?: string | null
          evidence_count?: number
          external_ref?: string | null
          external_source?: string | null
          first_seen_at?: string
          id?: string
          last_seen_at?: string
          merged_into_id?: string | null
          metadata?: Json
          organization?: string | null
          origin?: Database["public"]["Enums"]["draft_contact_origin"]
          phone?: string | null
          source_tickets?: string[]
          status?: Database["public"]["Enums"]["draft_contact_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "draft_contact_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "draft_contact_merged_into_id_fkey"
            columns: ["merged_into_id"]
            isOneToOne: false
            referencedRelation: "draft_contact"
            referencedColumns: ["id"]
          },
        ]
      }
      draft_contact_audit_log: {
        Row: {
          account_id: string
          action: string
          actor_user_id: string
          created_at: string
          diff: Json | null
          draft_id: string
          id: string
        }
        Insert: {
          account_id: string
          action: string
          actor_user_id: string
          created_at?: string
          diff?: Json | null
          draft_id: string
          id?: string
        }
        Update: {
          account_id?: string
          action?: string
          actor_user_id?: string
          created_at?: string
          diff?: Json | null
          draft_id?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "draft_contact_audit_log_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "draft_contact_audit_log_draft_id_fkey"
            columns: ["draft_id"]
            isOneToOne: false
            referencedRelation: "draft_contact"
            referencedColumns: ["id"]
          },
        ]
      }
      escalation_contacts: {
        Row: {
          account_id: string
          channel: string
          created_at: string | null
          escalation_level: number
          id: string
          is_active: boolean | null
          name: string
          phone_number: string
        }
        Insert: {
          account_id: string
          channel?: string
          created_at?: string | null
          escalation_level?: number
          id?: string
          is_active?: boolean | null
          name: string
          phone_number: string
        }
        Update: {
          account_id?: string
          channel?: string
          created_at?: string | null
          escalation_level?: number
          id?: string
          is_active?: boolean | null
          name?: string
          phone_number?: string
        }
        Relationships: [
          {
            foreignKeyName: "escalation_contacts_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      escalations: {
        Row: {
          context: Json | null
          created_at: string | null
          escalated_by: string
          escalated_to_level: number
          id: string
          notification_channel: string | null
          notification_sent: boolean | null
          notification_sent_at: string | null
          reason: string | null
          ticket_id: string
        }
        Insert: {
          context?: Json | null
          created_at?: string | null
          escalated_by: string
          escalated_to_level: number
          id?: string
          notification_channel?: string | null
          notification_sent?: boolean | null
          notification_sent_at?: string | null
          reason?: string | null
          ticket_id: string
        }
        Update: {
          context?: Json | null
          created_at?: string | null
          escalated_by?: string
          escalated_to_level?: number
          id?: string
          notification_channel?: string | null
          notification_sent?: boolean | null
          notification_sent_at?: string | null
          reason?: string | null
          ticket_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "escalations_ticket_id_fkey"
            columns: ["ticket_id"]
            isOneToOne: false
            referencedRelation: "tickets"
            referencedColumns: ["id"]
          },
        ]
      }
      kb_articles: {
        Row: {
          account_id: string
          content: string
          created_at: string | null
          embedding: string | null
          id: string
          is_published: boolean | null
          review_status: string | null
          reviewed_by: string | null
          source_key: string | null
          tags: string[] | null
          title: string
          updated_at: string | null
        }
        Insert: {
          account_id: string
          content: string
          created_at?: string | null
          embedding?: string | null
          id?: string
          is_published?: boolean | null
          review_status?: string | null
          reviewed_by?: string | null
          source_key?: string | null
          tags?: string[] | null
          title: string
          updated_at?: string | null
        }
        Update: {
          account_id?: string
          content?: string
          created_at?: string | null
          embedding?: string | null
          id?: string
          is_published?: boolean | null
          review_status?: string | null
          reviewed_by?: string | null
          source_key?: string | null
          tags?: string[] | null
          title?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "kb_articles_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      knowledge_candidate_runs: {
        Row: {
          account_id: string
          candidate_limit: number
          created_at: string
          eligible_tickets: number
          id: string
          limit_reached: boolean
          missing_knowledge_embedding: boolean
          pending_without_embedding: number
          selected_tickets: number
          similarity_threshold: number
          version_id: string
        }
        Insert: {
          account_id: string
          candidate_limit: number
          created_at?: string
          eligible_tickets: number
          id?: string
          limit_reached: boolean
          missing_knowledge_embedding: boolean
          pending_without_embedding: number
          selected_tickets: number
          similarity_threshold: number
          version_id: string
        }
        Update: {
          account_id?: string
          candidate_limit?: number
          created_at?: string
          eligible_tickets?: number
          id?: string
          limit_reached?: boolean
          missing_knowledge_embedding?: boolean
          pending_without_embedding?: number
          selected_tickets?: number
          similarity_threshold?: number
          version_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "knowledge_candidate_runs_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "knowledge_candidate_runs_version_id_fkey"
            columns: ["version_id"]
            isOneToOne: false
            referencedRelation: "current_knowledge"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "knowledge_candidate_runs_version_id_fkey"
            columns: ["version_id"]
            isOneToOne: false
            referencedRelation: "knowledge_versions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "knowledge_candidate_runs_version_id_fkey"
            columns: ["version_id"]
            isOneToOne: false
            referencedRelation: "latest_knowledge"
            referencedColumns: ["id"]
          },
        ]
      }
      knowledge_embeddings: {
        Row: {
          account_id: string
          created_at: string
          embedding: string
          source: string
          version_id: string
        }
        Insert: {
          account_id: string
          created_at?: string
          embedding: string
          source: string
          version_id: string
        }
        Update: {
          account_id?: string
          created_at?: string
          embedding?: string
          source?: string
          version_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "knowledge_embeddings_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "knowledge_embeddings_version_id_fkey"
            columns: ["version_id"]
            isOneToOne: true
            referencedRelation: "current_knowledge"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "knowledge_embeddings_version_id_fkey"
            columns: ["version_id"]
            isOneToOne: true
            referencedRelation: "knowledge_versions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "knowledge_embeddings_version_id_fkey"
            columns: ["version_id"]
            isOneToOne: true
            referencedRelation: "latest_knowledge"
            referencedColumns: ["id"]
          },
        ]
      }
      knowledge_versions: {
        Row: {
          account_id: string
          actor_user_id: string | null
          created_at: string
          id: string
          revision: number
          snapshot: Json
          source_id: string
          source_kind: string
          status: string
        }
        Insert: {
          account_id: string
          actor_user_id?: string | null
          created_at?: string
          id?: string
          revision?: never
          snapshot: Json
          source_id: string
          source_kind: string
          status: string
        }
        Update: {
          account_id?: string
          actor_user_id?: string | null
          created_at?: string
          id?: string
          revision?: never
          snapshot?: Json
          source_id?: string
          source_kind?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "knowledge_versions_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      llm_calls: {
        Row: {
          account_id: string | null
          completion_tokens: number | null
          confidence_score: number | null
          created_at: string
          error_code: string | null
          error_detail: string | null
          feature: string
          id: string
          latency_ms: number | null
          model: string
          outcome: string | null
          outcome_recorded_at: string | null
          prompt_text: string
          prompt_tokens: number | null
          prompt_version: string | null
          provider: string
          response_text: string | null
          ticket_id: string | null
          triggered_by_user_id: string | null
        }
        Insert: {
          account_id?: string | null
          completion_tokens?: number | null
          confidence_score?: number | null
          created_at?: string
          error_code?: string | null
          error_detail?: string | null
          feature: string
          id?: string
          latency_ms?: number | null
          model: string
          outcome?: string | null
          outcome_recorded_at?: string | null
          prompt_text: string
          prompt_tokens?: number | null
          prompt_version?: string | null
          provider: string
          response_text?: string | null
          ticket_id?: string | null
          triggered_by_user_id?: string | null
        }
        Update: {
          account_id?: string | null
          completion_tokens?: number | null
          confidence_score?: number | null
          created_at?: string
          error_code?: string | null
          error_detail?: string | null
          feature?: string
          id?: string
          latency_ms?: number | null
          model?: string
          outcome?: string | null
          outcome_recorded_at?: string | null
          prompt_text?: string
          prompt_tokens?: number | null
          prompt_version?: string | null
          provider?: string
          response_text?: string | null
          ticket_id?: string | null
          triggered_by_user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "llm_calls_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "llm_calls_ticket_id_fkey"
            columns: ["ticket_id"]
            isOneToOne: false
            referencedRelation: "tickets"
            referencedColumns: ["id"]
          },
        ]
      }
      messages: {
        Row: {
          account_id: string
          body_html: string | null
          body_plain: string | null
          channel_integration_id: string
          classification_attempt_count: number
          classification_status: string | null
          classified_at: string | null
          conversation_id: string | null
          created_at: string
          delivery_status: string | null
          direction: string
          external_id: string | null
          id: string
          last_classification_attempt_at: string | null
          mail_facts: Json | null
          message_id_header: string | null
          processing_batch: string | null
          processing_tier: number | null
          raw_payload: Json | null
          received_at: string
          routing_policy_version: string | null
          send_attempts: number
          send_error: Json | null
          sender_display_name: string | null
          sender_external_id: string | null
          skip_reason: string | null
          snippet: string | null
          subject: string | null
          thread_external_id: string | null
        }
        Insert: {
          account_id: string
          body_html?: string | null
          body_plain?: string | null
          channel_integration_id: string
          classification_attempt_count?: number
          classification_status?: string | null
          classified_at?: string | null
          conversation_id?: string | null
          created_at?: string
          delivery_status?: string | null
          direction: string
          external_id?: string | null
          id?: string
          last_classification_attempt_at?: string | null
          mail_facts?: Json | null
          message_id_header?: string | null
          processing_batch?: string | null
          processing_tier?: number | null
          raw_payload?: Json | null
          received_at: string
          routing_policy_version?: string | null
          send_attempts?: number
          send_error?: Json | null
          sender_display_name?: string | null
          sender_external_id?: string | null
          skip_reason?: string | null
          snippet?: string | null
          subject?: string | null
          thread_external_id?: string | null
        }
        Update: {
          account_id?: string
          body_html?: string | null
          body_plain?: string | null
          channel_integration_id?: string
          classification_attempt_count?: number
          classification_status?: string | null
          classified_at?: string | null
          conversation_id?: string | null
          created_at?: string
          delivery_status?: string | null
          direction?: string
          external_id?: string | null
          id?: string
          last_classification_attempt_at?: string | null
          mail_facts?: Json | null
          message_id_header?: string | null
          processing_batch?: string | null
          processing_tier?: number | null
          raw_payload?: Json | null
          received_at?: string
          routing_policy_version?: string | null
          send_attempts?: number
          send_error?: Json | null
          sender_display_name?: string | null
          sender_external_id?: string | null
          skip_reason?: string | null
          snippet?: string | null
          subject?: string | null
          thread_external_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "messages_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_channel_integration_id_fkey"
            columns: ["channel_integration_id"]
            isOneToOne: false
            referencedRelation: "channel_integrations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          account_id: string
          body: string
          created_at: string
          id: string
          kind: string
          read_at: string | null
          recipient_user_id: string
          ticket_id: string | null
          ticket_note_id: string | null
          title: string
        }
        Insert: {
          account_id: string
          body: string
          created_at?: string
          id?: string
          kind: string
          read_at?: string | null
          recipient_user_id: string
          ticket_id?: string | null
          ticket_note_id?: string | null
          title: string
        }
        Update: {
          account_id?: string
          body?: string
          created_at?: string
          id?: string
          kind?: string
          read_at?: string | null
          recipient_user_id?: string
          ticket_id?: string | null
          ticket_note_id?: string | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_ticket_id_fkey"
            columns: ["ticket_id"]
            isOneToOne: false
            referencedRelation: "tickets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_ticket_note_id_fkey"
            columns: ["ticket_note_id"]
            isOneToOne: false
            referencedRelation: "ticket_notes"
            referencedColumns: ["id"]
          },
        ]
      }
      oauth_credentials: {
        Row: {
          access_token_enc: string | null
          account_id: string
          created_at: string | null
          expires_at: string | null
          external_account_id: string
          granted_by_user_id: string | null
          id: string
          metadata: Json | null
          provider: string
          refresh_token_enc: string | null
          scope: string | null
          updated_at: string | null
        }
        Insert: {
          access_token_enc?: string | null
          account_id: string
          created_at?: string | null
          expires_at?: string | null
          external_account_id: string
          granted_by_user_id?: string | null
          id?: string
          metadata?: Json | null
          provider: string
          refresh_token_enc?: string | null
          scope?: string | null
          updated_at?: string | null
        }
        Update: {
          access_token_enc?: string | null
          account_id?: string
          created_at?: string | null
          expires_at?: string | null
          external_account_id?: string
          granted_by_user_id?: string | null
          id?: string
          metadata?: Json | null
          provider?: string
          refresh_token_enc?: string | null
          scope?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "oauth_credentials_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      operational_learning: {
        Row: {
          account_id: string
          confidence: number | null
          created_at: string
          evidence: Json
          id: string
          learning_type: string
          origin: string
          reviewed_at: string | null
          reviewed_by: string | null
          source_count: number
          source_key: string | null
          status: string
          summary: string
          ticket_ids: string[]
          updated_at: string
        }
        Insert: {
          account_id: string
          confidence?: number | null
          created_at?: string
          evidence?: Json
          id?: string
          learning_type: string
          origin: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          source_count?: number
          source_key?: string | null
          status: string
          summary: string
          ticket_ids?: string[]
          updated_at?: string
        }
        Update: {
          account_id?: string
          confidence?: number | null
          created_at?: string
          evidence?: Json
          id?: string
          learning_type?: string
          origin?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          source_count?: number
          source_key?: string | null
          status?: string
          summary?: string
          ticket_ids?: string[]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "operational_learning_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      plans: {
        Row: {
          code: string
          created_at: string
          id: string
          is_public: boolean
          name: string
          seat_limit_default: number
          sort_order: number
          updated_at: string
        }
        Insert: {
          code: string
          created_at?: string
          id?: string
          is_public?: boolean
          name: string
          seat_limit_default: number
          sort_order?: number
          updated_at?: string
        }
        Update: {
          code?: string
          created_at?: string
          id?: string
          is_public?: boolean
          name?: string
          seat_limit_default?: number
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          company_name: string | null
          created_at: string | null
          email: string
          id: string
          name: string | null
          updated_at: string | null
        }
        Insert: {
          company_name?: string | null
          created_at?: string | null
          email: string
          id: string
          name?: string | null
          updated_at?: string | null
        }
        Update: {
          company_name?: string | null
          created_at?: string | null
          email?: string
          id?: string
          name?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      response_templates: {
        Row: {
          account_id: string
          category: string | null
          content: string
          content_html: string | null
          created_at: string
          id: string
          is_active: boolean
          locale: string
          title: string
          updated_at: string
        }
        Insert: {
          account_id: string
          category?: string | null
          content: string
          content_html?: string | null
          created_at?: string
          id?: string
          is_active?: boolean
          locale?: string
          title: string
          updated_at?: string
        }
        Update: {
          account_id?: string
          category?: string | null
          content?: string
          content_html?: string | null
          created_at?: string
          id?: string
          is_active?: boolean
          locale?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "response_templates_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      semantic_indexes: {
        Row: {
          account_id: string
          created_at: string
          dimensions: number
          embedding: string
          model: string
          preparation: string
          provider: string
          revision: string
          source_id: string
          source_kind: string
        }
        Insert: {
          account_id: string
          created_at?: string
          dimensions: number
          embedding: string
          model: string
          preparation: string
          provider: string
          revision: string
          source_id: string
          source_kind: string
        }
        Update: {
          account_id?: string
          created_at?: string
          dimensions?: number
          embedding?: string
          model?: string
          preparation?: string
          provider?: string
          revision?: string
          source_id?: string
          source_kind?: string
        }
        Relationships: [
          {
            foreignKeyName: "semantic_indexes_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      support_channels: {
        Row: {
          account_id: string
          channel_type: string
          connected_at: string | null
          connected_by_user_id: string | null
          created_at: string
          credential_id: string | null
          display_name: string | null
          email_address: string
          id: string
          is_active: boolean
          is_primary: boolean
        }
        Insert: {
          account_id: string
          channel_type: string
          connected_at?: string | null
          connected_by_user_id?: string | null
          created_at?: string
          credential_id?: string | null
          display_name?: string | null
          email_address: string
          id?: string
          is_active?: boolean
          is_primary?: boolean
        }
        Update: {
          account_id?: string
          channel_type?: string
          connected_at?: string | null
          connected_by_user_id?: string | null
          created_at?: string
          credential_id?: string | null
          display_name?: string | null
          email_address?: string
          id?: string
          is_active?: boolean
          is_primary?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "support_channels_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "support_channels_credential_id_fkey"
            columns: ["credential_id"]
            isOneToOne: false
            referencedRelation: "oauth_credentials"
            referencedColumns: ["id"]
          },
        ]
      }
      support_schedules: {
        Row: {
          account_id: string
          day_of_week: number
          end_time: string
          id: string
          start_time: string
          timezone: string
        }
        Insert: {
          account_id: string
          day_of_week: number
          end_time: string
          id?: string
          start_time: string
          timezone?: string
        }
        Update: {
          account_id?: string
          day_of_week?: number
          end_time?: string
          id?: string
          start_time?: string
          timezone?: string
        }
        Relationships: [
          {
            foreignKeyName: "support_schedules_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      tenant_priority_config: {
        Row: {
          account_id: string
          id: string
          updated_at: string
          weight_age: number
          weight_emotion: number
          weight_plan: number
          weight_type: number
        }
        Insert: {
          account_id: string
          id?: string
          updated_at?: string
          weight_age?: number
          weight_emotion?: number
          weight_plan?: number
          weight_type?: number
        }
        Update: {
          account_id?: string
          id?: string
          updated_at?: string
          weight_age?: number
          weight_emotion?: number
          weight_plan?: number
          weight_type?: number
        }
        Relationships: [
          {
            foreignKeyName: "tenant_priority_config_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: true
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      tenant_sla_rules: {
        Row: {
          account_id: string
          id: string
          plan_tier: string
          resolution_hours: number | null
          response_hours: number
          ticket_type: string
        }
        Insert: {
          account_id: string
          id?: string
          plan_tier: string
          resolution_hours?: number | null
          response_hours: number
          ticket_type: string
        }
        Update: {
          account_id?: string
          id?: string
          plan_tier?: string
          resolution_hours?: number | null
          response_hours?: number
          ticket_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "tenant_sla_rules_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      ticket_activity_log: {
        Row: {
          account_id: string
          actor_ref: string | null
          actor_type: string
          actor_user_id: string | null
          domain: string
          event_type: string
          id: string
          idempotency_key: string | null
          metadata: Json | null
          occurred_at: string
          reason: string | null
          recorded_at: string
          seq: number
          ticket_id: string
        }
        Insert: {
          account_id: string
          actor_ref?: string | null
          actor_type: string
          actor_user_id?: string | null
          domain: string
          event_type: string
          id?: string
          idempotency_key?: string | null
          metadata?: Json | null
          occurred_at: string
          reason?: string | null
          recorded_at?: string
          seq?: never
          ticket_id: string
        }
        Update: {
          account_id?: string
          actor_ref?: string | null
          actor_type?: string
          actor_user_id?: string | null
          domain?: string
          event_type?: string
          id?: string
          idempotency_key?: string | null
          metadata?: Json | null
          occurred_at?: string
          reason?: string | null
          recorded_at?: string
          seq?: never
          ticket_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ticket_activity_log_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ticket_activity_log_ticket_id_fkey"
            columns: ["ticket_id"]
            isOneToOne: false
            referencedRelation: "tickets"
            referencedColumns: ["id"]
          },
        ]
      }
      ticket_classification_history: {
        Row: {
          account_id: string
          actor_ref: string | null
          actor_type: string
          actor_user_id: string | null
          applied: boolean
          confidence: number | null
          dimension: string
          from_value: string | null
          id: string
          idempotency_key: string | null
          metadata: Json | null
          model_version: string | null
          occurred_at: string
          recorded_at: string
          seq: number
          ticket_id: string
          to_value: string | null
        }
        Insert: {
          account_id: string
          actor_ref?: string | null
          actor_type: string
          actor_user_id?: string | null
          applied: boolean
          confidence?: number | null
          dimension: string
          from_value?: string | null
          id?: string
          idempotency_key?: string | null
          metadata?: Json | null
          model_version?: string | null
          occurred_at: string
          recorded_at?: string
          seq?: never
          ticket_id: string
          to_value?: string | null
        }
        Update: {
          account_id?: string
          actor_ref?: string | null
          actor_type?: string
          actor_user_id?: string | null
          applied?: boolean
          confidence?: number | null
          dimension?: string
          from_value?: string | null
          id?: string
          idempotency_key?: string | null
          metadata?: Json | null
          model_version?: string | null
          occurred_at?: string
          recorded_at?: string
          seq?: never
          ticket_id?: string
          to_value?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ticket_classification_history_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ticket_classification_history_ticket_id_fkey"
            columns: ["ticket_id"]
            isOneToOne: false
            referencedRelation: "tickets"
            referencedColumns: ["id"]
          },
        ]
      }
      ticket_decision_history: {
        Row: {
          account_id: string
          actor_user_id: string | null
          case_revision: number
          contract: string
          contract_version: string
          created_at: string
          id: string
          idempotency_key: string
          knowledge_version_id: string | null
          message_id: string | null
          result: Json
          status: string
          ticket_id: string
        }
        Insert: {
          account_id: string
          actor_user_id?: string | null
          case_revision: number
          contract: string
          contract_version: string
          created_at?: string
          id?: string
          idempotency_key: string
          knowledge_version_id?: string | null
          message_id?: string | null
          result: Json
          status: string
          ticket_id: string
        }
        Update: {
          account_id?: string
          actor_user_id?: string | null
          case_revision?: number
          contract?: string
          contract_version?: string
          created_at?: string
          id?: string
          idempotency_key?: string
          knowledge_version_id?: string | null
          message_id?: string | null
          result?: Json
          status?: string
          ticket_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ticket_decision_history_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ticket_decision_history_knowledge_version_id_fkey"
            columns: ["knowledge_version_id"]
            isOneToOne: false
            referencedRelation: "current_knowledge"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ticket_decision_history_knowledge_version_id_fkey"
            columns: ["knowledge_version_id"]
            isOneToOne: false
            referencedRelation: "knowledge_versions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ticket_decision_history_knowledge_version_id_fkey"
            columns: ["knowledge_version_id"]
            isOneToOne: false
            referencedRelation: "latest_knowledge"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ticket_decision_history_message_id_fkey"
            columns: ["message_id"]
            isOneToOne: false
            referencedRelation: "messages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ticket_decision_history_ticket_id_fkey"
            columns: ["ticket_id"]
            isOneToOne: false
            referencedRelation: "tickets"
            referencedColumns: ["id"]
          },
        ]
      }
      ticket_followers: {
        Row: {
          created_at: string
          ticket_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          ticket_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          ticket_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ticket_followers_ticket_id_fkey"
            columns: ["ticket_id"]
            isOneToOne: false
            referencedRelation: "tickets"
            referencedColumns: ["id"]
          },
        ]
      }
      ticket_groups: {
        Row: {
          account_id: string
          created_at: string
          id: string
          name: string
        }
        Insert: {
          account_id: string
          created_at?: string
          id?: string
          name: string
        }
        Update: {
          account_id?: string
          created_at?: string
          id?: string
          name?: string
        }
        Relationships: [
          {
            foreignKeyName: "ticket_groups_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      ticket_messages: {
        Row: {
          created_at: string
          is_origin: boolean
          message_id: string
          ticket_id: string
        }
        Insert: {
          created_at?: string
          is_origin?: boolean
          message_id: string
          ticket_id: string
        }
        Update: {
          created_at?: string
          is_origin?: boolean
          message_id?: string
          ticket_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ticket_messages_message_id_fkey"
            columns: ["message_id"]
            isOneToOne: false
            referencedRelation: "messages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ticket_messages_ticket_id_fkey"
            columns: ["ticket_id"]
            isOneToOne: false
            referencedRelation: "tickets"
            referencedColumns: ["id"]
          },
        ]
      }
      ticket_note_mentions: {
        Row: {
          account_id: string
          created_at: string
          id: string
          mentioned_user_id: string
          notified_at: string | null
          read_at: string | null
          ticket_id: string
          ticket_note_id: string
        }
        Insert: {
          account_id: string
          created_at?: string
          id?: string
          mentioned_user_id: string
          notified_at?: string | null
          read_at?: string | null
          ticket_id: string
          ticket_note_id: string
        }
        Update: {
          account_id?: string
          created_at?: string
          id?: string
          mentioned_user_id?: string
          notified_at?: string | null
          read_at?: string | null
          ticket_id?: string
          ticket_note_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ticket_note_mentions_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ticket_note_mentions_ticket_id_fkey"
            columns: ["ticket_id"]
            isOneToOne: false
            referencedRelation: "tickets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ticket_note_mentions_ticket_note_id_fkey"
            columns: ["ticket_note_id"]
            isOneToOne: false
            referencedRelation: "ticket_notes"
            referencedColumns: ["id"]
          },
        ]
      }
      ticket_notes: {
        Row: {
          account_id: string
          author_id: string | null
          body: string
          created_at: string
          id: string
          ticket_id: string
          updated_at: string
        }
        Insert: {
          account_id: string
          author_id?: string | null
          body: string
          created_at?: string
          id?: string
          ticket_id: string
          updated_at?: string
        }
        Update: {
          account_id?: string
          author_id?: string | null
          body?: string
          created_at?: string
          id?: string
          ticket_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ticket_notes_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ticket_notes_ticket_id_fkey"
            columns: ["ticket_id"]
            isOneToOne: false
            referencedRelation: "tickets"
            referencedColumns: ["id"]
          },
        ]
      }
      ticket_priority_sla_config: {
        Row: {
          account_id: string
          created_at: string
          escalation_seconds: number
          id: string
          max_response_seconds: number
          min_response_seconds: number
          priority: string
          risk_alert_seconds: number
          updated_at: string
        }
        Insert: {
          account_id: string
          created_at?: string
          escalation_seconds: number
          id?: string
          max_response_seconds: number
          min_response_seconds: number
          priority: string
          risk_alert_seconds: number
          updated_at?: string
        }
        Update: {
          account_id?: string
          created_at?: string
          escalation_seconds?: number
          id?: string
          max_response_seconds?: number
          min_response_seconds?: number
          priority?: string
          risk_alert_seconds?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ticket_priority_sla_config_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      ticket_priority_sla_events: {
        Row: {
          account_id: string
          event_type: string
          id: string
          occurred_at: string
          ticket_id: string
        }
        Insert: {
          account_id: string
          event_type: string
          id?: string
          occurred_at?: string
          ticket_id: string
        }
        Update: {
          account_id?: string
          event_type?: string
          id?: string
          occurred_at?: string
          ticket_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ticket_priority_sla_events_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ticket_priority_sla_events_ticket_id_fkey"
            columns: ["ticket_id"]
            isOneToOne: false
            referencedRelation: "tickets"
            referencedColumns: ["id"]
          },
        ]
      }
      ticket_proposals: {
        Row: {
          confidence_score: number
          conversation_id: string | null
          created_at: string
          emotion_confidence: number | null
          escalation_reasons: Json
          id: string
          message_ids: string[]
          model_version: string
          proposed_category: string | null
          proposed_emotion: string | null
          proposed_priority: string | null
          proposed_reply: string | null
          proposed_sentiment: string | null
          proposed_type: string | null
          raw_llm_output: Json
          referenced_kb_articles: string[]
          rejection_reason: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          ticket_id: string | null
        }
        Insert: {
          confidence_score: number
          conversation_id?: string | null
          created_at?: string
          emotion_confidence?: number | null
          escalation_reasons?: Json
          id?: string
          message_ids: string[]
          model_version: string
          proposed_category?: string | null
          proposed_emotion?: string | null
          proposed_priority?: string | null
          proposed_reply?: string | null
          proposed_sentiment?: string | null
          proposed_type?: string | null
          raw_llm_output: Json
          referenced_kb_articles?: string[]
          rejection_reason?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          ticket_id?: string | null
        }
        Update: {
          confidence_score?: number
          conversation_id?: string | null
          created_at?: string
          emotion_confidence?: number | null
          escalation_reasons?: Json
          id?: string
          message_ids?: string[]
          model_version?: string
          proposed_category?: string | null
          proposed_emotion?: string | null
          proposed_priority?: string | null
          proposed_reply?: string | null
          proposed_sentiment?: string | null
          proposed_type?: string | null
          raw_llm_output?: Json
          referenced_kb_articles?: string[]
          rejection_reason?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          ticket_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ticket_proposals_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ticket_proposals_ticket_id_fkey"
            columns: ["ticket_id"]
            isOneToOne: false
            referencedRelation: "tickets"
            referencedColumns: ["id"]
          },
        ]
      }
      ticket_state_history: {
        Row: {
          account_id: string
          actor_ref: string | null
          actor_type: string
          actor_user_id: string | null
          from_state: string | null
          id: string
          idempotency_key: string | null
          metadata: Json | null
          occurred_at: string
          reason: string | null
          recorded_at: string
          seq: number
          ticket_id: string
          to_state: string
          trigger: string
        }
        Insert: {
          account_id: string
          actor_ref?: string | null
          actor_type: string
          actor_user_id?: string | null
          from_state?: string | null
          id?: string
          idempotency_key?: string | null
          metadata?: Json | null
          occurred_at: string
          reason?: string | null
          recorded_at?: string
          seq?: never
          ticket_id: string
          to_state: string
          trigger: string
        }
        Update: {
          account_id?: string
          actor_ref?: string | null
          actor_type?: string
          actor_user_id?: string | null
          from_state?: string | null
          id?: string
          idempotency_key?: string | null
          metadata?: Json | null
          occurred_at?: string
          reason?: string | null
          recorded_at?: string
          seq?: never
          ticket_id?: string
          to_state?: string
          trigger?: string
        }
        Relationships: [
          {
            foreignKeyName: "ticket_state_history_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ticket_state_history_ticket_id_fkey"
            columns: ["ticket_id"]
            isOneToOne: false
            referencedRelation: "tickets"
            referencedColumns: ["id"]
          },
        ]
      }
      ticket_tags: {
        Row: {
          created_at: string
          tag: string
          ticket_id: string
        }
        Insert: {
          created_at?: string
          tag: string
          ticket_id: string
        }
        Update: {
          created_at?: string
          tag?: string
          ticket_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ticket_tags_ticket_id_fkey"
            columns: ["ticket_id"]
            isOneToOne: false
            referencedRelation: "tickets"
            referencedColumns: ["id"]
          },
        ]
      }
      ticket_transition_rules: {
        Row: {
          from_state: string
          to_state: string
        }
        Insert: {
          from_state: string
          to_state: string
        }
        Update: {
          from_state?: string
          to_state?: string
        }
        Relationships: []
      }
      ticket_type_auto_approval: {
        Row: {
          account_id: string
          auto_approval_enabled: boolean
          created_at: string
          current_precision: number | null
          current_sample_count: number
          id: string
          last_evaluated_at: string | null
          min_precision: number
          min_sample_size: number
          ticket_type: string
          updated_at: string
        }
        Insert: {
          account_id: string
          auto_approval_enabled?: boolean
          created_at?: string
          current_precision?: number | null
          current_sample_count?: number
          id?: string
          last_evaluated_at?: string | null
          min_precision?: number
          min_sample_size?: number
          ticket_type: string
          updated_at?: string
        }
        Update: {
          account_id?: string
          auto_approval_enabled?: boolean
          created_at?: string
          current_precision?: number | null
          current_sample_count?: number
          id?: string
          last_evaluated_at?: string | null
          min_precision?: number
          min_sample_size?: number
          ticket_type?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ticket_type_auto_approval_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      tickets: {
        Row: {
          abstain: boolean
          account_id: string
          ai_reasoning: string | null
          archived_at: string | null
          assigned_to: string | null
          auto_replied_at: string | null
          auto_replied_out_of_hours: boolean
          body_html: string | null
          body_plain: string | null
          case_revision: number
          category: string | null
          cc_emails: string[] | null
          channel: string
          classification_confidence: number | null
          classification_tier: number | null
          classified_at: string | null
          client_id: string | null
          conversation_id: string | null
          created_at: string | null
          derivation_version: string | null
          embedding: string | null
          embedding_updated_at: string | null
          emotion: string | null
          emotion_confidence: number | null
          first_response_at: string | null
          first_viewed_at: string | null
          from_email: string | null
          from_name: string | null
          gmail_message_id: string | null
          gmail_thread_id: string | null
          group_id: string | null
          human_modified_at: string | null
          id: string
          knowledge_context: Json
          last_response_at: string | null
          merged_into_ticket_id: string | null
          model_verdict: Json | null
          originating_user_id: string | null
          parent_ticket_id: string | null
          priority: string | null
          priority_score: number | null
          prompt_version: string | null
          received_at: string | null
          resolution_summary: string | null
          resolved_at: string | null
          score_computed_at: string | null
          sentiment: string | null
          short_id: string | null
          sla_breached: boolean
          sla_due_at: string | null
          snippet: string | null
          status: string | null
          subject: string
          ticket_number: number
          ticket_type: string | null
          to_email: string | null
          updated_at: string | null
        }
        Insert: {
          abstain?: boolean
          account_id: string
          ai_reasoning?: string | null
          archived_at?: string | null
          assigned_to?: string | null
          auto_replied_at?: string | null
          auto_replied_out_of_hours?: boolean
          body_html?: string | null
          body_plain?: string | null
          case_revision?: number
          category?: string | null
          cc_emails?: string[] | null
          channel?: string
          classification_confidence?: number | null
          classification_tier?: number | null
          classified_at?: string | null
          client_id?: string | null
          conversation_id?: string | null
          created_at?: string | null
          derivation_version?: string | null
          embedding?: string | null
          embedding_updated_at?: string | null
          emotion?: string | null
          emotion_confidence?: number | null
          first_response_at?: string | null
          first_viewed_at?: string | null
          from_email?: string | null
          from_name?: string | null
          gmail_message_id?: string | null
          gmail_thread_id?: string | null
          group_id?: string | null
          human_modified_at?: string | null
          id?: string
          knowledge_context?: Json
          last_response_at?: string | null
          merged_into_ticket_id?: string | null
          model_verdict?: Json | null
          originating_user_id?: string | null
          parent_ticket_id?: string | null
          priority?: string | null
          priority_score?: number | null
          prompt_version?: string | null
          received_at?: string | null
          resolution_summary?: string | null
          resolved_at?: string | null
          score_computed_at?: string | null
          sentiment?: string | null
          short_id?: string | null
          sla_breached?: boolean
          sla_due_at?: string | null
          snippet?: string | null
          status?: string | null
          subject: string
          ticket_number?: never
          ticket_type?: string | null
          to_email?: string | null
          updated_at?: string | null
        }
        Update: {
          abstain?: boolean
          account_id?: string
          ai_reasoning?: string | null
          archived_at?: string | null
          assigned_to?: string | null
          auto_replied_at?: string | null
          auto_replied_out_of_hours?: boolean
          body_html?: string | null
          body_plain?: string | null
          case_revision?: number
          category?: string | null
          cc_emails?: string[] | null
          channel?: string
          classification_confidence?: number | null
          classification_tier?: number | null
          classified_at?: string | null
          client_id?: string | null
          conversation_id?: string | null
          created_at?: string | null
          derivation_version?: string | null
          embedding?: string | null
          embedding_updated_at?: string | null
          emotion?: string | null
          emotion_confidence?: number | null
          first_response_at?: string | null
          first_viewed_at?: string | null
          from_email?: string | null
          from_name?: string | null
          gmail_message_id?: string | null
          gmail_thread_id?: string | null
          group_id?: string | null
          human_modified_at?: string | null
          id?: string
          knowledge_context?: Json
          last_response_at?: string | null
          merged_into_ticket_id?: string | null
          model_verdict?: Json | null
          originating_user_id?: string | null
          parent_ticket_id?: string | null
          priority?: string | null
          priority_score?: number | null
          prompt_version?: string | null
          received_at?: string | null
          resolution_summary?: string | null
          resolved_at?: string | null
          score_computed_at?: string | null
          sentiment?: string | null
          short_id?: string | null
          sla_breached?: boolean
          sla_due_at?: string | null
          snippet?: string | null
          status?: string | null
          subject?: string
          ticket_number?: never
          ticket_type?: string | null
          to_email?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "tickets_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tickets_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tickets_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tickets_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "ticket_groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tickets_merged_into_ticket_id_fkey"
            columns: ["merged_into_ticket_id"]
            isOneToOne: false
            referencedRelation: "tickets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tickets_parent_ticket_id_fkey"
            columns: ["parent_ticket_id"]
            isOneToOne: false
            referencedRelation: "tickets"
            referencedColumns: ["id"]
          },
        ]
      }
      worker_runs: {
        Row: {
          account_id: string | null
          created_at: string
          duration_ms: number | null
          error: Json | null
          finished_at: string | null
          id: string
          result: Json | null
          started_at: string
          status: string
          trigger_event: string | null
          trigger_payload: Json | null
          worker: string
        }
        Insert: {
          account_id?: string | null
          created_at?: string
          duration_ms?: number | null
          error?: Json | null
          finished_at?: string | null
          id?: string
          result?: Json | null
          started_at?: string
          status: string
          trigger_event?: string | null
          trigger_payload?: Json | null
          worker: string
        }
        Update: {
          account_id?: string | null
          created_at?: string
          duration_ms?: number | null
          error?: Json | null
          finished_at?: string | null
          id?: string
          result?: Json | null
          started_at?: string
          status?: string
          trigger_event?: string | null
          trigger_payload?: Json | null
          worker?: string
        }
        Relationships: [
          {
            foreignKeyName: "worker_runs_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      current_knowledge: {
        Row: {
          account_id: string | null
          actor_user_id: string | null
          created_at: string | null
          id: string | null
          revision: number | null
          snapshot: Json | null
          source_id: string | null
          source_kind: string | null
          status: string | null
        }
        Relationships: [
          {
            foreignKeyName: "knowledge_versions_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      knowledge_enrichment_coverage: {
        Row: {
          account_id: string | null
          candidate_tickets: number | null
          evaluated_current_tickets: number | null
          evaluated_initial_tickets: number | null
          initial_tickets: number | null
          pending_without_embedding: number | null
          resolved_with_contributions: number | null
          selections_limit_reached: number | null
          total_tickets: number | null
          using_current_knowledge: number | null
        }
        Relationships: [
          {
            foreignKeyName: "tickets_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      latest_knowledge: {
        Row: {
          account_id: string | null
          actor_user_id: string | null
          created_at: string | null
          id: string | null
          revision: number | null
          snapshot: Json | null
          source_id: string | null
          source_kind: string | null
          status: string | null
        }
        Relationships: [
          {
            foreignKeyName: "knowledge_versions_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      ticket_lifecycle_timeline: {
        Row: {
          account_id: string | null
          actor_ref: string | null
          actor_type: string | null
          detail: string | null
          id: string | null
          kind: string | null
          occurred_at: string | null
          ticket_id: string | null
        }
        Relationships: []
      }
      ticket_state_durations: {
        Row: {
          account_id: string | null
          duration: string | null
          entered_at: string | null
          exited_at: string | null
          seq: number | null
          state: string | null
          ticket_id: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ticket_state_history_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ticket_state_history_ticket_id_fkey"
            columns: ["ticket_id"]
            isOneToOne: false
            referencedRelation: "tickets"
            referencedColumns: ["id"]
          },
        ]
      }
      ticket_transition_override_rates: {
        Row: {
          account_id: string | null
          following_ai_or_system: number | null
          from_state: string | null
          overridden_by_human: number | null
          override_rate: number | null
          to_state: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ticket_state_history_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      workflow_metrics: {
        Row: {
          accepted: number | null
          account_id: string | null
          applied: number | null
          contract: string | null
          evaluations: number | null
          no_contribution_latency_ms: number | null
          no_contribution_tokens: number | null
          pending_knowledge: number | null
          proposed: number | null
          rejected: number | null
          superseded_evaluations: number | null
          tickets_evaluated: number | null
          without_contribution: number | null
        }
        Relationships: [
          {
            foreignKeyName: "ticket_decision_history_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      _assert_draft_access: {
        Args: { p_draft_id: string }
        Returns: {
          account_id: string
          draft_origin: Database["public"]["Enums"]["draft_contact_origin"]
          draft_status: Database["public"]["Enums"]["draft_contact_status"]
        }[]
      }
      account_effective_seat_limit: {
        Args: { p_account_id: string }
        Returns: number
      }
      apply_ticket_transition: {
        Args: {
          p_actor_ref: string
          p_actor_type: string
          p_actor_user_id: string
          p_idempotency_key: string
          p_metadata: Json
          p_reason: string
          p_ticket_id: string
          p_to_state: string
          p_trigger: string
        }
        Returns: {
          from_state: string
          history_id: string
          outcome: string
          to_state: string
        }[]
      }
      bulk_confirm_drafts_by_organization: {
        Args: { p_organization: string }
        Returns: number
      }
      claim_decision_work: {
        Args: { p_limit?: number; p_max_attempts?: number }
        Returns: {
          account_id: string
          attempts: number
          available_at: string
          contract: string
          created_at: string
          dedupe_key: string
          first_failed_at: string | null
          id: string
          knowledge_version_id: string | null
          last_error: string | null
          message_id: string | null
          requeued_at: string | null
          requeued_by: string | null
          status: string
          ticket_id: string | null
        }[]
        SetofOptions: {
          from: "*"
          to: "decision_work_items"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      confirm_draft_contact: {
        Args: { p_draft_id: string }
        Returns: {
          account_id: string
          confidence: number
          confirmed_at: string | null
          confirmed_by: string | null
          created_at: string
          display_name: string | null
          email: string | null
          evidence_count: number
          external_ref: string | null
          external_source: string | null
          first_seen_at: string
          id: string
          last_seen_at: string
          merged_into_id: string | null
          metadata: Json
          organization: string | null
          origin: Database["public"]["Enums"]["draft_contact_origin"]
          phone: string | null
          source_tickets: string[]
          status: Database["public"]["Enums"]["draft_contact_status"]
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "draft_contact"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      current_account_id: { Args: never; Returns: string }
      decision_breaker_delay: { Args: { p_level: number }; Returns: string }
      decision_retry_offset: { Args: { p_retry: number }; Returns: string }
      edit_draft_contact: {
        Args: { p_draft_id: string; p_patch: Json }
        Returns: {
          account_id: string
          confidence: number
          confirmed_at: string | null
          confirmed_by: string | null
          created_at: string
          display_name: string | null
          email: string | null
          evidence_count: number
          external_ref: string | null
          external_source: string | null
          first_seen_at: string
          id: string
          last_seen_at: string
          merged_into_id: string | null
          metadata: Json
          organization: string | null
          origin: Database["public"]["Enums"]["draft_contact_origin"]
          phone: string | null
          source_tickets: string[]
          status: Database["public"]["Enums"]["draft_contact_status"]
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "draft_contact"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      embedding_dimensions: {
        Args: never
        Returns: {
          dimensions: number
          table_name: string
        }[]
      }
      enqueue_knowledge_candidates: {
        Args: { p_limit?: number; p_threshold?: number; p_version_id: string }
        Returns: number
      }
      enqueue_pending_knowledge: {
        Args: { p_account_id: string; p_limit?: number; p_threshold?: number }
        Returns: number
      }
      find_relevant_kb: {
        Args: {
          p_account_id: string
          p_limit?: number
          p_query_embedding: string
        }
        Returns: {
          article_id: string
          similarity: number
          title: string
        }[]
      }
      find_similar_tickets: {
        Args: {
          p_account_id: string
          p_exclude_same_group?: boolean
          p_limit?: number
          p_status_filter?: string
          p_threshold?: number
          p_ticket_id: string
        }
        Returns: {
          group_id: string
          resolution_summary: string
          resolved_at: string
          similarity: number
          subject: string
          ticket_id: string
          ticket_number: number
        }[]
      }
      find_workflow_knowledge: {
        Args: {
          p_account_id: string
          p_limit?: number
          p_query_embedding: string
          p_threshold?: number
          p_ticket_id?: string
        }
        Returns: {
          account_id: string
          actor_user_id: string | null
          created_at: string
          id: string
          revision: number
          snapshot: Json
          source_id: string
          source_kind: string
          status: string
        }[]
        SetofOptions: {
          from: "*"
          to: "knowledge_versions"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      get_classification_accuracy: {
        Args: { p_account_id: string; p_window?: string }
        Returns: Json
      }
      get_invitation_by_token: {
        Args: { p_token: string }
        Returns: {
          account_id: string
          account_name: string
          email: string
          expires_at: string
          id: string
          role: string
        }[]
      }
      get_sidebar_counts: {
        Args: { p_account_id: string }
        Returns: {
          count: number
          status: string
        }[]
      }
      get_ticket_note_counts: {
        Args: { p_account_id: string; p_user_id: string }
        Returns: {
          note_count: number
          ticket_id: string
          unread_mentions: number
        }[]
      }
      has_account_access: { Args: { p_account_id: string }; Returns: boolean }
      is_account_admin: { Args: { p_account_id: string }; Returns: boolean }
      is_active_admin: { Args: never; Returns: boolean }
      is_superadmin: { Args: never; Returns: boolean }
      mark_ticket_viewed: {
        Args: { p_account_id: string; p_ticket_id: string; p_user_id: string }
        Returns: undefined
      }
      provision_account_for_user: {
        Args: {
          p_account_name?: string
          p_plan_code?: string
          p_seat_limit?: number
          p_user_id: string
        }
        Returns: string
      }
      record_decision_outcome: {
        Args: { p_ok: boolean; p_outage_failure: boolean }
        Returns: string
      }
      record_ticket_enrichment: {
        Args: {
          p_account_id: string
          p_key: string
          p_result: Json
          p_revision: number
          p_ticket_id: string
          p_useful: boolean
          p_version_id: string
        }
        Returns: string
      }
      reject_draft_contact: {
        Args: { p_draft_id: string }
        Returns: {
          account_id: string
          confidence: number
          confirmed_at: string | null
          confirmed_by: string | null
          created_at: string
          display_name: string | null
          email: string | null
          evidence_count: number
          external_ref: string | null
          external_source: string | null
          first_seen_at: string
          id: string
          last_seen_at: string
          merged_into_id: string | null
          metadata: Json
          organization: string | null
          origin: Database["public"]["Enums"]["draft_contact_origin"]
          phone: string | null
          source_tickets: string[]
          status: Database["public"]["Enums"]["draft_contact_status"]
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "draft_contact"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      release_decision_work: {
        Args: {
          p_consume_attempt?: boolean
          p_error: string
          p_id: string
          p_max_attempts?: number
          p_retriable: boolean
        }
        Returns: string
      }
      requeue_failed_decision_work: {
        Args: {
          p_account_id: string
          p_contract?: string
          p_ids?: string[]
          p_limit?: number
          p_user_id: string
        }
        Returns: number
      }
      retrieve_semantic_sources: {
        Args: {
          p_account_id: string
          p_dimensions: number
          p_exclude_same_group?: boolean
          p_kind: string
          p_knowledge_kind?: string
          p_limit?: number
          p_model: string
          p_provider: string
          p_purpose: string
          p_query: string
          p_status_filter?: string
          p_threshold?: number
          p_ticket_id?: string
        }
        Returns: Json
      }
      return_decision_work: { Args: { p_id: string }; Returns: undefined }
      review_ticket_enrichment: {
        Args: {
          p_accept: boolean
          p_account_id: string
          p_decision_id: string
          p_ticket_id: string
          p_user_id: string
        }
        Returns: undefined
      }
      review_workflow_knowledge: {
        Args: {
          p_account_id: string
          p_content?: string
          p_decision: string
          p_id: string
          p_kind: string
          p_title?: string
          p_user_id: string
          p_version_id: string
        }
        Returns: undefined
      }
      save_email_knowledge: {
        Args: {
          p_account_id: string
          p_articles: Json
          p_learnings: Json
          p_message_id: string
          p_ticket_id: string
        }
        Returns: string[]
      }
      save_reply_decision: {
        Args: {
          p_account_id: string
          p_key: string
          p_proposal: Json
          p_result: Json
          p_revision: number
          p_ticket_id: string
          p_user_id: string
        }
        Returns: string
      }
      semantic_index_vector: {
        Args: {
          p_account_id: string
          p_id: string
          p_kind: string
          p_query_id?: string
          p_query_kind?: string
        }
        Returns: string
      }
      semantic_revision: { Args: { p_source: Json }; Returns: string }
      semantic_source: {
        Args: { p_account_id: string; p_id: string; p_kind: string }
        Returns: Json
      }
      semantic_source_similarity: {
        Args: {
          p_account_id: string
          p_id: string
          p_kind: string
          p_query_id: string
          p_query_kind: string
        }
        Returns: number
      }
      semantic_sources: {
        Args: { p_account_id: string; p_ids: string[]; p_kind: string }
        Returns: {
          source: Json
        }[]
      }
      store_semantic_index: {
        Args: {
          p_account_id: string
          p_dimensions: number
          p_embedding: string
          p_id: string
          p_kind: string
          p_model: string
          p_preparation: string
          p_provider: string
          p_revision: string
        }
        Returns: string
      }
      unreject_draft_contact: {
        Args: { p_draft_id: string }
        Returns: {
          account_id: string
          confidence: number
          confirmed_at: string | null
          confirmed_by: string | null
          created_at: string
          display_name: string | null
          email: string | null
          evidence_count: number
          external_ref: string | null
          external_source: string | null
          first_seen_at: string
          id: string
          last_seen_at: string
          merged_into_id: string | null
          metadata: Json
          organization: string | null
          origin: Database["public"]["Enums"]["draft_contact_origin"]
          phone: string | null
          source_tickets: string[]
          status: Database["public"]["Enums"]["draft_contact_status"]
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "draft_contact"
          isOneToOne: true
          isSetofReturn: false
        }
      }
    }
    Enums: {
      draft_contact_origin: "kairo_created" | "external_synced"
      draft_contact_status:
        | "proposed"
        | "confirmed"
        | "rejected"
        | "merged_into"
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
      draft_contact_origin: ["kairo_created", "external_synced"],
      draft_contact_status: [
        "proposed",
        "confirmed",
        "rejected",
        "merged_into",
      ],
    },
  },
} as const
