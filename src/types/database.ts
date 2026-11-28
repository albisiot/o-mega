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
      ability_definitions: {
        Row: {
          code: string
          family: string
          icon: string | null
          name: string
          sort_order: number
        }
        Insert: {
          code: string
          family: string
          icon?: string | null
          name: string
          sort_order: number
        }
        Update: {
          code?: string
          family?: string
          icon?: string | null
          name?: string
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "ability_definitions_family_fkey"
            columns: ["family"]
            isOneToOne: false
            referencedRelation: "ability_families"
            referencedColumns: ["code"]
          },
        ]
      }
      ability_families: {
        Row: {
          code: string
          color: string
          name: string
          sort_order: number
        }
        Insert: {
          code: string
          color: string
          name: string
          sort_order: number
        }
        Update: {
          code?: string
          color?: string
          name?: string
          sort_order?: number
        }
        Relationships: []
      }
      achievements: {
        Row: {
          available_until: string | null
          card_definition_ids: string[]
          card_variant_ids: string[]
          coins: number
          counts_from: string | null
          created_at: string
          description: string
          hint: string | null
          id: string
          is_active: boolean
          metric: string
          name: string
          packs: number
          params: Json
          position: number
          random_variants: Json | null
          shards: number
          target: number
          tier: string
          title: string | null
          updated_at: string
        }
        Insert: {
          available_until?: string | null
          card_definition_ids?: string[]
          card_variant_ids?: string[]
          coins?: number
          counts_from?: string | null
          created_at?: string
          description: string
          hint?: string | null
          id?: string
          is_active?: boolean
          metric: string
          name: string
          packs?: number
          params?: Json
          position: number
          random_variants?: Json | null
          shards?: number
          target: number
          tier: string
          title?: string | null
          updated_at?: string
        }
        Update: {
          available_until?: string | null
          card_definition_ids?: string[]
          card_variant_ids?: string[]
          coins?: number
          counts_from?: string | null
          created_at?: string
          description?: string
          hint?: string | null
          id?: string
          is_active?: boolean
          metric?: string
          name?: string
          packs?: number
          params?: Json
          position?: number
          random_variants?: Json | null
          shards?: number
          target?: number
          tier?: string
          title?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      admin_users: {
        Row: {
          created_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "admin_users_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      bonus_code_failed_attempts: {
        Row: {
          attempted_at: string
          id: number
          user_id: string
        }
        Insert: {
          attempted_at?: string
          id?: never
          user_id: string
        }
        Update: {
          attempted_at?: string
          id?: never
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "bonus_code_failed_attempts_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      bonus_code_redemptions: {
        Row: {
          code_id: string
          id: string
          opening_ids: string[]
          redeemed_at: string
          user_id: string
        }
        Insert: {
          code_id: string
          id?: string
          opening_ids?: string[]
          redeemed_at?: string
          user_id: string
        }
        Update: {
          code_id?: string
          id?: string
          opening_ids?: string[]
          redeemed_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "bonus_code_redemptions_code_id_fkey"
            columns: ["code_id"]
            isOneToOne: false
            referencedRelation: "bonus_codes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bonus_code_redemptions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      bonus_codes: {
        Row: {
          card_definition_ids: string[]
          card_variant_ids: string[]
          code: string
          coins: number
          created_at: string
          expires_at: string | null
          id: string
          is_active: boolean
          max_uses: number | null
          note: string | null
          packs: number
          random_variants: Json | null
          shards: number
        }
        Insert: {
          card_definition_ids?: string[]
          card_variant_ids?: string[]
          code: string
          coins?: number
          created_at?: string
          expires_at?: string | null
          id?: string
          is_active?: boolean
          max_uses?: number | null
          note?: string | null
          packs?: number
          random_variants?: Json | null
          shards?: number
        }
        Update: {
          card_definition_ids?: string[]
          card_variant_ids?: string[]
          code?: string
          coins?: number
          created_at?: string
          expires_at?: string | null
          id?: string
          is_active?: boolean
          max_uses?: number | null
          note?: string | null
          packs?: number
          random_variants?: Json | null
          shards?: number
        }
        Relationships: []
      }
      boss_definitions: {
        Row: {
          code: string
          created_at: string
          flavor: string
          id: string
          is_active: boolean
          name: string
          raid_active: boolean
          raid_district: string | null
          raid_magnitude: number | null
          raid_moves: string[]
          raid_star_rarities: string[]
          raid_vita_percent: number
          scene: string
        }
        Insert: {
          code: string
          created_at?: string
          flavor: string
          id?: string
          is_active?: boolean
          name: string
          raid_active?: boolean
          raid_district?: string | null
          raid_magnitude?: number | null
          raid_moves?: string[]
          raid_star_rarities?: string[]
          raid_vita_percent?: number
          scene: string
        }
        Update: {
          code?: string
          created_at?: string
          flavor?: string
          id?: string
          is_active?: boolean
          name?: string
          raid_active?: boolean
          raid_district?: string | null
          raid_magnitude?: number | null
          raid_moves?: string[]
          raid_star_rarities?: string[]
          raid_vita_percent?: number
          scene?: string
        }
        Relationships: []
      }
      boss_fronts: {
        Row: {
          boss_id: string
          slot: number
          threat_id: string
        }
        Insert: {
          boss_id: string
          slot: number
          threat_id: string
        }
        Update: {
          boss_id?: string
          slot?: number
          threat_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "boss_fronts_boss_id_fkey"
            columns: ["boss_id"]
            isOneToOne: false
            referencedRelation: "boss_definitions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "boss_fronts_threat_id_fkey"
            columns: ["threat_id"]
            isOneToOne: false
            referencedRelation: "threat_definitions"
            referencedColumns: ["id"]
          },
        ]
      }
      card_definition_traits: {
        Row: {
          definition_id: string
          trait_code: string
        }
        Insert: {
          definition_id: string
          trait_code: string
        }
        Update: {
          definition_id?: string
          trait_code?: string
        }
        Relationships: [
          {
            foreignKeyName: "card_definition_traits_definition_id_fkey"
            columns: ["definition_id"]
            isOneToOne: false
            referencedRelation: "card_catalog"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "card_definition_traits_definition_id_fkey"
            columns: ["definition_id"]
            isOneToOne: false
            referencedRelation: "card_definitions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "card_definition_traits_trait_code_fkey"
            columns: ["trait_code"]
            isOneToOne: false
            referencedRelation: "traits"
            referencedColumns: ["code"]
          },
        ]
      }
      card_definitions: {
        Row: {
          art_url: string | null
          code: string
          created_at: string
          faction: string
          flavor: string
          id: string
          in_packs: boolean
          is_active: boolean
          name: string
          power_code: string | null
          power_params: Json
          powers_text: string | null
          rarity_code: string
          real_name: string | null
          set_code: string | null
          stats: Json
          unlock_level: number | null
        }
        Insert: {
          art_url?: string | null
          code: string
          created_at?: string
          faction: string
          flavor?: string
          id?: string
          in_packs?: boolean
          is_active?: boolean
          name: string
          power_code?: string | null
          power_params?: Json
          powers_text?: string | null
          rarity_code: string
          real_name?: string | null
          set_code?: string | null
          stats: Json
          unlock_level?: number | null
        }
        Update: {
          art_url?: string | null
          code?: string
          created_at?: string
          faction?: string
          flavor?: string
          id?: string
          in_packs?: boolean
          is_active?: boolean
          name?: string
          power_code?: string | null
          power_params?: Json
          powers_text?: string | null
          rarity_code?: string
          real_name?: string | null
          set_code?: string | null
          stats?: Json
          unlock_level?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "card_definitions_power_code_fkey"
            columns: ["power_code"]
            isOneToOne: false
            referencedRelation: "power_definitions"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "card_definitions_rarity_code_fkey"
            columns: ["rarity_code"]
            isOneToOne: false
            referencedRelation: "card_catalog"
            referencedColumns: ["rarity_code"]
          },
          {
            foreignKeyName: "card_definitions_rarity_code_fkey"
            columns: ["rarity_code"]
            isOneToOne: false
            referencedRelation: "rarity_definitions"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "card_definitions_set_code_fkey"
            columns: ["set_code"]
            isOneToOne: false
            referencedRelation: "card_sets"
            referencedColumns: ["code"]
          },
        ]
      }
      card_instances: {
        Row: {
          acquired_at: string
          acquired_via: string
          converted_at: string | null
          definition_id: string
          id: string
          is_starter: boolean
          locked_until: string | null
          out_of_play_at: string | null
          owner_id: string | null
          variant_id: string | null
        }
        Insert: {
          acquired_at?: string
          acquired_via: string
          converted_at?: string | null
          definition_id: string
          id?: string
          is_starter?: boolean
          locked_until?: string | null
          out_of_play_at?: string | null
          owner_id?: string | null
          variant_id?: string | null
        }
        Update: {
          acquired_at?: string
          acquired_via?: string
          converted_at?: string | null
          definition_id?: string
          id?: string
          is_starter?: boolean
          locked_until?: string | null
          out_of_play_at?: string | null
          owner_id?: string | null
          variant_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "card_instances_definition_id_fkey"
            columns: ["definition_id"]
            isOneToOne: false
            referencedRelation: "card_catalog"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "card_instances_definition_id_fkey"
            columns: ["definition_id"]
            isOneToOne: false
            referencedRelation: "card_definitions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "card_instances_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "card_instances_variant_fkey"
            columns: ["variant_id", "definition_id"]
            isOneToOne: false
            referencedRelation: "card_variants"
            referencedColumns: ["id", "definition_id"]
          },
        ]
      }
      card_sets: {
        Row: {
          code: string
          created_at: string
          name: string
          position: number
          updated_at: string
        }
        Insert: {
          code: string
          created_at?: string
          name: string
          position: number
          updated_at?: string
        }
        Update: {
          code?: string
          created_at?: string
          name?: string
          position?: number
          updated_at?: string
        }
        Relationships: []
      }
      card_transfers: {
        Row: {
          created_at: string
          from_user: string | null
          id: number
          instance_id: string
          match_id: string | null
          reason: string
          to_user: string | null
        }
        Insert: {
          created_at?: string
          from_user?: string | null
          id?: never
          instance_id: string
          match_id?: string | null
          reason: string
          to_user?: string | null
        }
        Update: {
          created_at?: string
          from_user?: string | null
          id?: never
          instance_id?: string
          match_id?: string | null
          reason?: string
          to_user?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "card_transfers_from_user_fkey"
            columns: ["from_user"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "card_transfers_instance_id_fkey"
            columns: ["instance_id"]
            isOneToOne: false
            referencedRelation: "card_instances"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "card_transfers_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "matches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "card_transfers_to_user_fkey"
            columns: ["to_user"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      card_variants: {
        Row: {
          art_url: string
          created_at: string
          definition_id: string
          id: string
          is_active: boolean
          style: string
          style_name: string
        }
        Insert: {
          art_url: string
          created_at?: string
          definition_id: string
          id?: string
          is_active?: boolean
          style: string
          style_name: string
        }
        Update: {
          art_url?: string
          created_at?: string
          definition_id?: string
          id?: string
          is_active?: boolean
          style?: string
          style_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "card_variants_definition_id_fkey"
            columns: ["definition_id"]
            isOneToOne: false
            referencedRelation: "card_catalog"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "card_variants_definition_id_fkey"
            columns: ["definition_id"]
            isOneToOne: false
            referencedRelation: "card_definitions"
            referencedColumns: ["id"]
          },
        ]
      }
      challenge_emergencies: {
        Row: {
          challenge_id: string
          created_at: string
          threat_ids: string[]
          threat_levels: number[]
          threat_modifiers: Json
        }
        Insert: {
          challenge_id: string
          created_at?: string
          threat_ids: string[]
          threat_levels: number[]
          threat_modifiers?: Json
        }
        Update: {
          challenge_id?: string
          created_at?: string
          threat_ids?: string[]
          threat_levels?: number[]
          threat_modifiers?: Json
        }
        Relationships: [
          {
            foreignKeyName: "challenge_emergencies_challenge_id_fkey"
            columns: ["challenge_id"]
            isOneToOne: true
            referencedRelation: "challenges"
            referencedColumns: ["id"]
          },
        ]
      }
      challenge_emergency_plays: {
        Row: {
          base_score: number
          bonus: number
          card_instance_id: string
          created_at: string
          definition_id: string
          parts: Json | null
          passed: boolean
          required_score: number
          round: number
          run_id: string
          score: number
          threat_id: string
        }
        Insert: {
          base_score: number
          bonus: number
          card_instance_id: string
          created_at?: string
          definition_id: string
          parts?: Json | null
          passed: boolean
          required_score: number
          round: number
          run_id: string
          score: number
          threat_id: string
        }
        Update: {
          base_score?: number
          bonus?: number
          card_instance_id?: string
          created_at?: string
          definition_id?: string
          parts?: Json | null
          passed?: boolean
          required_score?: number
          round?: number
          run_id?: string
          score?: number
          threat_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "challenge_emergency_plays_card_instance_id_fkey"
            columns: ["card_instance_id"]
            isOneToOne: false
            referencedRelation: "card_instances"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "challenge_emergency_plays_definition_id_fkey"
            columns: ["definition_id"]
            isOneToOne: false
            referencedRelation: "card_catalog"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "challenge_emergency_plays_definition_id_fkey"
            columns: ["definition_id"]
            isOneToOne: false
            referencedRelation: "card_definitions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "challenge_emergency_plays_run_id_fkey"
            columns: ["run_id"]
            isOneToOne: false
            referencedRelation: "challenge_emergency_runs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "challenge_emergency_plays_threat_id_fkey"
            columns: ["threat_id"]
            isOneToOne: false
            referencedRelation: "threat_definitions"
            referencedColumns: ["id"]
          },
        ]
      }
      challenge_emergency_runs: {
        Row: {
          card_instance_ids: string[]
          challenge_id: string
          created_at: string
          current_round: number
          definition_ids: string[]
          failed: number
          finished_at: string | null
          id: string
          passed: number
          status: string
          total_score: number
          user_id: string
        }
        Insert: {
          card_instance_ids: string[]
          challenge_id: string
          created_at?: string
          current_round?: number
          definition_ids: string[]
          failed?: number
          finished_at?: string | null
          id?: string
          passed?: number
          status?: string
          total_score?: number
          user_id: string
        }
        Update: {
          card_instance_ids?: string[]
          challenge_id?: string
          created_at?: string
          current_round?: number
          definition_ids?: string[]
          failed?: number
          finished_at?: string | null
          id?: string
          passed?: number
          status?: string
          total_score?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "challenge_emergency_runs_challenge_id_fkey"
            columns: ["challenge_id"]
            isOneToOne: false
            referencedRelation: "challenges"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "challenge_emergency_runs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      challenge_match_terms: {
        Row: {
          challenge_id: string
          color: string
          event_id: string | null
          event_points: Json | null
          match_id: string
          match_rules: Json
          rules: Json
          supplied: boolean
          title: string
          version: number
        }
        Insert: {
          challenge_id: string
          color: string
          event_id?: string | null
          event_points?: Json | null
          match_id: string
          match_rules?: Json
          rules: Json
          supplied?: boolean
          title: string
          version: number
        }
        Update: {
          challenge_id?: string
          color?: string
          event_id?: string | null
          event_points?: Json | null
          match_id?: string
          match_rules?: Json
          rules?: Json
          supplied?: boolean
          title?: string
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "challenge_match_terms_challenge_id_fkey"
            columns: ["challenge_id"]
            isOneToOne: false
            referencedRelation: "challenges"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "challenge_match_terms_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "challenge_match_terms_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: true
            referencedRelation: "matches"
            referencedColumns: ["id"]
          },
        ]
      }
      challenge_notices: {
        Row: {
          challenge_id: string
          created_at: string
          user_id: string
        }
        Insert: {
          challenge_id: string
          created_at?: string
          user_id: string
        }
        Update: {
          challenge_id?: string
          created_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "challenge_notices_challenge_id_fkey"
            columns: ["challenge_id"]
            isOneToOne: false
            referencedRelation: "challenges"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "challenge_notices_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      challenge_queue: {
        Row: {
          card_instance_ids: string[]
          challenge_id: string
          enqueued_at: string
          format: string
          refreshed_at: string
          user_id: string
        }
        Insert: {
          card_instance_ids: string[]
          challenge_id: string
          enqueued_at?: string
          format: string
          refreshed_at?: string
          user_id: string
        }
        Update: {
          card_instance_ids?: string[]
          challenge_id?: string
          enqueued_at?: string
          format?: string
          refreshed_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "challenge_queue_challenge_id_fkey"
            columns: ["challenge_id"]
            isOneToOne: false
            referencedRelation: "challenges"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "challenge_queue_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      challenge_rewards: {
        Row: {
          challenge_id: string
          coins: number
          created_at: string
          id: string
          opening_ids: string[]
          packs: number
          seen_at: string | null
          shards: number
          tier: number
          user_id: string
        }
        Insert: {
          challenge_id: string
          coins?: number
          created_at?: string
          id?: string
          opening_ids?: string[]
          packs?: number
          seen_at?: string | null
          shards?: number
          tier: number
          user_id: string
        }
        Update: {
          challenge_id?: string
          coins?: number
          created_at?: string
          id?: string
          opening_ids?: string[]
          packs?: number
          seen_at?: string | null
          shards?: number
          tier?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "challenge_rewards_challenge_id_fkey"
            columns: ["challenge_id"]
            isOneToOne: false
            referencedRelation: "challenges"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "challenge_rewards_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      challenge_tiers: {
        Row: {
          card_definition_ids: string[]
          card_variant_ids: string[]
          challenge_id: string
          coins: number
          packs: number
          random_variants: Json | null
          shards: number
          tier: number
          wins: number
        }
        Insert: {
          card_definition_ids?: string[]
          card_variant_ids?: string[]
          challenge_id: string
          coins?: number
          packs?: number
          random_variants?: Json | null
          shards?: number
          tier: number
          wins: number
        }
        Update: {
          card_definition_ids?: string[]
          card_variant_ids?: string[]
          challenge_id?: string
          coins?: number
          packs?: number
          random_variants?: Json | null
          shards?: number
          tier?: number
          wins?: number
        }
        Relationships: [
          {
            foreignKeyName: "challenge_tiers_challenge_id_fkey"
            columns: ["challenge_id"]
            isOneToOne: false
            referencedRelation: "challenges"
            referencedColumns: ["id"]
          },
        ]
      }
      challenges: {
        Row: {
          bot_difficulties: string[]
          bot_follows_rules: boolean
          color: string
          created_at: string
          created_by: string | null
          daily_limit: number | null
          description: string
          emergency_threats: number | null
          ends_at: string
          event_id: string | null
          event_points: Json | null
          format: string
          id: string
          is_active: boolean
          leaderboard: boolean
          match_rules: Json
          min_level: number | null
          online: boolean
          quadrant_seal_target: number | null
          rules: Json
          starts_at: string
          supplied_team: string[] | null
          title: string
          version: number
        }
        Insert: {
          bot_difficulties: string[]
          bot_follows_rules?: boolean
          color: string
          created_at?: string
          created_by?: string | null
          daily_limit?: number | null
          description?: string
          emergency_threats?: number | null
          ends_at: string
          event_id?: string | null
          event_points?: Json | null
          format: string
          id?: string
          is_active?: boolean
          leaderboard?: boolean
          match_rules?: Json
          min_level?: number | null
          online?: boolean
          quadrant_seal_target?: number | null
          rules: Json
          starts_at: string
          supplied_team?: string[] | null
          title: string
          version?: number
        }
        Update: {
          bot_difficulties?: string[]
          bot_follows_rules?: boolean
          color?: string
          created_at?: string
          created_by?: string | null
          daily_limit?: number | null
          description?: string
          emergency_threats?: number | null
          ends_at?: string
          event_id?: string | null
          event_points?: Json | null
          format?: string
          id?: string
          is_active?: boolean
          leaderboard?: boolean
          match_rules?: Json
          min_level?: number | null
          online?: boolean
          quadrant_seal_target?: number | null
          rules?: Json
          starts_at?: string
          supplied_team?: string[] | null
          title?: string
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "challenges_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "challenges_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      character_cosmetics: {
        Row: {
          definition_id: string
          effect_item_id: string | null
          effect_visible: boolean
          frame_item_id: string | null
          frame_visible: boolean
          updated_at: string
          user_id: string
        }
        Insert: {
          definition_id: string
          effect_item_id?: string | null
          effect_visible?: boolean
          frame_item_id?: string | null
          frame_visible?: boolean
          updated_at?: string
          user_id: string
        }
        Update: {
          definition_id?: string
          effect_item_id?: string | null
          effect_visible?: boolean
          frame_item_id?: string | null
          frame_visible?: boolean
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "character_cosmetics_definition_id_fkey"
            columns: ["definition_id"]
            isOneToOne: false
            referencedRelation: "card_catalog"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "character_cosmetics_definition_id_fkey"
            columns: ["definition_id"]
            isOneToOne: false
            referencedRelation: "card_definitions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "character_cosmetics_effect_item_id_fkey"
            columns: ["effect_item_id"]
            isOneToOne: false
            referencedRelation: "cosmetic_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "character_cosmetics_frame_item_id_fkey"
            columns: ["frame_item_id"]
            isOneToOne: false
            referencedRelation: "cosmetic_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "character_cosmetics_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      chronicle_cards: {
        Row: {
          chronicle_id: string
          granted_at: string
          instance_id: string
          opening_id: string | null
          seen_at: string | null
          user_id: string
        }
        Insert: {
          chronicle_id: string
          granted_at?: string
          instance_id: string
          opening_id?: string | null
          seen_at?: string | null
          user_id: string
        }
        Update: {
          chronicle_id?: string
          granted_at?: string
          instance_id?: string
          opening_id?: string | null
          seen_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "chronicle_cards_chronicle_id_fkey"
            columns: ["chronicle_id"]
            isOneToOne: false
            referencedRelation: "chronicles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "chronicle_cards_instance_id_fkey"
            columns: ["instance_id"]
            isOneToOne: false
            referencedRelation: "card_instances"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "chronicle_cards_opening_id_fkey"
            columns: ["opening_id"]
            isOneToOne: false
            referencedRelation: "pack_openings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "chronicle_cards_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      chronicle_points: {
        Row: {
          chronicle_id: string
          created_at: string
          day: string
          first_of_day: boolean
          id: string
          opponent_id: string | null
          plays: number
          points: number
          ref_id: string
          round: number
          source: string
          user_id: string
          wins: number
        }
        Insert: {
          chronicle_id: string
          created_at?: string
          day: string
          first_of_day?: boolean
          id?: string
          opponent_id?: string | null
          plays: number
          points: number
          ref_id: string
          round?: number
          source: string
          user_id: string
          wins: number
        }
        Update: {
          chronicle_id?: string
          created_at?: string
          day?: string
          first_of_day?: boolean
          id?: string
          opponent_id?: string | null
          plays?: number
          points?: number
          ref_id?: string
          round?: number
          source?: string
          user_id?: string
          wins?: number
        }
        Relationships: [
          {
            foreignKeyName: "chronicle_points_chronicle_id_fkey"
            columns: ["chronicle_id"]
            isOneToOne: false
            referencedRelation: "chronicles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "chronicle_points_opponent_id_fkey"
            columns: ["opponent_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "chronicle_points_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      chronicle_premium: {
        Row: {
          bought_at: string
          chronicle_id: string
          price: number
          user_id: string
        }
        Insert: {
          bought_at?: string
          chronicle_id: string
          price: number
          user_id: string
        }
        Update: {
          bought_at?: string
          chronicle_id?: string
          price?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "chronicle_premium_chronicle_id_fkey"
            columns: ["chronicle_id"]
            isOneToOne: false
            referencedRelation: "chronicles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "chronicle_premium_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      chronicle_rewards: {
        Row: {
          chronicle_id: string
          coins: number
          granted_at: string
          id: string
          opening_ids: string[]
          packs: number
          seen_at: string | null
          shards: number
          tier: number
          track: string
          user_id: string
        }
        Insert: {
          chronicle_id: string
          coins?: number
          granted_at?: string
          id?: string
          opening_ids?: string[]
          packs?: number
          seen_at?: string | null
          shards?: number
          tier: number
          track: string
          user_id: string
        }
        Update: {
          chronicle_id?: string
          coins?: number
          granted_at?: string
          id?: string
          opening_ids?: string[]
          packs?: number
          seen_at?: string | null
          shards?: number
          tier?: number
          track?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "chronicle_rewards_chronicle_id_fkey"
            columns: ["chronicle_id"]
            isOneToOne: false
            referencedRelation: "chronicles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "chronicle_rewards_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      chronicle_tiers: {
        Row: {
          card_definition_ids: string[]
          card_variant_ids: string[]
          chronicle_id: string
          coins: number
          packs: number
          shards: number
          tier: number
          track: string
        }
        Insert: {
          card_definition_ids?: string[]
          card_variant_ids?: string[]
          chronicle_id: string
          coins?: number
          packs?: number
          shards?: number
          tier: number
          track: string
        }
        Update: {
          card_definition_ids?: string[]
          card_variant_ids?: string[]
          chronicle_id?: string
          coins?: number
          packs?: number
          shards?: number
          tier?: number
          track?: string
        }
        Relationships: [
          {
            foreignKeyName: "chronicle_tiers_chronicle_id_fkey"
            columns: ["chronicle_id"]
            isOneToOne: false
            referencedRelation: "chronicles"
            referencedColumns: ["id"]
          },
        ]
      }
      chronicles: {
        Row: {
          created_at: string
          created_by: string | null
          daily_cap: number
          description: string
          ends_at: string
          first_of_day_points: number
          id: string
          is_active: boolean
          month: string
          pieces: Json
          play_points: number
          premium_price: number
          protagonist_id: string
          starts_at: string
          tier_points: number
          title: string
          updated_at: string
          win_points: number
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          daily_cap: number
          description?: string
          ends_at: string
          first_of_day_points: number
          id?: string
          is_active?: boolean
          month: string
          pieces?: Json
          play_points: number
          premium_price: number
          protagonist_id: string
          starts_at: string
          tier_points: number
          title: string
          updated_at?: string
          win_points: number
        }
        Update: {
          created_at?: string
          created_by?: string | null
          daily_cap?: number
          description?: string
          ends_at?: string
          first_of_day_points?: number
          id?: string
          is_active?: boolean
          month?: string
          pieces?: Json
          play_points?: number
          premium_price?: number
          protagonist_id?: string
          starts_at?: string
          tier_points?: number
          title?: string
          updated_at?: string
          win_points?: number
        }
        Relationships: [
          {
            foreignKeyName: "chronicles_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "chronicles_protagonist_id_fkey"
            columns: ["protagonist_id"]
            isOneToOne: false
            referencedRelation: "card_catalog"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "chronicles_protagonist_id_fkey"
            columns: ["protagonist_id"]
            isOneToOne: false
            referencedRelation: "card_definitions"
            referencedColumns: ["id"]
          },
        ]
      }
      coin_ledger: {
        Row: {
          amount: number
          created_at: string
          id: number
          reason: string
          ref_id: string | null
          user_id: string
        }
        Insert: {
          amount: number
          created_at?: string
          id?: never
          reason: string
          ref_id?: string | null
          user_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          id?: never
          reason?: string
          ref_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "coin_ledger_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      combat_arena_ledger: {
        Row: {
          battle_id: string | null
          created_at: string
          delta: number
          id: number
          outcome: string | null
          points_after: number
          reason: string
          season: string
          user_id: string
        }
        Insert: {
          battle_id?: string | null
          created_at?: string
          delta: number
          id?: never
          outcome?: string | null
          points_after: number
          reason: string
          season: string
          user_id: string
        }
        Update: {
          battle_id?: string | null
          created_at?: string
          delta?: number
          id?: never
          outcome?: string | null
          points_after?: number
          reason?: string
          season?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "combat_arena_ledger_battle_id_fkey"
            columns: ["battle_id"]
            isOneToOne: false
            referencedRelation: "combat_battles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "combat_arena_ledger_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      combat_arena_offers: {
        Row: {
          day: string
          made_at: string
          offers: Json
          refreshes: number
          user_id: string
        }
        Insert: {
          day: string
          made_at?: string
          offers: Json
          refreshes?: number
          user_id: string
        }
        Update: {
          day?: string
          made_at?: string
          offers?: Json
          refreshes?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "combat_arena_offers_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      combat_arena_players: {
        Row: {
          defenses_seen_at: string
          points: number
          season: string
          updated_at: string
          user_id: string
        }
        Insert: {
          defenses_seen_at?: string
          points?: number
          season?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          defenses_seen_at?: string
          points?: number
          season?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "combat_arena_players_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      combat_arena_season_results: {
        Row: {
          challenges: number
          claimed_at: string | null
          coins: number
          id: string
          league: string
          opening_ids: string[]
          packs: number
          place: number
          points: number
          season: string
          user_id: string
          wins: number
        }
        Insert: {
          challenges: number
          claimed_at?: string | null
          coins?: number
          id?: string
          league: string
          opening_ids?: string[]
          packs?: number
          place: number
          points: number
          season: string
          user_id: string
          wins: number
        }
        Update: {
          challenges?: number
          claimed_at?: string | null
          coins?: number
          id?: string
          league?: string
          opening_ids?: string[]
          packs?: number
          place?: number
          points?: number
          season?: string
          user_id?: string
          wins?: number
        }
        Relationships: [
          {
            foreignKeyName: "combat_arena_season_results_season_fkey"
            columns: ["season"]
            isOneToOne: false
            referencedRelation: "combat_arena_seasons"
            referencedColumns: ["season"]
          },
          {
            foreignKeyName: "combat_arena_season_results_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      combat_arena_seasons: {
        Row: {
          closed_at: string
          season: string
        }
        Insert: {
          closed_at?: string
          season: string
        }
        Update: {
          closed_at?: string
          season?: string
        }
        Relationships: []
      }
      combat_battles: {
        Row: {
          actions: Json
          auto: boolean
          coins: number | null
          created_at: string
          finished_at: string | null
          id: string
          kind: string
          opponent: Json | null
          opponent_id: string | null
          opponent_points_change: number | null
          opponent_tactics: Json | null
          points_change: number | null
          result: Json | null
          rules: Json
          seed: number
          setup: Json
          status: string
          tactics: Json
          updated_at: string
          user_id: string
          xp: number | null
        }
        Insert: {
          actions?: Json
          auto?: boolean
          coins?: number | null
          created_at?: string
          finished_at?: string | null
          id?: string
          kind?: string
          opponent?: Json | null
          opponent_id?: string | null
          opponent_points_change?: number | null
          opponent_tactics?: Json | null
          points_change?: number | null
          result?: Json | null
          rules: Json
          seed: number
          setup: Json
          status?: string
          tactics: Json
          updated_at?: string
          user_id: string
          xp?: number | null
        }
        Update: {
          actions?: Json
          auto?: boolean
          coins?: number | null
          created_at?: string
          finished_at?: string | null
          id?: string
          kind?: string
          opponent?: Json | null
          opponent_id?: string | null
          opponent_points_change?: number | null
          opponent_tactics?: Json | null
          points_change?: number | null
          result?: Json | null
          rules?: Json
          seed?: number
          setup?: Json
          status?: string
          tactics?: Json
          updated_at?: string
          user_id?: string
          xp?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "combat_battles_opponent_id_fkey"
            columns: ["opponent_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "combat_battles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      combat_defenses: {
        Row: {
          card_instance_ids: string[]
          definition_ids: string[]
          tactics: Json
          updated_at: string
          user_id: string
        }
        Insert: {
          card_instance_ids: string[]
          definition_ids: string[]
          tactics: Json
          updated_at?: string
          user_id: string
        }
        Update: {
          card_instance_ids?: string[]
          definition_ids?: string[]
          tactics?: Json
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "combat_defenses_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      combat_kit_notices: {
        Row: {
          definition_id: string
          noticed_at: string
          user_id: string
        }
        Insert: {
          definition_id: string
          noticed_at?: string
          user_id: string
        }
        Update: {
          definition_id?: string
          noticed_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "combat_kit_notices_definition_id_fkey"
            columns: ["definition_id"]
            isOneToOne: false
            referencedRelation: "card_catalog"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "combat_kit_notices_definition_id_fkey"
            columns: ["definition_id"]
            isOneToOne: false
            referencedRelation: "card_definitions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "combat_kit_notices_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      combat_kits: {
        Row: {
          definition_id: string
          kit: Json
          updated_at: string
          updated_by: string | null
          version: number
        }
        Insert: {
          definition_id: string
          kit: Json
          updated_at?: string
          updated_by?: string | null
          version?: number
        }
        Update: {
          definition_id?: string
          kit?: Json
          updated_at?: string
          updated_by?: string | null
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "combat_kits_definition_id_fkey"
            columns: ["definition_id"]
            isOneToOne: true
            referencedRelation: "card_catalog"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "combat_kits_definition_id_fkey"
            columns: ["definition_id"]
            isOneToOne: true
            referencedRelation: "card_definitions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "combat_kits_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      conquest_claims: {
        Row: {
          auto_assigned: boolean
          bonus_coins: number
          chosen_instance_id: string | null
          deadline_at: string
          eligible_instance_ids: string[]
          loser_id: string | null
          match_id: string
          resolved_at: string | null
          winner_id: string | null
        }
        Insert: {
          auto_assigned?: boolean
          bonus_coins?: number
          chosen_instance_id?: string | null
          deadline_at: string
          eligible_instance_ids?: string[]
          loser_id?: string | null
          match_id: string
          resolved_at?: string | null
          winner_id?: string | null
        }
        Update: {
          auto_assigned?: boolean
          bonus_coins?: number
          chosen_instance_id?: string | null
          deadline_at?: string
          eligible_instance_ids?: string[]
          loser_id?: string | null
          match_id?: string
          resolved_at?: string | null
          winner_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "conquest_claims_chosen_instance_id_fkey"
            columns: ["chosen_instance_id"]
            isOneToOne: false
            referencedRelation: "card_instances"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conquest_claims_loser_id_fkey"
            columns: ["loser_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conquest_claims_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: true
            referencedRelation: "matches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conquest_claims_winner_id_fkey"
            columns: ["winner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      coop_chapters: {
        Row: {
          chapter: number
          intro: string
          outro: string
          title: string
        }
        Insert: {
          chapter: number
          intro: string
          outro: string
          title: string
        }
        Update: {
          chapter?: number
          intro?: string
          outro?: string
          title?: string
        }
        Relationships: []
      }
      coop_members: {
        Row: {
          bot_avatar_definition_id: string | null
          bot_name: string | null
          card_instance_ids: string[] | null
          coins: number | null
          definition_ids: string[] | null
          joined_at: string
          last_seen_at: string
          left_at: string | null
          placed_round: number | null
          placement: Json | null
          ready: boolean
          reward_card_instance_id: string | null
          room_id: string
          seat: number
          signal: string | null
          signal_at: string | null
          star_coins: number | null
          stars: string[] | null
          user_id: string | null
          xp: number | null
        }
        Insert: {
          bot_avatar_definition_id?: string | null
          bot_name?: string | null
          card_instance_ids?: string[] | null
          coins?: number | null
          definition_ids?: string[] | null
          joined_at?: string
          last_seen_at?: string
          left_at?: string | null
          placed_round?: number | null
          placement?: Json | null
          ready?: boolean
          reward_card_instance_id?: string | null
          room_id: string
          seat: number
          signal?: string | null
          signal_at?: string | null
          star_coins?: number | null
          stars?: string[] | null
          user_id?: string | null
          xp?: number | null
        }
        Update: {
          bot_avatar_definition_id?: string | null
          bot_name?: string | null
          card_instance_ids?: string[] | null
          coins?: number | null
          definition_ids?: string[] | null
          joined_at?: string
          last_seen_at?: string
          left_at?: string | null
          placed_round?: number | null
          placement?: Json | null
          ready?: boolean
          reward_card_instance_id?: string | null
          room_id?: string
          seat?: number
          signal?: string | null
          signal_at?: string | null
          star_coins?: number | null
          stars?: string[] | null
          user_id?: string | null
          xp?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "coop_members_bot_avatar_definition_id_fkey"
            columns: ["bot_avatar_definition_id"]
            isOneToOne: false
            referencedRelation: "card_catalog"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "coop_members_bot_avatar_definition_id_fkey"
            columns: ["bot_avatar_definition_id"]
            isOneToOne: false
            referencedRelation: "card_definitions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "coop_members_room_id_fkey"
            columns: ["room_id"]
            isOneToOne: false
            referencedRelation: "coop_rooms"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "coop_members_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      coop_operation_rounds: {
        Row: {
          operation_id: string
          reinforced_slot: number
          round: number
          threat_ids: string[]
        }
        Insert: {
          operation_id: string
          reinforced_slot: number
          round: number
          threat_ids: string[]
        }
        Update: {
          operation_id?: string
          reinforced_slot?: number
          round?: number
          threat_ids?: string[]
        }
        Relationships: [
          {
            foreignKeyName: "coop_operation_rounds_operation_id_fkey"
            columns: ["operation_id"]
            isOneToOne: false
            referencedRelation: "coop_operations"
            referencedColumns: ["id"]
          },
        ]
      }
      coop_operations: {
        Row: {
          boss_name: string
          chapter: number
          code: string
          id: string
          intro: string
          ord: number
          outro: string
          reward_coins: number
          reward_definition_id: string | null
          rival_definition_ids: string[]
          rival_name: string
          star_coins: number
          star_panic: number
          star_rarities: string[]
          star_traits: string[]
          title: string
        }
        Insert: {
          boss_name: string
          chapter: number
          code: string
          id?: string
          intro: string
          ord: number
          outro: string
          reward_coins: number
          reward_definition_id?: string | null
          rival_definition_ids: string[]
          rival_name: string
          star_coins?: number
          star_panic?: number
          star_rarities?: string[]
          star_traits?: string[]
          title: string
        }
        Update: {
          boss_name?: string
          chapter?: number
          code?: string
          id?: string
          intro?: string
          ord?: number
          outro?: string
          reward_coins?: number
          reward_definition_id?: string | null
          rival_definition_ids?: string[]
          rival_name?: string
          star_coins?: number
          star_panic?: number
          star_rarities?: string[]
          star_traits?: string[]
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "coop_operations_chapter_fkey"
            columns: ["chapter"]
            isOneToOne: false
            referencedRelation: "coop_chapters"
            referencedColumns: ["chapter"]
          },
          {
            foreignKeyName: "coop_operations_reward_definition_id_fkey"
            columns: ["reward_definition_id"]
            isOneToOne: false
            referencedRelation: "card_catalog"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "coop_operations_reward_definition_id_fkey"
            columns: ["reward_definition_id"]
            isOneToOne: false
            referencedRelation: "card_definitions"
            referencedColumns: ["id"]
          },
        ]
      }
      coop_plays: {
        Row: {
          auto_played: boolean
          base_score: number
          bonus: number
          card_instance_id: string
          definition_id: string
          highest_value: number
          parts: Json | null
          role: string
          room_id: string
          round: number
          score: number
          seat: number
          slot: number
          user_id: string | null
        }
        Insert: {
          auto_played: boolean
          base_score: number
          bonus: number
          card_instance_id: string
          definition_id: string
          highest_value: number
          parts?: Json | null
          role: string
          room_id: string
          round: number
          score: number
          seat: number
          slot: number
          user_id?: string | null
        }
        Update: {
          auto_played?: boolean
          base_score?: number
          bonus?: number
          card_instance_id?: string
          definition_id?: string
          highest_value?: number
          parts?: Json | null
          role?: string
          room_id?: string
          round?: number
          score?: number
          seat?: number
          slot?: number
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "coop_plays_definition_id_fkey"
            columns: ["definition_id"]
            isOneToOne: false
            referencedRelation: "card_catalog"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "coop_plays_definition_id_fkey"
            columns: ["definition_id"]
            isOneToOne: false
            referencedRelation: "card_definitions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "coop_plays_room_id_round_fkey"
            columns: ["room_id", "round"]
            isOneToOne: false
            referencedRelation: "coop_rounds"
            referencedColumns: ["room_id", "round"]
          },
          {
            foreignKeyName: "coop_plays_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      coop_progress: {
        Row: {
          completed_at: string
          operation_id: string
          room_id: string
          user_id: string
        }
        Insert: {
          completed_at?: string
          operation_id: string
          room_id: string
          user_id: string
        }
        Update: {
          completed_at?: string
          operation_id?: string
          room_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "coop_progress_operation_id_fkey"
            columns: ["operation_id"]
            isOneToOne: false
            referencedRelation: "coop_operations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "coop_progress_room_id_fkey"
            columns: ["room_id"]
            isOneToOne: false
            referencedRelation: "coop_rooms"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "coop_progress_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      coop_queue: {
        Row: {
          card_instance_ids: string[]
          definition_ids: string[]
          joined_at: string
          operation_id: string
          polled_at: string
          user_id: string
        }
        Insert: {
          card_instance_ids: string[]
          definition_ids: string[]
          joined_at?: string
          operation_id: string
          polled_at?: string
          user_id: string
        }
        Update: {
          card_instance_ids?: string[]
          definition_ids?: string[]
          joined_at?: string
          operation_id?: string
          polled_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "coop_queue_operation_id_fkey"
            columns: ["operation_id"]
            isOneToOne: false
            referencedRelation: "coop_operations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "coop_queue_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      coop_rooms: {
        Row: {
          code: string
          created_at: string
          current_round: number
          finished_at: string | null
          host: string
          id: string
          operation_id: string
          panic: number
          players: number | null
          started_at: string | null
          status: string
          touched_at: string
        }
        Insert: {
          code: string
          created_at?: string
          current_round?: number
          finished_at?: string | null
          host: string
          id?: string
          operation_id: string
          panic?: number
          players?: number | null
          started_at?: string | null
          status?: string
          touched_at?: string
        }
        Update: {
          code?: string
          created_at?: string
          current_round?: number
          finished_at?: string | null
          host?: string
          id?: string
          operation_id?: string
          panic?: number
          players?: number | null
          started_at?: string | null
          status?: string
          touched_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "coop_rooms_host_fkey"
            columns: ["host"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "coop_rooms_operation_id_fkey"
            columns: ["operation_id"]
            isOneToOne: false
            referencedRelation: "coop_operations"
            referencedColumns: ["id"]
          },
        ]
      }
      coop_rounds: {
        Row: {
          boss: boolean
          deadline_at: string
          eco_definition_id: string | null
          eco_score: Json | null
          panic: number | null
          reinforced_slot: number
          resolved_at: string | null
          results: Json | null
          room_id: string
          round: number
          threat_ids: string[]
          threat_levels: number[]
        }
        Insert: {
          boss: boolean
          deadline_at: string
          eco_definition_id?: string | null
          eco_score?: Json | null
          panic?: number | null
          reinforced_slot: number
          resolved_at?: string | null
          results?: Json | null
          room_id: string
          round: number
          threat_ids: string[]
          threat_levels: number[]
        }
        Update: {
          boss?: boolean
          deadline_at?: string
          eco_definition_id?: string | null
          eco_score?: Json | null
          panic?: number | null
          reinforced_slot?: number
          resolved_at?: string | null
          results?: Json | null
          room_id?: string
          round?: number
          threat_ids?: string[]
          threat_levels?: number[]
        }
        Relationships: [
          {
            foreignKeyName: "coop_rounds_eco_definition_id_fkey"
            columns: ["eco_definition_id"]
            isOneToOne: false
            referencedRelation: "card_catalog"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "coop_rounds_eco_definition_id_fkey"
            columns: ["eco_definition_id"]
            isOneToOne: false
            referencedRelation: "card_definitions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "coop_rounds_room_id_fkey"
            columns: ["room_id"]
            isOneToOne: false
            referencedRelation: "coop_rooms"
            referencedColumns: ["id"]
          },
        ]
      }
      coop_stars: {
        Row: {
          coins: number
          earned_at: string
          operation_id: string
          room_id: string
          star: string
          user_id: string
        }
        Insert: {
          coins?: number
          earned_at?: string
          operation_id: string
          room_id: string
          star: string
          user_id: string
        }
        Update: {
          coins?: number
          earned_at?: string
          operation_id?: string
          room_id?: string
          star?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "coop_stars_operation_id_fkey"
            columns: ["operation_id"]
            isOneToOne: false
            referencedRelation: "coop_operations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "coop_stars_room_id_fkey"
            columns: ["room_id"]
            isOneToOne: false
            referencedRelation: "coop_rooms"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "coop_stars_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      cosmetic_items: {
        Row: {
          acquired_at: string
          acquired_via: string
          cosmetic_code: string
          id: string
          owner_id: string
          serial: number
          used_at: string | null
          used_on: string | null
        }
        Insert: {
          acquired_at?: string
          acquired_via: string
          cosmetic_code: string
          id?: string
          owner_id: string
          serial: number
          used_at?: string | null
          used_on?: string | null
        }
        Update: {
          acquired_at?: string
          acquired_via?: string
          cosmetic_code?: string
          id?: string
          owner_id?: string
          serial?: number
          used_at?: string | null
          used_on?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "cosmetic_items_cosmetic_code_fkey"
            columns: ["cosmetic_code"]
            isOneToOne: false
            referencedRelation: "cosmetics"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "cosmetic_items_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cosmetic_items_used_on_fkey"
            columns: ["used_on"]
            isOneToOne: false
            referencedRelation: "card_catalog"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cosmetic_items_used_on_fkey"
            columns: ["used_on"]
            isOneToOne: false
            referencedRelation: "card_definitions"
            referencedColumns: ["id"]
          },
        ]
      }
      cosmetics: {
        Row: {
          code: string
          is_active: boolean
          kind: string
          name: string
          sort_order: number
        }
        Insert: {
          code: string
          is_active?: boolean
          kind: string
          name: string
          sort_order: number
        }
        Update: {
          code?: string
          is_active?: boolean
          kind?: string
          name?: string
          sort_order?: number
        }
        Relationships: []
      }
      daily_claims: {
        Row: {
          claimed_at: string
          day: string
          pack_opening_id: string | null
          user_id: string
        }
        Insert: {
          claimed_at?: string
          day: string
          pack_opening_id?: string | null
          user_id: string
        }
        Update: {
          claimed_at?: string
          day?: string
          pack_opening_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "daily_claims_pack_opening_id_fkey"
            columns: ["pack_opening_id"]
            isOneToOne: false
            referencedRelation: "pack_openings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "daily_claims_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      daily_objective_days: {
        Row: {
          created_at: string
          day: string
          refreshes: number
          user_id: string
        }
        Insert: {
          created_at?: string
          day: string
          refreshes?: number
          user_id: string
        }
        Update: {
          created_at?: string
          day?: string
          refreshes?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "daily_objective_days_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      daily_objective_definitions: {
        Row: {
          card_definition_ids: string[]
          card_variant_ids: string[]
          code: string
          coins: number | null
          created_at: string
          difficulty: string
          is_active: boolean
          metric: string
          packs: number
          params: Json
          random_variants: Json | null
          shards: number
          target: number
          title: string
        }
        Insert: {
          card_definition_ids?: string[]
          card_variant_ids?: string[]
          code: string
          coins?: number | null
          created_at?: string
          difficulty: string
          is_active?: boolean
          metric: string
          packs?: number
          params?: Json
          random_variants?: Json | null
          shards?: number
          target: number
          title: string
        }
        Update: {
          card_definition_ids?: string[]
          card_variant_ids?: string[]
          code?: string
          coins?: number | null
          created_at?: string
          difficulty?: string
          is_active?: boolean
          metric?: string
          packs?: number
          params?: Json
          random_variants?: Json | null
          shards?: number
          target?: number
          title?: string
        }
        Relationships: []
      }
      daily_objectives: {
        Row: {
          assigned_at: string
          card_definition_ids: string[]
          card_variant_ids: string[]
          claimed_at: string | null
          coins: number
          completed_at: string | null
          day: string
          definition_code: string
          difficulty: string
          id: string
          metric: string
          opening_ids: string[]
          packs: number
          params: Json
          progress: number
          random_variants: Json | null
          replaced_at: string | null
          shards: number
          slot: number
          target: number
          title: string
          user_id: string
        }
        Insert: {
          assigned_at?: string
          card_definition_ids?: string[]
          card_variant_ids?: string[]
          claimed_at?: string | null
          coins: number
          completed_at?: string | null
          day: string
          definition_code: string
          difficulty: string
          id?: string
          metric: string
          opening_ids?: string[]
          packs: number
          params: Json
          progress?: number
          random_variants?: Json | null
          replaced_at?: string | null
          shards?: number
          slot: number
          target: number
          title: string
          user_id: string
        }
        Update: {
          assigned_at?: string
          card_definition_ids?: string[]
          card_variant_ids?: string[]
          claimed_at?: string | null
          coins?: number
          completed_at?: string | null
          day?: string
          definition_code?: string
          difficulty?: string
          id?: string
          metric?: string
          opening_ids?: string[]
          packs?: number
          params?: Json
          progress?: number
          random_variants?: Json | null
          replaced_at?: string | null
          shards?: number
          slot?: number
          target?: number
          title?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "daily_objectives_definition_code_fkey"
            columns: ["definition_code"]
            isOneToOne: false
            referencedRelation: "daily_objective_definitions"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "daily_objectives_user_id_day_fkey"
            columns: ["user_id", "day"]
            isOneToOne: false
            referencedRelation: "daily_objective_days"
            referencedColumns: ["user_id", "day"]
          },
        ]
      }
      emergency_days: {
        Row: {
          created_at: string
          day: string
          threat_ids: string[]
          threat_levels: number[]
          threat_modifiers: Json
        }
        Insert: {
          created_at?: string
          day: string
          threat_ids: string[]
          threat_levels: number[]
          threat_modifiers?: Json
        }
        Update: {
          created_at?: string
          day?: string
          threat_ids?: string[]
          threat_levels?: number[]
          threat_modifiers?: Json
        }
        Relationships: []
      }
      emergency_plays: {
        Row: {
          base_score: number
          bonus: number
          card_instance_id: string
          created_at: string
          definition_id: string
          parts: Json | null
          passed: boolean
          required_score: number
          round: number
          run_id: string
          score: number
          threat_id: string
        }
        Insert: {
          base_score: number
          bonus: number
          card_instance_id: string
          created_at?: string
          definition_id: string
          parts?: Json | null
          passed: boolean
          required_score: number
          round: number
          run_id: string
          score: number
          threat_id: string
        }
        Update: {
          base_score?: number
          bonus?: number
          card_instance_id?: string
          created_at?: string
          definition_id?: string
          parts?: Json | null
          passed?: boolean
          required_score?: number
          round?: number
          run_id?: string
          score?: number
          threat_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "emergency_plays_card_instance_id_fkey"
            columns: ["card_instance_id"]
            isOneToOne: false
            referencedRelation: "card_instances"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "emergency_plays_definition_id_fkey"
            columns: ["definition_id"]
            isOneToOne: false
            referencedRelation: "card_catalog"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "emergency_plays_definition_id_fkey"
            columns: ["definition_id"]
            isOneToOne: false
            referencedRelation: "card_definitions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "emergency_plays_run_id_fkey"
            columns: ["run_id"]
            isOneToOne: false
            referencedRelation: "emergency_runs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "emergency_plays_threat_id_fkey"
            columns: ["threat_id"]
            isOneToOne: false
            referencedRelation: "threat_definitions"
            referencedColumns: ["id"]
          },
        ]
      }
      emergency_prize_days: {
        Row: {
          closed_at: string
          day: string
        }
        Insert: {
          closed_at?: string
          day: string
        }
        Update: {
          closed_at?: string
          day?: string
        }
        Relationships: [
          {
            foreignKeyName: "emergency_prize_days_day_fkey"
            columns: ["day"]
            isOneToOne: true
            referencedRelation: "emergency_days"
            referencedColumns: ["day"]
          },
        ]
      }
      emergency_prizes: {
        Row: {
          claimed_at: string | null
          coins: number
          created_at: string
          day: string
          id: string
          opening_ids: string[]
          packs: number
          passed: number
          players: number
          rank: number
          shards: number
          total_score: number
          user_id: string
        }
        Insert: {
          claimed_at?: string | null
          coins: number
          created_at?: string
          day: string
          id?: string
          opening_ids?: string[]
          packs: number
          passed: number
          players: number
          rank: number
          shards?: number
          total_score: number
          user_id: string
        }
        Update: {
          claimed_at?: string | null
          coins?: number
          created_at?: string
          day?: string
          id?: string
          opening_ids?: string[]
          packs?: number
          passed?: number
          players?: number
          rank?: number
          shards?: number
          total_score?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "emergency_prizes_day_fkey"
            columns: ["day"]
            isOneToOne: false
            referencedRelation: "emergency_prize_days"
            referencedColumns: ["day"]
          },
          {
            foreignKeyName: "emergency_prizes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      emergency_runs: {
        Row: {
          card_instance_ids: string[]
          coins: number
          created_at: string
          current_round: number
          day: string
          definition_ids: string[]
          failed: number
          finished_at: string | null
          id: string
          passed: number
          status: string
          total_score: number
          user_id: string
          xp: number
        }
        Insert: {
          card_instance_ids: string[]
          coins?: number
          created_at?: string
          current_round?: number
          day: string
          definition_ids: string[]
          failed?: number
          finished_at?: string | null
          id?: string
          passed?: number
          status?: string
          total_score?: number
          user_id: string
          xp?: number
        }
        Update: {
          card_instance_ids?: string[]
          coins?: number
          created_at?: string
          current_round?: number
          day?: string
          definition_ids?: string[]
          failed?: number
          finished_at?: string | null
          id?: string
          passed?: number
          status?: string
          total_score?: number
          user_id?: string
          xp?: number
        }
        Relationships: [
          {
            foreignKeyName: "emergency_runs_day_fkey"
            columns: ["day"]
            isOneToOne: false
            referencedRelation: "emergency_days"
            referencedColumns: ["day"]
          },
          {
            foreignKeyName: "emergency_runs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      emergency_week_plays: {
        Row: {
          base_score: number
          bonus: number
          card_instance_id: string
          created_at: string
          definition_id: string
          parts: Json | null
          passed: boolean
          required_score: number
          round: number
          run_id: string
          score: number
          threat_id: string
        }
        Insert: {
          base_score: number
          bonus: number
          card_instance_id: string
          created_at?: string
          definition_id: string
          parts?: Json | null
          passed: boolean
          required_score: number
          round: number
          run_id: string
          score: number
          threat_id: string
        }
        Update: {
          base_score?: number
          bonus?: number
          card_instance_id?: string
          created_at?: string
          definition_id?: string
          parts?: Json | null
          passed?: boolean
          required_score?: number
          round?: number
          run_id?: string
          score?: number
          threat_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "emergency_week_plays_card_instance_id_fkey"
            columns: ["card_instance_id"]
            isOneToOne: false
            referencedRelation: "card_instances"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "emergency_week_plays_definition_id_fkey"
            columns: ["definition_id"]
            isOneToOne: false
            referencedRelation: "card_catalog"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "emergency_week_plays_definition_id_fkey"
            columns: ["definition_id"]
            isOneToOne: false
            referencedRelation: "card_definitions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "emergency_week_plays_run_id_fkey"
            columns: ["run_id"]
            isOneToOne: false
            referencedRelation: "emergency_week_runs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "emergency_week_plays_threat_id_fkey"
            columns: ["threat_id"]
            isOneToOne: false
            referencedRelation: "threat_definitions"
            referencedColumns: ["id"]
          },
        ]
      }
      emergency_week_prize_weeks: {
        Row: {
          closed_at: string
          week: string
        }
        Insert: {
          closed_at?: string
          week: string
        }
        Update: {
          closed_at?: string
          week?: string
        }
        Relationships: [
          {
            foreignKeyName: "emergency_week_prize_weeks_week_fkey"
            columns: ["week"]
            isOneToOne: true
            referencedRelation: "emergency_weeks"
            referencedColumns: ["week"]
          },
        ]
      }
      emergency_week_prizes: {
        Row: {
          claimed_at: string | null
          coins: number
          created_at: string
          id: string
          opening_ids: string[]
          packs: number
          passed: number
          players: number
          rank: number
          shards: number
          total_score: number
          user_id: string
          week: string
        }
        Insert: {
          claimed_at?: string | null
          coins: number
          created_at?: string
          id?: string
          opening_ids?: string[]
          packs: number
          passed: number
          players: number
          rank: number
          shards?: number
          total_score: number
          user_id: string
          week: string
        }
        Update: {
          claimed_at?: string | null
          coins?: number
          created_at?: string
          id?: string
          opening_ids?: string[]
          packs?: number
          passed?: number
          players?: number
          rank?: number
          shards?: number
          total_score?: number
          user_id?: string
          week?: string
        }
        Relationships: [
          {
            foreignKeyName: "emergency_week_prizes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "emergency_week_prizes_week_fkey"
            columns: ["week"]
            isOneToOne: false
            referencedRelation: "emergency_week_prize_weeks"
            referencedColumns: ["week"]
          },
        ]
      }
      emergency_week_runs: {
        Row: {
          card_instance_ids: string[]
          coins: number
          created_at: string
          current_round: number
          definition_ids: string[]
          failed: number
          finished_at: string | null
          id: string
          passed: number
          status: string
          total_score: number
          user_id: string
          week: string
        }
        Insert: {
          card_instance_ids: string[]
          coins?: number
          created_at?: string
          current_round?: number
          definition_ids: string[]
          failed?: number
          finished_at?: string | null
          id?: string
          passed?: number
          status?: string
          total_score?: number
          user_id: string
          week: string
        }
        Update: {
          card_instance_ids?: string[]
          coins?: number
          created_at?: string
          current_round?: number
          definition_ids?: string[]
          failed?: number
          finished_at?: string | null
          id?: string
          passed?: number
          status?: string
          total_score?: number
          user_id?: string
          week?: string
        }
        Relationships: [
          {
            foreignKeyName: "emergency_week_runs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "emergency_week_runs_week_fkey"
            columns: ["week"]
            isOneToOne: false
            referencedRelation: "emergency_weeks"
            referencedColumns: ["week"]
          },
        ]
      }
      emergency_weeks: {
        Row: {
          created_at: string
          threat_ids: string[]
          threat_levels: number[]
          threat_modifiers: Json
          week: string
        }
        Insert: {
          created_at?: string
          threat_ids: string[]
          threat_levels: number[]
          threat_modifiers?: Json
          week: string
        }
        Update: {
          created_at?: string
          threat_ids?: string[]
          threat_levels?: number[]
          threat_modifiers?: Json
          week?: string
        }
        Relationships: []
      }
      end_notices_seen: {
        Row: {
          kind: string
          ref: string
          seen_at: string
          user_id: string
        }
        Insert: {
          kind: string
          ref: string
          seen_at?: string
          user_id: string
        }
        Update: {
          kind?: string
          ref?: string
          seen_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "end_notices_seen_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      event_points: {
        Row: {
          created_at: string
          event_id: string
          id: string
          kind: string
          opponent_id: string | null
          outcome: string
          points: number
          ref_id: string
          round: number
          user_id: string
        }
        Insert: {
          created_at?: string
          event_id: string
          id?: string
          kind: string
          opponent_id?: string | null
          outcome: string
          points: number
          ref_id: string
          round?: number
          user_id: string
        }
        Update: {
          created_at?: string
          event_id?: string
          id?: string
          kind?: string
          opponent_id?: string | null
          outcome?: string
          points?: number
          ref_id?: string
          round?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_points_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_points_opponent_id_fkey"
            columns: ["opponent_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_points_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      event_rewards: {
        Row: {
          coins: number
          event_id: string
          granted_at: string
          id: string
          opening_ids: string[]
          packs: number
          seen_at: string | null
          shards: number
          tier: number
          user_id: string
        }
        Insert: {
          coins: number
          event_id: string
          granted_at?: string
          id?: string
          opening_ids?: string[]
          packs: number
          seen_at?: string | null
          shards?: number
          tier: number
          user_id: string
        }
        Update: {
          coins?: number
          event_id?: string
          granted_at?: string
          id?: string
          opening_ids?: string[]
          packs?: number
          seen_at?: string | null
          shards?: number
          tier?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_rewards_event_id_tier_fkey"
            columns: ["event_id", "tier"]
            isOneToOne: false
            referencedRelation: "event_tiers"
            referencedColumns: ["event_id", "tier"]
          },
          {
            foreignKeyName: "event_rewards_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      event_tiers: {
        Row: {
          card_definition_ids: string[]
          card_variant_ids: string[]
          coins: number
          event_id: string
          packs: number
          points: number
          random_variants: Json | null
          shards: number
          tier: number
        }
        Insert: {
          card_definition_ids?: string[]
          card_variant_ids?: string[]
          coins?: number
          event_id: string
          packs?: number
          points: number
          random_variants?: Json | null
          shards?: number
          tier: number
        }
        Update: {
          card_definition_ids?: string[]
          card_variant_ids?: string[]
          coins?: number
          event_id?: string
          packs?: number
          points?: number
          random_variants?: Json | null
          shards?: number
          tier?: number
        }
        Relationships: [
          {
            foreignKeyName: "event_tiers_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      events: {
        Row: {
          created_at: string
          created_by: string | null
          daily_cap: number | null
          description: string
          ends_at: string
          factions: string[]
          id: string
          is_active: boolean
          points: Json
          quadrant_seal_target: number | null
          rarities: string[]
          starts_at: string
          title: string
          traits: string[]
          variant_bonus_percent: number | null
          variant_chance_percent: number | null
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          daily_cap?: number | null
          description?: string
          ends_at: string
          factions?: string[]
          id?: string
          is_active?: boolean
          points: Json
          quadrant_seal_target?: number | null
          rarities?: string[]
          starts_at: string
          title: string
          traits?: string[]
          variant_bonus_percent?: number | null
          variant_chance_percent?: number | null
        }
        Update: {
          created_at?: string
          created_by?: string | null
          daily_cap?: number | null
          description?: string
          ends_at?: string
          factions?: string[]
          id?: string
          is_active?: boolean
          points?: Json
          quadrant_seal_target?: number | null
          rarities?: string[]
          starts_at?: string
          title?: string
          traits?: string[]
          variant_bonus_percent?: number | null
          variant_chance_percent?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "events_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      formations: {
        Row: {
          card_instance_ids: string[]
          created_at: string
          definition_ids: string[] | null
          id: string
          name: string
          updated_at: string
          user_id: string
        }
        Insert: {
          card_instance_ids: string[]
          created_at?: string
          definition_ids?: string[] | null
          id?: string
          name: string
          updated_at?: string
          user_id: string
        }
        Update: {
          card_instance_ids?: string[]
          created_at?: string
          definition_ids?: string[] | null
          id?: string
          name?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "formations_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      game_config: {
        Row: {
          description: string
          key: string
          updated_at: string
          value: Json
        }
        Insert: {
          description?: string
          key: string
          updated_at?: string
          value: Json
        }
        Update: {
          description?: string
          key?: string
          updated_at?: string
          value?: Json
        }
        Relationships: []
      }
      leaderboard_awards: {
        Row: {
          board: string
          created_at: string
          expires_at: string
          id: string
          title: string
          user_id: string
          value: number
          week: string
        }
        Insert: {
          board: string
          created_at?: string
          expires_at: string
          id?: string
          title: string
          user_id: string
          value: number
          week: string
        }
        Update: {
          board?: string
          created_at?: string
          expires_at?: string
          id?: string
          title?: string
          user_id?: string
          value?: number
          week?: string
        }
        Relationships: [
          {
            foreignKeyName: "leaderboard_awards_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "leaderboard_awards_week_fkey"
            columns: ["week"]
            isOneToOne: false
            referencedRelation: "leaderboard_weeks"
            referencedColumns: ["week"]
          },
        ]
      }
      leaderboard_points: {
        Row: {
          board: string
          bot_difficulty: string | null
          day: string
          earned_at: string
          match_id: string
          opponent_id: string | null
          outcome: string
          points: number
          user_id: string
        }
        Insert: {
          board: string
          bot_difficulty?: string | null
          day: string
          earned_at: string
          match_id: string
          opponent_id?: string | null
          outcome: string
          points: number
          user_id: string
        }
        Update: {
          board?: string
          bot_difficulty?: string | null
          day?: string
          earned_at?: string
          match_id?: string
          opponent_id?: string | null
          outcome?: string
          points?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "leaderboard_points_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "matches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "leaderboard_points_opponent_id_fkey"
            columns: ["opponent_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "leaderboard_points_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      leaderboard_weeks: {
        Row: {
          closed_at: string
          week: string
        }
        Insert: {
          closed_at?: string
          week: string
        }
        Update: {
          closed_at?: string
          week?: string
        }
        Relationships: []
      }
      level_rewards: {
        Row: {
          coins: number
          created_at: string
          level: number
          match_id: string | null
          user_id: string
        }
        Insert: {
          coins: number
          created_at?: string
          level: number
          match_id?: string | null
          user_id: string
        }
        Update: {
          coins?: number
          created_at?: string
          level?: number
          match_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "level_rewards_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "matches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "level_rewards_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      level_unlocks: {
        Row: {
          created_at: string
          definition_id: string
          instance_id: string
          match_id: string | null
          user_id: string
        }
        Insert: {
          created_at?: string
          definition_id: string
          instance_id: string
          match_id?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          definition_id?: string
          instance_id?: string
          match_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "level_unlocks_definition_id_fkey"
            columns: ["definition_id"]
            isOneToOne: false
            referencedRelation: "card_catalog"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "level_unlocks_definition_id_fkey"
            columns: ["definition_id"]
            isOneToOne: false
            referencedRelation: "card_definitions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "level_unlocks_instance_id_fkey"
            columns: ["instance_id"]
            isOneToOne: false
            referencedRelation: "card_instances"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "level_unlocks_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "matches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "level_unlocks_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      match_lobbies: {
        Row: {
          card_instance_ids: string[]
          challenge_id: string | null
          code: string
          created_at: string
          expires_at: string
          format: string
          host_id: string
          mode: string
        }
        Insert: {
          card_instance_ids: string[]
          challenge_id?: string | null
          code: string
          created_at?: string
          expires_at: string
          format?: string
          host_id: string
          mode?: string
        }
        Update: {
          card_instance_ids?: string[]
          challenge_id?: string | null
          code?: string
          created_at?: string
          expires_at?: string
          format?: string
          host_id?: string
          mode?: string
        }
        Relationships: [
          {
            foreignKeyName: "match_lobbies_challenge_id_fkey"
            columns: ["challenge_id"]
            isOneToOne: false
            referencedRelation: "challenges"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "match_lobbies_host_id_fkey"
            columns: ["host_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      match_reward_rules: {
        Row: {
          coins: number
          mode_key: string
          opponent: string
          outcome: string
          packs: number
          updated_at: string
          xp: number
        }
        Insert: {
          coins?: number
          mode_key: string
          opponent: string
          outcome: string
          packs?: number
          updated_at?: string
          xp?: number
        }
        Update: {
          coins?: number
          mode_key?: string
          opponent?: string
          outcome?: string
          packs?: number
          updated_at?: string
          xp?: number
        }
        Relationships: []
      }
      match_rounds: {
        Row: {
          deadline_at: string
          holders: Json | null
          match_id: string
          opened_at: string
          resolved_at: string | null
          round: number
          threat_id: string | null
          winner_side: string | null
        }
        Insert: {
          deadline_at: string
          holders?: Json | null
          match_id: string
          opened_at?: string
          resolved_at?: string | null
          round: number
          threat_id?: string | null
          winner_side?: string | null
        }
        Update: {
          deadline_at?: string
          holders?: Json | null
          match_id?: string
          opened_at?: string
          resolved_at?: string | null
          round?: number
          threat_id?: string | null
          winner_side?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "match_rounds_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "matches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "match_rounds_threat_id_fkey"
            columns: ["threat_id"]
            isOneToOne: false
            referencedRelation: "threat_definitions"
            referencedColumns: ["id"]
          },
        ]
      }
      match_teams: {
        Row: {
          card_instance_ids: string[] | null
          definition_ids: string[]
          last_seen_at: string | null
          match_id: string
          side: string
          user_id: string | null
        }
        Insert: {
          card_instance_ids?: string[] | null
          definition_ids: string[]
          last_seen_at?: string | null
          match_id: string
          side: string
          user_id?: string | null
        }
        Update: {
          card_instance_ids?: string[] | null
          definition_ids?: string[]
          last_seen_at?: string | null
          match_id?: string
          side?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "match_teams_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "matches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "match_teams_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      matches: {
        Row: {
          boss_id: string | null
          boss_values: Json | null
          bot_difficulty: string | null
          challenge_id: string | null
          created_at: string
          current_round: number
          end_reason: string | null
          finished_at: string | null
          format: string
          id: string
          mode: string
          player_a: string
          player_b: string | null
          points_a: number
          points_b: number
          quadrant_abilities: string[] | null
          quadrant_board: Json | null
          quadrant_first: string | null
          quadrant_seal_target: number | null
          quadrant_threats: Json | null
          result: string | null
          reward_coins_a: number | null
          reward_coins_b: number | null
          reward_opening_ids_a: string[]
          reward_opening_ids_b: string[]
          reward_xp_a: number | null
          reward_xp_b: number | null
          rounds_won_a: number
          rounds_won_b: number
          status: string
          story_mission_id: string | null
          threat_ids: string[]
          threat_levels: number[]
          threat_modifiers: Json
          total_score_a: number
          total_score_b: number
        }
        Insert: {
          boss_id?: string | null
          boss_values?: Json | null
          bot_difficulty?: string | null
          challenge_id?: string | null
          created_at?: string
          current_round?: number
          end_reason?: string | null
          finished_at?: string | null
          format?: string
          id?: string
          mode: string
          player_a: string
          player_b?: string | null
          points_a?: number
          points_b?: number
          quadrant_abilities?: string[] | null
          quadrant_board?: Json | null
          quadrant_first?: string | null
          quadrant_seal_target?: number | null
          quadrant_threats?: Json | null
          result?: string | null
          reward_coins_a?: number | null
          reward_coins_b?: number | null
          reward_opening_ids_a?: string[]
          reward_opening_ids_b?: string[]
          reward_xp_a?: number | null
          reward_xp_b?: number | null
          rounds_won_a?: number
          rounds_won_b?: number
          status?: string
          story_mission_id?: string | null
          threat_ids: string[]
          threat_levels: number[]
          threat_modifiers?: Json
          total_score_a?: number
          total_score_b?: number
        }
        Update: {
          boss_id?: string | null
          boss_values?: Json | null
          bot_difficulty?: string | null
          challenge_id?: string | null
          created_at?: string
          current_round?: number
          end_reason?: string | null
          finished_at?: string | null
          format?: string
          id?: string
          mode?: string
          player_a?: string
          player_b?: string | null
          points_a?: number
          points_b?: number
          quadrant_abilities?: string[] | null
          quadrant_board?: Json | null
          quadrant_first?: string | null
          quadrant_seal_target?: number | null
          quadrant_threats?: Json | null
          result?: string | null
          reward_coins_a?: number | null
          reward_coins_b?: number | null
          reward_opening_ids_a?: string[]
          reward_opening_ids_b?: string[]
          reward_xp_a?: number | null
          reward_xp_b?: number | null
          rounds_won_a?: number
          rounds_won_b?: number
          status?: string
          story_mission_id?: string | null
          threat_ids?: string[]
          threat_levels?: number[]
          threat_modifiers?: Json
          total_score_a?: number
          total_score_b?: number
        }
        Relationships: [
          {
            foreignKeyName: "matches_boss_id_fkey"
            columns: ["boss_id"]
            isOneToOne: false
            referencedRelation: "boss_definitions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "matches_challenge_id_fkey"
            columns: ["challenge_id"]
            isOneToOne: false
            referencedRelation: "challenges"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "matches_player_a_fkey"
            columns: ["player_a"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "matches_player_b_fkey"
            columns: ["player_b"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "matches_story_mission_id_fkey"
            columns: ["story_mission_id"]
            isOneToOne: false
            referencedRelation: "story_missions"
            referencedColumns: ["id"]
          },
        ]
      }
      matchmaking_queue: {
        Row: {
          card_instance_ids: string[]
          enqueued_at: string
          fama: number
          format: string
          level: number
          mode: string
          refreshed_at: string
          team_value: number
          user_id: string
        }
        Insert: {
          card_instance_ids: string[]
          enqueued_at?: string
          fama?: number
          format?: string
          level?: number
          mode?: string
          refreshed_at?: string
          team_value?: number
          user_id: string
        }
        Update: {
          card_instance_ids?: string[]
          enqueued_at?: string
          fama?: number
          format?: string
          level?: number
          mode?: string
          refreshed_at?: string
          team_value?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "matchmaking_queue_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      mode_availability: {
        Row: {
          ends_at: string | null
          key: string
          label: string | null
          starts_at: string | null
          state: string
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          ends_at?: string | null
          key: string
          label?: string | null
          starts_at?: string | null
          state?: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          ends_at?: string | null
          key?: string
          label?: string | null
          starts_at?: string | null
          state?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "mode_availability_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      pack_openings: {
        Row: {
          card_instance_ids: string[]
          id: string
          is_daily: boolean | null
          new_card_instance_ids: string[]
          opened_at: string
          pack_type: string
          special_pack_id: string | null
          user_id: string
        }
        Insert: {
          card_instance_ids: string[]
          id?: string
          is_daily?: boolean | null
          new_card_instance_ids?: string[]
          opened_at?: string
          pack_type: string
          special_pack_id?: string | null
          user_id: string
        }
        Update: {
          card_instance_ids?: string[]
          id?: string
          is_daily?: boolean | null
          new_card_instance_ids?: string[]
          opened_at?: string
          pack_type?: string
          special_pack_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "pack_openings_special_pack_id_fkey"
            columns: ["special_pack_id"]
            isOneToOne: false
            referencedRelation: "special_packs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pack_openings_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      pending_plays: {
        Row: {
          card_instance_id: string
          cell_x: number | null
          cell_y: number | null
          front_slot: number | null
          match_id: string
          rotation: number | null
          round: number
          side: string
          submitted_at: string
        }
        Insert: {
          card_instance_id: string
          cell_x?: number | null
          cell_y?: number | null
          front_slot?: number | null
          match_id: string
          rotation?: number | null
          round: number
          side: string
          submitted_at?: string
        }
        Update: {
          card_instance_id?: string
          cell_x?: number | null
          cell_y?: number | null
          front_slot?: number | null
          match_id?: string
          rotation?: number | null
          round?: number
          side?: string
          submitted_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "pending_plays_card_instance_id_fkey"
            columns: ["card_instance_id"]
            isOneToOne: false
            referencedRelation: "card_instances"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pending_plays_match_id_round_fkey"
            columns: ["match_id", "round"]
            isOneToOne: false
            referencedRelation: "match_rounds"
            referencedColumns: ["match_id", "round"]
          },
        ]
      }
      player_achievements: {
        Row: {
          achievement_id: string
          card_definition_ids: string[]
          card_variant_ids: string[]
          claimed_at: string | null
          coins: number
          completed_at: string
          description: string
          granted: boolean
          name: string
          opening_ids: string[]
          packs: number
          random_variants: Json | null
          seen_at: string | null
          shards: number
          tier: string
          title: string | null
          user_id: string
        }
        Insert: {
          achievement_id: string
          card_definition_ids?: string[]
          card_variant_ids?: string[]
          claimed_at?: string | null
          coins: number
          completed_at?: string
          description: string
          granted?: boolean
          name: string
          opening_ids?: string[]
          packs: number
          random_variants?: Json | null
          seen_at?: string | null
          shards?: number
          tier: string
          title?: string | null
          user_id: string
        }
        Update: {
          achievement_id?: string
          card_definition_ids?: string[]
          card_variant_ids?: string[]
          claimed_at?: string | null
          coins?: number
          completed_at?: string
          description?: string
          granted?: boolean
          name?: string
          opening_ids?: string[]
          packs?: number
          random_variants?: Json | null
          seen_at?: string | null
          shards?: number
          tier?: string
          title?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "player_achievements_achievement_id_fkey"
            columns: ["achievement_id"]
            isOneToOne: false
            referencedRelation: "achievements"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "player_achievements_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      player_notifications: {
        Row: {
          body: string
          created_at: string
          data: Json
          id: string
          kind: string
          seen_at: string | null
          title: string
          user_id: string
        }
        Insert: {
          body?: string
          created_at?: string
          data?: Json
          id?: string
          kind: string
          seen_at?: string | null
          title: string
          user_id: string
        }
        Update: {
          body?: string
          created_at?: string
          data?: Json
          id?: string
          kind?: string
          seen_at?: string | null
          title?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "player_notifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      power_definitions: {
        Row: {
          code: string
          description_template: string
          name: string
          required_params: string[]
          tier: string
        }
        Insert: {
          code: string
          description_template: string
          name: string
          required_params?: string[]
          tier: string
        }
        Update: {
          code?: string
          description_template?: string
          name?: string
          required_params?: string[]
          tier?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_definition_id: string | null
          avatar_url: string | null
          avatar_variant_id: string | null
          best_streak: number
          bot_draws: number
          bot_losses: number
          bot_wins: number
          cards_conquered: number
          cards_lost: number
          conquest_unlocked: boolean
          created_at: string
          current_streak: number
          draws: number
          id: string
          level: number
          losses: number
          matches_played: number
          starter_granted_at: string | null
          title: string | null
          updated_at: string
          username: string
          wins: number
          xp: number
        }
        Insert: {
          avatar_definition_id?: string | null
          avatar_url?: string | null
          avatar_variant_id?: string | null
          best_streak?: number
          bot_draws?: number
          bot_losses?: number
          bot_wins?: number
          cards_conquered?: number
          cards_lost?: number
          conquest_unlocked?: boolean
          created_at?: string
          current_streak?: number
          draws?: number
          id: string
          level?: number
          losses?: number
          matches_played?: number
          starter_granted_at?: string | null
          title?: string | null
          updated_at?: string
          username: string
          wins?: number
          xp?: number
        }
        Update: {
          avatar_definition_id?: string | null
          avatar_url?: string | null
          avatar_variant_id?: string | null
          best_streak?: number
          bot_draws?: number
          bot_losses?: number
          bot_wins?: number
          cards_conquered?: number
          cards_lost?: number
          conquest_unlocked?: boolean
          created_at?: string
          current_streak?: number
          draws?: number
          id?: string
          level?: number
          losses?: number
          matches_played?: number
          starter_granted_at?: string | null
          title?: string | null
          updated_at?: string
          username?: string
          wins?: number
          xp?: number
        }
        Relationships: [
          {
            foreignKeyName: "profiles_avatar_definition_id_fkey"
            columns: ["avatar_definition_id"]
            isOneToOne: false
            referencedRelation: "card_catalog"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profiles_avatar_definition_id_fkey"
            columns: ["avatar_definition_id"]
            isOneToOne: false
            referencedRelation: "card_definitions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profiles_avatar_variant_fkey"
            columns: ["avatar_variant_id", "avatar_definition_id"]
            isOneToOne: false
            referencedRelation: "card_variants"
            referencedColumns: ["id", "definition_id"]
          },
        ]
      }
      raid_community: {
        Row: {
          coins: number
          event_id: string
          fallen_at: string | null
          packs: number
          shards: number
          vita: number
        }
        Insert: {
          coins?: number
          event_id: string
          fallen_at?: string | null
          packs?: number
          shards?: number
          vita: number
        }
        Update: {
          coins?: number
          event_id?: string
          fallen_at?: string | null
          packs?: number
          shards?: number
          vita?: number
        }
        Relationships: [
          {
            foreignKeyName: "raid_community_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: true
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      raid_community_rewards: {
        Row: {
          coins: number
          event_id: string
          granted_at: string
          opening_ids: string[]
          packs: number
          shards: number
          user_id: string
        }
        Insert: {
          coins: number
          event_id: string
          granted_at?: string
          opening_ids?: string[]
          packs: number
          shards: number
          user_id: string
        }
        Update: {
          coins?: number
          event_id?: string
          granted_at?: string
          opening_ids?: string[]
          packs?: number
          shards?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "raid_community_rewards_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "raid_community_rewards_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      raid_members: {
        Row: {
          bot_avatar_definition_id: string | null
          bot_name: string | null
          card_instance_ids: string[] | null
          coins: number | null
          community: boolean | null
          definition_ids: string[] | null
          joined_at: string
          last_seen_at: string
          left_at: string | null
          placed_round: number | null
          placement: string | null
          ready: boolean
          room_id: string
          seat: number
          signal: string | null
          signal_at: string | null
          star_coins: number | null
          stars: string[] | null
          user_id: string | null
          weekly_coins: number | null
          xp: number | null
        }
        Insert: {
          bot_avatar_definition_id?: string | null
          bot_name?: string | null
          card_instance_ids?: string[] | null
          coins?: number | null
          community?: boolean | null
          definition_ids?: string[] | null
          joined_at?: string
          last_seen_at?: string
          left_at?: string | null
          placed_round?: number | null
          placement?: string | null
          ready?: boolean
          room_id: string
          seat: number
          signal?: string | null
          signal_at?: string | null
          star_coins?: number | null
          stars?: string[] | null
          user_id?: string | null
          weekly_coins?: number | null
          xp?: number | null
        }
        Update: {
          bot_avatar_definition_id?: string | null
          bot_name?: string | null
          card_instance_ids?: string[] | null
          coins?: number | null
          community?: boolean | null
          definition_ids?: string[] | null
          joined_at?: string
          last_seen_at?: string
          left_at?: string | null
          placed_round?: number | null
          placement?: string | null
          ready?: boolean
          room_id?: string
          seat?: number
          signal?: string | null
          signal_at?: string | null
          star_coins?: number | null
          stars?: string[] | null
          user_id?: string | null
          weekly_coins?: number | null
          xp?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "raid_members_bot_avatar_definition_id_fkey"
            columns: ["bot_avatar_definition_id"]
            isOneToOne: false
            referencedRelation: "card_catalog"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "raid_members_bot_avatar_definition_id_fkey"
            columns: ["bot_avatar_definition_id"]
            isOneToOne: false
            referencedRelation: "card_definitions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "raid_members_room_id_fkey"
            columns: ["room_id"]
            isOneToOne: false
            referencedRelation: "raid_rooms"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "raid_members_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      raid_plays: {
        Row: {
          auto_played: boolean
          base_score: number
          bonus: number
          card_instance_id: string
          counted: number
          definition_id: string
          highest_value: number
          parts: Json | null
          room_id: string
          round: number
          score: number
          seat: number
          user_id: string | null
        }
        Insert: {
          auto_played: boolean
          base_score: number
          bonus: number
          card_instance_id: string
          counted: number
          definition_id: string
          highest_value: number
          parts?: Json | null
          room_id: string
          round: number
          score: number
          seat: number
          user_id?: string | null
        }
        Update: {
          auto_played?: boolean
          base_score?: number
          bonus?: number
          card_instance_id?: string
          counted?: number
          definition_id?: string
          highest_value?: number
          parts?: Json | null
          room_id?: string
          round?: number
          score?: number
          seat?: number
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "raid_plays_definition_id_fkey"
            columns: ["definition_id"]
            isOneToOne: false
            referencedRelation: "card_catalog"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "raid_plays_definition_id_fkey"
            columns: ["definition_id"]
            isOneToOne: false
            referencedRelation: "card_definitions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "raid_plays_room_id_round_fkey"
            columns: ["room_id", "round"]
            isOneToOne: false
            referencedRelation: "raid_rounds"
            referencedColumns: ["room_id", "round"]
          },
          {
            foreignKeyName: "raid_plays_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      raid_progress: {
        Row: {
          boss_id: string
          completed_at: string
          room_id: string
          user_id: string
        }
        Insert: {
          boss_id: string
          completed_at?: string
          room_id: string
          user_id: string
        }
        Update: {
          boss_id?: string
          completed_at?: string
          room_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "raid_progress_boss_id_fkey"
            columns: ["boss_id"]
            isOneToOne: false
            referencedRelation: "boss_definitions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "raid_progress_room_id_fkey"
            columns: ["room_id"]
            isOneToOne: false
            referencedRelation: "raid_rooms"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "raid_progress_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      raid_queue: {
        Row: {
          boss_id: string
          card_instance_ids: string[]
          definition_ids: string[]
          joined_at: string
          polled_at: string
          user_id: string
        }
        Insert: {
          boss_id: string
          card_instance_ids: string[]
          definition_ids: string[]
          joined_at?: string
          polled_at?: string
          user_id: string
        }
        Update: {
          boss_id?: string
          card_instance_ids?: string[]
          definition_ids?: string[]
          joined_at?: string
          polled_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "raid_queue_boss_id_fkey"
            columns: ["boss_id"]
            isOneToOne: false
            referencedRelation: "boss_definitions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "raid_queue_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      raid_rooms: {
        Row: {
          boss_id: string
          code: string
          created_at: string
          current_round: number
          defenses: number | null
          finished_at: string | null
          forza_percent: number
          host: string
          id: string
          magnitude: number
          move_modifiers: Json
          moves: string[]
          players: number | null
          reward_percent: number
          started_at: string | null
          status: string
          threat_ids: string[]
          threat_levels: number[]
          touched_at: string
          vita: number | null
          vita_max: number | null
          vita_percent: number
        }
        Insert: {
          boss_id: string
          code: string
          created_at?: string
          current_round?: number
          defenses?: number | null
          finished_at?: string | null
          forza_percent: number
          host: string
          id?: string
          magnitude: number
          move_modifiers?: Json
          moves: string[]
          players?: number | null
          reward_percent: number
          started_at?: string | null
          status?: string
          threat_ids: string[]
          threat_levels: number[]
          touched_at?: string
          vita?: number | null
          vita_max?: number | null
          vita_percent: number
        }
        Update: {
          boss_id?: string
          code?: string
          created_at?: string
          current_round?: number
          defenses?: number | null
          finished_at?: string | null
          forza_percent?: number
          host?: string
          id?: string
          magnitude?: number
          move_modifiers?: Json
          moves?: string[]
          players?: number | null
          reward_percent?: number
          started_at?: string | null
          status?: string
          threat_ids?: string[]
          threat_levels?: number[]
          touched_at?: string
          vita?: number | null
          vita_max?: number | null
          vita_percent?: number
        }
        Relationships: [
          {
            foreignKeyName: "raid_rooms_boss_id_fkey"
            columns: ["boss_id"]
            isOneToOne: false
            referencedRelation: "boss_definitions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "raid_rooms_host_fkey"
            columns: ["host"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      raid_rounds: {
        Row: {
          attack: number
          cancelled: boolean | null
          damage: number | null
          deadline_at: string
          defenses: number | null
          defenses_lost: number | null
          effective_attack: number | null
          healed: number | null
          held: boolean | null
          level: number
          move: string
          required: number | null
          resolved_at: string | null
          room_id: string
          round: number
          threat_id: string
          total: number | null
          vita: number | null
        }
        Insert: {
          attack: number
          cancelled?: boolean | null
          damage?: number | null
          deadline_at: string
          defenses?: number | null
          defenses_lost?: number | null
          effective_attack?: number | null
          healed?: number | null
          held?: boolean | null
          level: number
          move: string
          required?: number | null
          resolved_at?: string | null
          room_id: string
          round: number
          threat_id: string
          total?: number | null
          vita?: number | null
        }
        Update: {
          attack?: number
          cancelled?: boolean | null
          damage?: number | null
          deadline_at?: string
          defenses?: number | null
          defenses_lost?: number | null
          effective_attack?: number | null
          healed?: number | null
          held?: boolean | null
          level?: number
          move?: string
          required?: number | null
          resolved_at?: string | null
          room_id?: string
          round?: number
          threat_id?: string
          total?: number | null
          vita?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "raid_rounds_room_id_fkey"
            columns: ["room_id"]
            isOneToOne: false
            referencedRelation: "raid_rooms"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "raid_rounds_threat_id_fkey"
            columns: ["threat_id"]
            isOneToOne: false
            referencedRelation: "threat_definitions"
            referencedColumns: ["id"]
          },
        ]
      }
      raid_stars: {
        Row: {
          boss_id: string
          created_at: string
          room_id: string
          star: string
          user_id: string
        }
        Insert: {
          boss_id: string
          created_at?: string
          room_id: string
          star: string
          user_id: string
        }
        Update: {
          boss_id?: string
          created_at?: string
          room_id?: string
          star?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "raid_stars_boss_id_fkey"
            columns: ["boss_id"]
            isOneToOne: false
            referencedRelation: "boss_definitions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "raid_stars_room_id_fkey"
            columns: ["room_id"]
            isOneToOne: false
            referencedRelation: "raid_rooms"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "raid_stars_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      raid_weekly_wins: {
        Row: {
          coins: number
          created_at: string
          room_id: string
          user_id: string
          week: string
        }
        Insert: {
          coins: number
          created_at?: string
          room_id: string
          user_id: string
          week: string
        }
        Update: {
          coins?: number
          created_at?: string
          room_id?: string
          user_id?: string
          week?: string
        }
        Relationships: [
          {
            foreignKeyName: "raid_weekly_wins_room_id_fkey"
            columns: ["room_id"]
            isOneToOne: false
            referencedRelation: "raid_rooms"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "raid_weekly_wins_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      raid_weeks: {
        Row: {
          boss_id: string
          chosen_by: string | null
          created_at: string
          week: string
        }
        Insert: {
          boss_id: string
          chosen_by?: string | null
          created_at?: string
          week: string
        }
        Update: {
          boss_id?: string
          chosen_by?: string | null
          created_at?: string
          week?: string
        }
        Relationships: [
          {
            foreignKeyName: "raid_weeks_boss_id_fkey"
            columns: ["boss_id"]
            isOneToOne: false
            referencedRelation: "boss_definitions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "raid_weeks_chosen_by_fkey"
            columns: ["chosen_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      ranked_ghost_turns: {
        Row: {
          match_id: string
          ready_at: string
          round: number
        }
        Insert: {
          match_id: string
          ready_at: string
          round: number
        }
        Update: {
          match_id?: string
          ready_at?: string
          round?: number
        }
        Relationships: [
          {
            foreignKeyName: "ranked_ghost_turns_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "ranked_matches"
            referencedColumns: ["match_id"]
          },
        ]
      }
      ranked_ghosts: {
        Row: {
          avatar_definition_id: string | null
          created_at: string
          fama: number
          id: string
          level: number
          matches: number
          title: string | null
          username: string
        }
        Insert: {
          avatar_definition_id?: string | null
          created_at?: string
          fama?: number
          id?: string
          level: number
          matches?: number
          title?: string | null
          username: string
        }
        Update: {
          avatar_definition_id?: string | null
          created_at?: string
          fama?: number
          id?: string
          level?: number
          matches?: number
          title?: string | null
          username?: string
        }
        Relationships: [
          {
            foreignKeyName: "ranked_ghosts_avatar_definition_id_fkey"
            columns: ["avatar_definition_id"]
            isOneToOne: false
            referencedRelation: "card_catalog"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ranked_ghosts_avatar_definition_id_fkey"
            columns: ["avatar_definition_id"]
            isOneToOne: false
            referencedRelation: "card_definitions"
            referencedColumns: ["id"]
          },
        ]
      }
      ranked_ledger: {
        Row: {
          created_at: string
          delta: number
          fama_after: number
          format: string | null
          id: number
          match_id: string | null
          opponent_id: string | null
          outcome: string | null
          reason: string
          season: string
          user_id: string
        }
        Insert: {
          created_at?: string
          delta: number
          fama_after: number
          format?: string | null
          id?: never
          match_id?: string | null
          opponent_id?: string | null
          outcome?: string | null
          reason: string
          season: string
          user_id: string
        }
        Update: {
          created_at?: string
          delta?: number
          fama_after?: number
          format?: string | null
          id?: never
          match_id?: string | null
          opponent_id?: string | null
          outcome?: string | null
          reason?: string
          season?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ranked_ledger_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "matches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ranked_ledger_opponent_id_fkey"
            columns: ["opponent_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ranked_ledger_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      ranked_matches: {
        Row: {
          delta_a: number | null
          delta_b: number | null
          fama_a: number
          fama_b: number
          ghost_difficulty: string | null
          ghost_id: string | null
          match_id: string
        }
        Insert: {
          delta_a?: number | null
          delta_b?: number | null
          fama_a: number
          fama_b: number
          ghost_difficulty?: string | null
          ghost_id?: string | null
          match_id: string
        }
        Update: {
          delta_a?: number | null
          delta_b?: number | null
          fama_a?: number
          fama_b?: number
          ghost_difficulty?: string | null
          ghost_id?: string | null
          match_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ranked_matches_ghost_id_fkey"
            columns: ["ghost_id"]
            isOneToOne: false
            referencedRelation: "ranked_ghosts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ranked_matches_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: true
            referencedRelation: "matches"
            referencedColumns: ["id"]
          },
        ]
      }
      ranked_players: {
        Row: {
          best_fama: number
          draws: number
          fama: number
          losses: number
          season: string
          streak: number
          updated_at: string
          user_id: string
          wins: number
        }
        Insert: {
          best_fama?: number
          draws?: number
          fama?: number
          losses?: number
          season: string
          streak?: number
          updated_at?: string
          user_id: string
          wins?: number
        }
        Update: {
          best_fama?: number
          draws?: number
          fama?: number
          losses?: number
          season?: string
          streak?: number
          updated_at?: string
          user_id?: string
          wins?: number
        }
        Relationships: [
          {
            foreignKeyName: "ranked_players_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      ranked_season_results: {
        Row: {
          claimed_at: string | null
          coins: number
          fama: number
          id: string
          league: string
          matches: number
          opening_ids: string[]
          packs: number
          place: number
          season: string
          title: string | null
          user_id: string
          wins: number
        }
        Insert: {
          claimed_at?: string | null
          coins?: number
          fama: number
          id?: string
          league: string
          matches: number
          opening_ids?: string[]
          packs?: number
          place: number
          season: string
          title?: string | null
          user_id: string
          wins: number
        }
        Update: {
          claimed_at?: string | null
          coins?: number
          fama?: number
          id?: string
          league?: string
          matches?: number
          opening_ids?: string[]
          packs?: number
          place?: number
          season?: string
          title?: string | null
          user_id?: string
          wins?: number
        }
        Relationships: [
          {
            foreignKeyName: "ranked_season_results_season_fkey"
            columns: ["season"]
            isOneToOne: false
            referencedRelation: "ranked_seasons"
            referencedColumns: ["season"]
          },
          {
            foreignKeyName: "ranked_season_results_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      ranked_seasons: {
        Row: {
          closed_at: string
          season: string
        }
        Insert: {
          closed_at?: string
          season: string
        }
        Update: {
          closed_at?: string
          season?: string
        }
        Relationships: []
      }
      rarity_definitions: {
        Row: {
          ability_budget: number
          code: string
          color: string
          drop_weight: number
          duplicate_coin_value: number
          name: string
          rank: number
          variant_shard_value: number
        }
        Insert: {
          ability_budget: number
          code: string
          color: string
          drop_weight: number
          duplicate_coin_value?: number
          name: string
          rank: number
          variant_shard_value?: number
        }
        Update: {
          ability_budget?: number
          code?: string
          color?: string
          drop_weight?: number
          duplicate_coin_value?: number
          name?: string
          rank?: number
          variant_shard_value?: number
        }
        Relationships: []
      }
      round_plays: {
        Row: {
          auto_played: boolean
          base_score: number
          bonus: number
          card_instance_id: string | null
          cell_x: number | null
          cell_y: number | null
          created_at: string
          definition_id: string
          front_slot: number | null
          highest_value: number
          match_id: string
          parts: Json | null
          points: number | null
          required: number | null
          rotation: number | null
          round: number
          score: number
          side: string
        }
        Insert: {
          auto_played?: boolean
          base_score: number
          bonus: number
          card_instance_id?: string | null
          cell_x?: number | null
          cell_y?: number | null
          created_at?: string
          definition_id: string
          front_slot?: number | null
          highest_value: number
          match_id: string
          parts?: Json | null
          points?: number | null
          required?: number | null
          rotation?: number | null
          round: number
          score: number
          side: string
        }
        Update: {
          auto_played?: boolean
          base_score?: number
          bonus?: number
          card_instance_id?: string | null
          cell_x?: number | null
          cell_y?: number | null
          created_at?: string
          definition_id?: string
          front_slot?: number | null
          highest_value?: number
          match_id?: string
          parts?: Json | null
          points?: number | null
          required?: number | null
          rotation?: number | null
          round?: number
          score?: number
          side?: string
        }
        Relationships: [
          {
            foreignKeyName: "round_plays_card_instance_id_fkey"
            columns: ["card_instance_id"]
            isOneToOne: false
            referencedRelation: "card_instances"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "round_plays_definition_id_fkey"
            columns: ["definition_id"]
            isOneToOne: false
            referencedRelation: "card_catalog"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "round_plays_definition_id_fkey"
            columns: ["definition_id"]
            isOneToOne: false
            referencedRelation: "card_definitions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "round_plays_match_id_round_fkey"
            columns: ["match_id", "round"]
            isOneToOne: false
            referencedRelation: "match_rounds"
            referencedColumns: ["match_id", "round"]
          },
        ]
      }
      shard_ledger: {
        Row: {
          amount: number
          created_at: string
          id: number
          reason: string
          ref_id: string | null
          user_id: string
        }
        Insert: {
          amount: number
          created_at?: string
          id?: never
          reason: string
          ref_id?: string | null
          user_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          id?: never
          reason?: string
          ref_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "shard_ledger_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      special_pack_cards: {
        Row: {
          definition_id: string
          pack_id: string
          percent: number | null
        }
        Insert: {
          definition_id: string
          pack_id: string
          percent?: number | null
        }
        Update: {
          definition_id?: string
          pack_id?: string
          percent?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "special_pack_cards_definition_id_fkey"
            columns: ["definition_id"]
            isOneToOne: false
            referencedRelation: "card_catalog"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "special_pack_cards_definition_id_fkey"
            columns: ["definition_id"]
            isOneToOne: false
            referencedRelation: "card_definitions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "special_pack_cards_pack_id_fkey"
            columns: ["pack_id"]
            isOneToOne: false
            referencedRelation: "special_packs"
            referencedColumns: ["id"]
          },
        ]
      }
      special_pack_rarities: {
        Row: {
          pack_id: string
          percent: number
          rarity_code: string
        }
        Insert: {
          pack_id: string
          percent: number
          rarity_code: string
        }
        Update: {
          pack_id?: string
          percent?: number
          rarity_code?: string
        }
        Relationships: [
          {
            foreignKeyName: "special_pack_rarities_pack_id_fkey"
            columns: ["pack_id"]
            isOneToOne: false
            referencedRelation: "special_packs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "special_pack_rarities_rarity_code_fkey"
            columns: ["rarity_code"]
            isOneToOne: false
            referencedRelation: "card_catalog"
            referencedColumns: ["rarity_code"]
          },
          {
            foreignKeyName: "special_pack_rarities_rarity_code_fkey"
            columns: ["rarity_code"]
            isOneToOne: false
            referencedRelation: "rarity_definitions"
            referencedColumns: ["code"]
          },
        ]
      }
      special_packs: {
        Row: {
          cards_per_pack: number
          color: string
          created_at: string
          created_by: string | null
          description: string
          ends_at: string | null
          guaranteed_min_rarity_rank: number | null
          id: string
          is_active: boolean
          name: string
          odds_mode: string
          prefer_new_variants: boolean
          price: number
          starts_at: string | null
          updated_at: string
          variant_chance_percent: number
          variant_styles: string[]
          variants_only: boolean
          version: number
        }
        Insert: {
          cards_per_pack: number
          color: string
          created_at?: string
          created_by?: string | null
          description?: string
          ends_at?: string | null
          guaranteed_min_rarity_rank?: number | null
          id?: string
          is_active?: boolean
          name: string
          odds_mode: string
          prefer_new_variants?: boolean
          price: number
          starts_at?: string | null
          updated_at?: string
          variant_chance_percent: number
          variant_styles?: string[]
          variants_only?: boolean
          version?: number
        }
        Update: {
          cards_per_pack?: number
          color?: string
          created_at?: string
          created_by?: string | null
          description?: string
          ends_at?: string | null
          guaranteed_min_rarity_rank?: number | null
          id?: string
          is_active?: boolean
          name?: string
          odds_mode?: string
          prefer_new_variants?: boolean
          price?: number
          starts_at?: string | null
          updated_at?: string
          variant_chance_percent?: number
          variant_styles?: string[]
          variants_only?: boolean
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "special_packs_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      spy_reveals: {
        Row: {
          definition_id: string
          match_id: string
          round: number
          side: string
        }
        Insert: {
          definition_id: string
          match_id: string
          round: number
          side: string
        }
        Update: {
          definition_id?: string
          match_id?: string
          round?: number
          side?: string
        }
        Relationships: [
          {
            foreignKeyName: "spy_reveals_definition_id_fkey"
            columns: ["definition_id"]
            isOneToOne: false
            referencedRelation: "card_catalog"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "spy_reveals_definition_id_fkey"
            columns: ["definition_id"]
            isOneToOne: false
            referencedRelation: "card_definitions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "spy_reveals_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "matches"
            referencedColumns: ["id"]
          },
        ]
      }
      story_chapters: {
        Row: {
          chapter: number
          intro: string
          number: number
          outro: string | null
          season: number
          title: string
        }
        Insert: {
          chapter: number
          intro: string
          number: number
          outro?: string | null
          season: number
          title: string
        }
        Update: {
          chapter?: number
          intro?: string
          number?: number
          outro?: string | null
          season?: number
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "story_chapters_season_fkey"
            columns: ["season"]
            isOneToOne: false
            referencedRelation: "story_seasons"
            referencedColumns: ["season"]
          },
        ]
      }
      story_match_terms: {
        Row: {
          match_id: string
          reward_coins: number
          star_coins: number
          star_rarities: string[]
          star_traits: string[]
        }
        Insert: {
          match_id: string
          reward_coins: number
          star_coins: number
          star_rarities: string[]
          star_traits: string[]
        }
        Update: {
          match_id?: string
          reward_coins?: number
          star_coins?: number
          star_rarities?: string[]
          star_traits?: string[]
        }
        Relationships: [
          {
            foreignKeyName: "story_match_terms_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: true
            referencedRelation: "matches"
            referencedColumns: ["id"]
          },
        ]
      }
      story_missions: {
        Row: {
          bot_definition_ids: string[]
          bot_difficulty: string
          chapter: number
          code: string
          id: string
          intro: string
          opponent: string
          ord: number
          reward_coins: number
          reward_definition_id: string | null
          star_coins: number
          star_rarities: string[]
          star_traits: string[]
          threat_ids: string[]
          threat_modifiers: Json
          title: string
        }
        Insert: {
          bot_definition_ids: string[]
          bot_difficulty: string
          chapter: number
          code: string
          id?: string
          intro: string
          opponent: string
          ord: number
          reward_coins: number
          reward_definition_id?: string | null
          star_coins: number
          star_rarities: string[]
          star_traits: string[]
          threat_ids: string[]
          threat_modifiers: Json
          title: string
        }
        Update: {
          bot_definition_ids?: string[]
          bot_difficulty?: string
          chapter?: number
          code?: string
          id?: string
          intro?: string
          opponent?: string
          ord?: number
          reward_coins?: number
          reward_definition_id?: string | null
          star_coins?: number
          star_rarities?: string[]
          star_traits?: string[]
          threat_ids?: string[]
          threat_modifiers?: Json
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "story_missions_chapter_fkey"
            columns: ["chapter"]
            isOneToOne: false
            referencedRelation: "story_chapters"
            referencedColumns: ["chapter"]
          },
          {
            foreignKeyName: "story_missions_reward_definition_id_fkey"
            columns: ["reward_definition_id"]
            isOneToOne: false
            referencedRelation: "card_catalog"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "story_missions_reward_definition_id_fkey"
            columns: ["reward_definition_id"]
            isOneToOne: false
            referencedRelation: "card_definitions"
            referencedColumns: ["id"]
          },
        ]
      }
      story_progress: {
        Row: {
          card_instance_id: string | null
          completed_at: string
          match_id: string
          mission_id: string
          user_id: string
        }
        Insert: {
          card_instance_id?: string | null
          completed_at?: string
          match_id: string
          mission_id: string
          user_id: string
        }
        Update: {
          card_instance_id?: string | null
          completed_at?: string
          match_id?: string
          mission_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "story_progress_card_instance_id_fkey"
            columns: ["card_instance_id"]
            isOneToOne: false
            referencedRelation: "card_instances"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "story_progress_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "matches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "story_progress_mission_id_fkey"
            columns: ["mission_id"]
            isOneToOne: false
            referencedRelation: "story_missions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "story_progress_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      story_seasons: {
        Row: {
          ending: string
          season: number
          title: string
        }
        Insert: {
          ending: string
          season: number
          title: string
        }
        Update: {
          ending?: string
          season?: number
          title?: string
        }
        Relationships: []
      }
      story_stars: {
        Row: {
          coins: number
          earned_at: string
          match_id: string
          mission_id: string
          star: string
          user_id: string
        }
        Insert: {
          coins: number
          earned_at?: string
          match_id: string
          mission_id: string
          star: string
          user_id: string
        }
        Update: {
          coins?: number
          earned_at?: string
          match_id?: string
          mission_id?: string
          star?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "story_stars_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "matches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "story_stars_mission_id_fkey"
            columns: ["mission_id"]
            isOneToOne: false
            referencedRelation: "story_missions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "story_stars_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      threat_definitions: {
        Row: {
          art_url: string | null
          code: string
          created_at: string
          district: string | null
          emergency_target: number | null
          flavor: string
          id: string
          is_active: boolean
          level: number
          modifier_code: string | null
          modifier_params: Json
          name: string
          rarity_code: string | null
          region: string
          required_abilities: string[]
          updated_at: string
        }
        Insert: {
          art_url?: string | null
          code: string
          created_at?: string
          district?: string | null
          emergency_target?: number | null
          flavor?: string
          id?: string
          is_active?: boolean
          level: number
          modifier_code?: string | null
          modifier_params?: Json
          name: string
          rarity_code?: string | null
          region?: string
          required_abilities: string[]
          updated_at?: string
        }
        Update: {
          art_url?: string | null
          code?: string
          created_at?: string
          district?: string | null
          emergency_target?: number | null
          flavor?: string
          id?: string
          is_active?: boolean
          level?: number
          modifier_code?: string | null
          modifier_params?: Json
          name?: string
          rarity_code?: string | null
          region?: string
          required_abilities?: string[]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "threat_definitions_rarity_code_fkey"
            columns: ["rarity_code"]
            isOneToOne: false
            referencedRelation: "threat_rarities"
            referencedColumns: ["code"]
          },
        ]
      }
      threat_rarities: {
        Row: {
          code: string
          color: string
          name: string
          one_in: number
          rank: number
          updated_at: string
        }
        Insert: {
          code: string
          color: string
          name: string
          one_in: number
          rank: number
          updated_at?: string
        }
        Update: {
          code?: string
          color?: string
          name?: string
          one_in?: number
          rank?: number
          updated_at?: string
        }
        Relationships: []
      }
      threat_sightings: {
        Row: {
          first_seen_at: string
          last_seen_at: string
          threat_id: string
          times: number
          user_id: string
        }
        Insert: {
          first_seen_at?: string
          last_seen_at?: string
          threat_id: string
          times?: number
          user_id: string
        }
        Update: {
          first_seen_at?: string
          last_seen_at?: string
          threat_id?: string
          times?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "threat_sightings_threat_id_fkey"
            columns: ["threat_id"]
            isOneToOne: false
            referencedRelation: "threat_definitions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "threat_sightings_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      trait_categories: {
        Row: {
          code: string
          name: string
          sort_order: number
        }
        Insert: {
          code: string
          name: string
          sort_order: number
        }
        Update: {
          code?: string
          name?: string
          sort_order?: number
        }
        Relationships: []
      }
      traits: {
        Row: {
          category_code: string
          code: string
          description: string
          name: string
          sort_order: number
        }
        Insert: {
          category_code: string
          code: string
          description: string
          name: string
          sort_order: number
        }
        Update: {
          category_code?: string
          code?: string
          description?: string
          name?: string
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "traits_category_code_fkey"
            columns: ["category_code"]
            isOneToOne: false
            referencedRelation: "trait_categories"
            referencedColumns: ["code"]
          },
        ]
      }
    }
    Views: {
      card_catalog: {
        Row: {
          art_url: string | null
          code: string | null
          duplicate_coin_value: number | null
          faction: string | null
          flavor: string | null
          id: string | null
          in_packs: boolean | null
          name: string | null
          power_name: string | null
          power_text: string | null
          rarity_code: string | null
          rarity_color: string | null
          rarity_name: string | null
          rarity_rank: number | null
          stats: Json | null
          unlock_level: number | null
          variant_count: number | null
        }
        Relationships: []
      }
    }
    Functions: {
      achievement_available: {
        Args: {
          p_achievement: Database["public"]["Tables"]["achievements"]["Row"]
        }
        Returns: boolean
      }
      achievement_from_draft: {
        Args: { p_draft: Json }
        Returns: {
          available_until: string | null
          card_definition_ids: string[]
          card_variant_ids: string[]
          coins: number
          counts_from: string | null
          created_at: string
          description: string
          hint: string | null
          id: string
          is_active: boolean
          metric: string
          name: string
          packs: number
          params: Json
          position: number
          random_variants: Json | null
          shards: number
          target: number
          tier: string
          title: string | null
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "achievements"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      achievement_match_fits: {
        Args: {
          p_match: Database["public"]["Tables"]["matches"]["Row"]
          p_params: Json
          p_side: string
        }
        Returns: boolean
      }
      achievement_params_valid: {
        Args: { p_metric: string; p_params: Json }
        Returns: boolean
      }
      achievement_progress: {
        Args: {
          p_metric: string
          p_params: Json
          p_since: string
          p_user: string
        }
        Returns: number
      }
      achievements_payload: { Args: { p_user: string }; Returns: Json }
      add_daily_objective_progress: {
        Args: { p_amount: number; p_objective_id: string }
        Returns: undefined
      }
      add_player_notification: {
        Args: {
          p_body: string
          p_data: Json
          p_kind: string
          p_title: string
          p_user: string
        }
        Returns: string
      }
      admin_achievements_payload: { Args: never; Returns: Json }
      admin_bonus_codes_payload: { Args: never; Returns: Json }
      admin_boss_table_payload: { Args: never; Returns: Json }
      admin_bosses_payload: { Args: never; Returns: Json }
      admin_card_sets_payload: { Args: never; Returns: Json }
      admin_challenges_payload: { Args: never; Returns: Json }
      admin_chronicles_payload: { Args: never; Returns: Json }
      admin_combat_kits: { Args: never; Returns: Json }
      admin_coop_payload: { Args: never; Returns: Json }
      admin_create_bonus_code: {
        Args: {
          p_card_codes?: string[]
          p_code: string
          p_coins?: number
          p_expires_on?: string
          p_max_uses?: number
          p_note?: string
          p_packs?: number
          p_random_variants?: Json
          p_shards?: number
        }
        Returns: Json
      }
      admin_daily_objectives_payload: { Args: never; Returns: Json }
      admin_delete_achievement: { Args: { p_id: string }; Returns: Json }
      admin_delete_boss: { Args: { p_code: string }; Returns: Json }
      admin_delete_challenge: { Args: { p_id: string }; Returns: Json }
      admin_delete_chronicle: { Args: { p_id: string }; Returns: Json }
      admin_delete_combat_kit: {
        Args: { p_definition: string }
        Returns: boolean
      }
      admin_delete_coop_operation: { Args: { p_code: string }; Returns: Json }
      admin_delete_daily_objective: { Args: { p_code: string }; Returns: Json }
      admin_delete_event: { Args: { p_id: string }; Returns: Json }
      admin_delete_special_pack: { Args: { p_id: string }; Returns: Json }
      admin_events_payload: { Args: never; Returns: Json }
      admin_get_boss_table: { Args: never; Returns: Json }
      admin_get_bosses: { Args: never; Returns: Json }
      admin_get_coop: { Args: never; Returns: Json }
      admin_get_shard_settings: { Args: never; Returns: Json }
      admin_get_story: { Args: never; Returns: Json }
      admin_grant_achievement: {
        Args: { p_id: string; p_username: string }
        Returns: Json
      }
      admin_list_achievements: { Args: never; Returns: Json }
      admin_list_bonus_codes: { Args: never; Returns: Json }
      admin_list_card_sets: { Args: never; Returns: Json }
      admin_list_challenges: { Args: never; Returns: Json }
      admin_list_chronicles: { Args: never; Returns: Json }
      admin_list_daily_objectives: { Args: never; Returns: Json }
      admin_list_events: { Args: never; Returns: Json }
      admin_list_pack_cards: { Args: never; Returns: Json }
      admin_list_special_packs: { Args: never; Returns: Json }
      admin_list_threats: { Args: never; Returns: Json }
      admin_pack_cards_payload: { Args: never; Returns: Json }
      admin_preview_achievement: { Args: { p_draft: Json }; Returns: Json }
      admin_preview_challenge: {
        Args: { p_emergency_threats?: number; p_format: string; p_rules: Json }
        Returns: Json
      }
      admin_rename_card_set: {
        Args: { p_code: string; p_name: string }
        Returns: Json
      }
      admin_reorder_achievements: { Args: { p_ids: string[] }; Returns: Json }
      admin_save_achievement: {
        Args: { p_draft: Json; p_id: string }
        Returns: Json
      }
      admin_save_boss: { Args: { p_boss: Json }; Returns: Json }
      admin_save_boss_table: {
        Args: {
          p_base_value: number
          p_hot_fronts: number
          p_hot_growth: number
          p_hot_value: number
        }
        Returns: Json
      }
      admin_save_challenge: {
        Args: {
          p_bot_difficulties: string[]
          p_bot_follows_rules: boolean
          p_color: string
          p_daily_limit?: number
          p_description: string
          p_emergency_threats?: number
          p_ends_at: string
          p_event_id?: string
          p_event_points?: Json
          p_format: string
          p_id?: string
          p_leaderboard?: boolean
          p_match_rules?: Json
          p_min_level?: number
          p_online?: boolean
          p_quadrant_seal_target?: number
          p_rules: Json
          p_starts_at: string
          p_supplied_team?: string[]
          p_tiers?: Json
          p_title: string
        }
        Returns: Json
      }
      admin_save_chronicle: {
        Args: { p_data: Json; p_id: string }
        Returns: Json
      }
      admin_save_combat_kit: {
        Args: { p_definition: string; p_kit: Json }
        Returns: number
      }
      admin_save_combat_unlock: {
        Args: {
          p_basis: string
          p_count: number
          p_mode: string
          p_since: string
        }
        Returns: Json
      }
      admin_save_coop_chapter: {
        Args: {
          p_chapter: number
          p_intro: string
          p_outro: string
          p_title: string
        }
        Returns: Json
      }
      admin_save_coop_operation: { Args: { p_operation: Json }; Returns: Json }
      admin_save_daily_objective: {
        Args: {
          p_card_codes?: string[]
          p_code: string
          p_coins: number
          p_difficulty: string
          p_metric: string
          p_packs: number
          p_params: Json
          p_random_variants?: Json
          p_shards?: number
          p_target: number
          p_title: string
        }
        Returns: Json
      }
      admin_save_event: {
        Args: {
          p_daily_cap?: number
          p_description: string
          p_ends_at: string
          p_factions?: string[]
          p_id?: string
          p_points: Json
          p_quadrant_seal_target?: number
          p_rarities?: string[]
          p_starts_at: string
          p_tiers: Json
          p_title: string
          p_traits?: string[]
          p_variant_bonus_percent?: number
          p_variant_chance_percent?: number
        }
        Returns: Json
      }
      admin_save_match_rewards: {
        Args: { p_rules: Json; p_settings: Json }
        Returns: Json
      }
      admin_save_mode_availability: {
        Args: {
          p_ends_at?: string
          p_key: string
          p_label?: string
          p_starts_at?: string
          p_state: string
        }
        Returns: Json
      }
      admin_save_shard_settings: {
        Args: { p_costs: Json; p_values: Json }
        Returns: Json
      }
      admin_save_special_pack: {
        Args: {
          p_cards: Json
          p_cards_per_pack: number
          p_color: string
          p_description: string
          p_ends_at?: string
          p_guaranteed_min_rarity_rank?: number
          p_id?: string
          p_name: string
          p_odds_mode: string
          p_prefer_new_variants?: boolean
          p_price: number
          p_rarities?: Json
          p_starts_at?: string
          p_variant_chance_percent: number
          p_variant_styles?: string[]
          p_variants_only?: boolean
        }
        Returns: Json
      }
      admin_save_story_chapter: {
        Args: {
          p_chapter: number
          p_intro: string
          p_outro: string
          p_title: string
        }
        Returns: Json
      }
      admin_save_story_mission: {
        Args: {
          p_code: string
          p_intro: string
          p_opponent: string
          p_reward_coins: number
          p_star_coins: number
          p_star_rarities: string[]
          p_star_traits: string[]
          p_title: string
        }
        Returns: Json
      }
      admin_save_story_season: {
        Args: { p_ending: string; p_season: number; p_title: string }
        Returns: Json
      }
      admin_set_achievement_active: {
        Args: { p_id: string; p_is_active: boolean }
        Returns: Json
      }
      admin_set_bonus_code_active: {
        Args: { p_id: string; p_is_active: boolean }
        Returns: Json
      }
      admin_set_cards_in_packs: {
        Args: { p_card_codes: string[]; p_in_packs: boolean }
        Returns: Json
      }
      admin_set_challenge_active: {
        Args: { p_active: boolean; p_id: string }
        Returns: Json
      }
      admin_set_chronicle_active: {
        Args: { p_active: boolean; p_id: string }
        Returns: Json
      }
      admin_set_daily_objective_active: {
        Args: { p_code: string; p_is_active: boolean }
        Returns: Json
      }
      admin_set_event_active: {
        Args: { p_active: boolean; p_id: string }
        Returns: Json
      }
      admin_set_raid_community: {
        Args: {
          p_coins: number
          p_event: string
          p_packs: number
          p_shards: number
          p_vita: number
        }
        Returns: Json
      }
      admin_set_raid_week: {
        Args: { p_boss: string; p_week: string }
        Returns: Json
      }
      admin_set_special_pack_active: {
        Args: { p_active: boolean; p_id: string }
        Returns: Json
      }
      admin_set_threat_district: {
        Args: { p_code: string; p_district: string }
        Returns: undefined
      }
      admin_special_packs_payload: { Args: never; Returns: Json }
      admin_story_payload: { Args: never; Returns: Json }
      admin_threat_districts: { Args: never; Returns: Json }
      admin_update_threat: {
        Args: {
          p_code: string
          p_emergency_target: number
          p_flavor: string
          p_is_active: boolean
          p_modifier_code: string
          p_modifier_params: Json
          p_name: string
          p_rarity_code: string
        }
        Returns: undefined
      }
      admin_update_threat_rarity: {
        Args: {
          p_code: string
          p_color: string
          p_name: string
          p_one_in: number
        }
        Returns: undefined
      }
      advance_daily_objectives: {
        Args: { p_amount?: number; p_metric: string; p_user: string }
        Returns: undefined
      }
      apply_cosmetic: {
        Args: { p_code: string; p_definition_id: string }
        Returns: Json
      }
      assert_modes_open: { Args: { p_keys: string[] }; Returns: undefined }
      award_chronicle_points: {
        Args: {
          p_opponent: string
          p_plays: number
          p_ref: string
          p_round: number
          p_source: string
          p_user: string
          p_wins: number
        }
        Returns: number
      }
      award_event_points: {
        Args: {
          p_kind: string
          p_opponent: string
          p_outcome: string
          p_ref_id: string
          p_round: number
          p_started_at: string
          p_user: string
        }
        Returns: number
      }
      bootstrap_player: {
        Args: never
        Returns: {
          avatar_definition_id: string | null
          avatar_url: string | null
          avatar_variant_id: string | null
          best_streak: number
          bot_draws: number
          bot_losses: number
          bot_wins: number
          cards_conquered: number
          cards_lost: number
          conquest_unlocked: boolean
          created_at: string
          current_streak: number
          draws: number
          id: string
          level: number
          losses: number
          matches_played: number
          starter_granted_at: string | null
          title: string | null
          updated_at: string
          username: string
          wins: number
          xp: number
        }
        SetofOptions: {
          from: "*"
          to: "profiles"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      boss_is_playable: { Args: { p_boss_id: string }; Returns: boolean }
      boss_state_payload: {
        Args: { p_match_id: string; p_side: string }
        Returns: Json
      }
      break_variant_duplicates: {
        Args: { p_count?: number; p_variant_id: string }
        Returns: Json
      }
      busy_instance_ids: {
        Args: { p_user: string }
        Returns: {
          instance_id: string
        }[]
      }
      buy_chronicle_premium: { Args: never; Returns: Json }
      buy_pack: { Args: never; Returns: Json }
      buy_special_pack: {
        Args: { p_pack_id: string; p_version: number }
        Returns: Json
      }
      buy_with_shards: { Args: { p_item: string }; Returns: Json }
      cancel_lobby: { Args: never; Returns: undefined }
      card_admitted_by_event: {
        Args: {
          p_definition_id: string
          p_factions: string[]
          p_rarities: string[]
          p_traits: string[]
        }
        Returns: boolean
      }
      card_matches_traits: {
        Args: { p_definition_id: string; p_traits: string[] }
        Returns: boolean
      }
      card_payload:
        | { Args: { p_definition_id: string }; Returns: Json }
        | {
            Args: { p_definition_id: string; p_instance_id: string }
            Returns: Json
          }
      card_trait_codes: { Args: { p_definition_id: string }; Returns: Json }
      cards_lost_today: { Args: { p_user: string }; Returns: number }
      challenge_admits: {
        Args: { p_definition_id: string; p_rules: Json }
        Returns: boolean
      }
      challenge_admitted_counts: {
        Args: { p_rules: Json }
        Returns: {
          admitted: number
          with_variant: number
        }[]
      }
      challenge_bot_context: {
        Args: { p_challenge_id: string; p_difficulty: string; p_user: string }
        Returns: Json
      }
      challenge_cheapest_squad: {
        Args: { p_rules: Json; p_size: number }
        Returns: number
      }
      challenge_check_online: {
        Args: {
          p_challenge: Database["public"]["Tables"]["challenges"]["Row"]
          p_user: string
        }
        Returns: undefined
      }
      challenge_check_open: {
        Args: {
          p_challenge: Database["public"]["Tables"]["challenges"]["Row"]
          p_user: string
        }
        Returns: undefined
      }
      challenge_check_start: {
        Args: {
          p_challenge: Database["public"]["Tables"]["challenges"]["Row"]
          p_difficulty: string
          p_user: string
        }
        Returns: undefined
      }
      challenge_composition_possible: {
        Args: { p_rules: Json; p_size: number }
        Returns: boolean
      }
      challenge_composition_problem: {
        Args: { p_definition_ids: string[]; p_rules: Json }
        Returns: string
      }
      challenge_create_bot_match: {
        Args: {
          p_boss_values?: Json
          p_bot_definition_ids: string[]
          p_card_instance_ids: string[]
          p_challenge_id: string
          p_difficulty: string
          p_threat_ids?: string[]
          p_user: string
        }
        Returns: string
      }
      challenge_create_supplied_match: {
        Args: {
          p_bot_definition_ids: string[]
          p_challenge: Database["public"]["Tables"]["challenges"]["Row"]
          p_difficulty: string
          p_threat_ids: string[]
          p_user: string
        }
        Returns: string
      }
      challenge_emergency_config: {
        Args: { p_threats: number }
        Returns: string
      }
      challenge_emergency_ensure: {
        Args: { p_challenge_id: string; p_threat_ids: string[] }
        Returns: undefined
      }
      challenge_emergency_info: {
        Args: { p_challenge_id: string; p_user: string }
        Returns: Json
      }
      challenge_emergency_of: {
        Args: { p_challenge_id: string; p_user: string }
        Returns: {
          bot_difficulties: string[]
          bot_follows_rules: boolean
          color: string
          created_at: string
          created_by: string | null
          daily_limit: number | null
          description: string
          emergency_threats: number | null
          ends_at: string
          event_id: string | null
          event_points: Json | null
          format: string
          id: string
          is_active: boolean
          leaderboard: boolean
          match_rules: Json
          min_level: number | null
          online: boolean
          quadrant_seal_target: number | null
          rules: Json
          starts_at: string
          supplied_team: string[] | null
          title: string
          version: number
        }
        SetofOptions: {
          from: "*"
          to: "challenges"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      challenge_emergency_play_context: {
        Args: { p_challenge_id: string; p_user: string }
        Returns: Json
      }
      challenge_emergency_record_play: {
        Args: {
          p_base: number
          p_bonus: number
          p_card_instance_id: string
          p_challenge_id: string
          p_parts?: Json
          p_required: number
          p_round: number
          p_score: number
          p_user: string
        }
        Returns: Json
      }
      challenge_emergency_start: {
        Args: {
          p_card_instance_ids: string[]
          p_challenge_id: string
          p_user: string
        }
        Returns: string
      }
      challenge_emergency_state_payload: {
        Args: { p_challenge_id: string; p_user: string }
        Returns: Json
      }
      challenge_emergency_state_payload_foreseen: {
        Args: { p_challenge_id: string; p_user: string }
        Returns: Json
      }
      challenge_formats: { Args: never; Returns: string[] }
      challenge_ghost_wait: {
        Args: { p_since: string; p_user: string }
        Returns: string
      }
      challenge_insert_ghost_match: {
        Args: {
          p_boss_values: Json
          p_bot_definition_ids: string[]
          p_challenge: Database["public"]["Tables"]["challenges"]["Row"]
          p_difficulty: string
          p_team: string[]
          p_threat_ids: string[]
          p_user: string
        }
        Returns: string
      }
      challenge_insert_pvp_match: {
        Args: {
          p_boss_values: Json
          p_challenge: Database["public"]["Tables"]["challenges"]["Row"]
          p_definitions_a: string[]
          p_definitions_b: string[]
          p_player_a: string
          p_player_b: string
          p_team_a: string[]
          p_team_b: string[]
          p_threat_ids: string[]
        }
        Returns: string
      }
      challenge_modifier_entry: {
        Args: { p_code: string; p_level: number }
        Returns: Json
      }
      challenge_normalize_match_rules: {
        Args: { p_format: string; p_rules: Json }
        Returns: Json
      }
      challenge_normalize_rules: { Args: { p_rules: Json }; Returns: Json }
      challenge_online_context: {
        Args: { p_challenge_id: string; p_user: string }
        Returns: Json
      }
      challenge_payload: {
        Args: {
          p_challenge: Database["public"]["Tables"]["challenges"]["Row"]
          p_user: string
        }
        Returns: Json
      }
      challenge_plays_today: {
        Args: { p_challenge_id: string; p_user: string }
        Returns: number
      }
      challenge_queue_join: {
        Args: {
          p_boss_values?: Json
          p_bot_definition_ids?: string[]
          p_bot_difficulty?: string
          p_challenge_id: string
          p_team: string[]
          p_threat_ids?: string[]
          p_user: string
        }
        Returns: string
      }
      challenge_ranking: {
        Args: { p_challenge_id: string }
        Returns: {
          played: number
          players: number
          rank: number
          score: number
          user_id: string
          wins: number
        }[]
      }
      challenge_rule_list: {
        Args: { p_key: string; p_rules: Json }
        Returns: string[]
      }
      challenge_simulation_context: {
        Args: { p_rules: Json; p_supplied_codes?: string[] }
        Returns: Json
      }
      challenge_size: {
        Args: { p_emergency_threats: number; p_format: string }
        Returns: number
      }
      challenge_tag_match: {
        Args: {
          p_challenge: Database["public"]["Tables"]["challenges"]["Row"]
          p_match_id: string
        }
        Returns: undefined
      }
      challenge_team_problem: {
        Args: { p_format: string; p_instance_ids: string[]; p_rules: Json }
        Returns: string
      }
      challenge_tiers_payload: {
        Args: { p_challenge_id: string; p_user: string }
        Returns: Json
      }
      challenge_variant_counts: {
        Args: { p_rules: Json; p_variant_id: string }
        Returns: boolean
      }
      challenge_variants_needed: {
        Args: { p_rules: Json; p_size: number }
        Returns: number
      }
      challenge_wins: {
        Args: { p_challenge_id: string; p_user: string }
        Returns: number
      }
      check_achievements: {
        Args: { p_metrics?: string[]; p_notify?: boolean; p_user: string }
        Returns: number
      }
      check_conquest_team: {
        Args: { p_instance_ids: string[]; p_user: string }
        Returns: string[]
      }
      check_daily_objectives_enough: { Args: never; Returns: undefined }
      check_team: {
        Args: { p_instance_ids: string[]; p_user: string }
        Returns: string[]
      }
      check_team_of: {
        Args: { p_instance_ids: string[]; p_size: number; p_user: string }
        Returns: string[]
      }
      chronicle_card_payload: {
        Args: { p_definition_id: string; p_variant_id: string }
        Returns: Json
      }
      chronicle_next_payload: { Args: never; Returns: Json }
      chronicle_payload: {
        Args: { p_chronicle: string; p_user: string }
        Returns: Json
      }
      chronicle_pieces_valid: {
        Args: { p_count: number; p_pieces: Json }
        Returns: boolean
      }
      chronicle_reached: {
        Args: { p_chronicle: string; p_user: string }
        Returns: number
      }
      chronicle_reward_payload: {
        Args: { p_tier: Database["public"]["Tables"]["chronicle_tiers"]["Row"] }
        Returns: Json
      }
      chronicle_tier_count: { Args: { p_month: string }; Returns: number }
      chronicle_total: {
        Args: { p_chronicle: string; p_user: string }
        Returns: number
      }
      claim_achievement: { Args: { p_achievement_id: string }; Returns: Json }
      claim_combat_arena_prize: { Args: { p_season: string }; Returns: Json }
      claim_conquest_card: {
        Args: { p_card_instance_id: string; p_match_id: string }
        Returns: Json
      }
      claim_daily_objective: { Args: { p_objective_id: string }; Returns: Json }
      claim_daily_pack: { Args: never; Returns: Json }
      claim_emergency_prize: { Args: { p_prize_id: string }; Returns: Json }
      claim_emergency_week_prize: {
        Args: { p_prize_id: string }
        Returns: Json
      }
      claim_ranked_prize: { Args: { p_season: string }; Returns: Json }
      claim_victory: { Args: { p_match_id: string }; Returns: Json }
      classic_match_state_payload: {
        Args: { p_match_id: string; p_side: string }
        Returns: Json
      }
      close_abandoned_matches: { Args: { p_user: string }; Returns: undefined }
      coin_balance: { Args: { p_user: string }; Returns: number }
      collection_summary: {
        Args: { p_user: string }
        Returns: {
          convertible_copies: number
          copies: number
          definition_id: string
          locked_copies: number
          starter_copies: number
        }[]
      }
      combat_abandon: { Args: { p_battle: string }; Returns: boolean }
      combat_active: { Args: never; Returns: string }
      combat_arena_board_entry: {
        Args: {
          p_challenges: number
          p_place: number
          p_points: number
          p_user: string
          p_wins: number
        }
        Returns: Json
      }
      combat_arena_board_rows: {
        Args: { p_season: string }
        Returns: {
          challenges: number
          points: number
          reached_at: string
          user_id: string
          wins: number
        }[]
      }
      combat_arena_close_seasons: { Args: never; Returns: undefined }
      combat_arena_create: {
        Args: {
          p_auto: boolean
          p_card_instance_ids: string[]
          p_offer: number
          p_rules: Json
          p_seed: number
          p_setup: Json
          p_tactics: Json
          p_user: string
        }
        Returns: string
      }
      combat_arena_league_of: { Args: { p_points: number }; Returns: string }
      combat_arena_make_offers: { Args: { p_user: string }; Returns: Json }
      combat_arena_news: { Args: never; Returns: number }
      combat_arena_next_league_at: {
        Args: { p_points: number }
        Returns: number
      }
      combat_arena_nominal: {
        Args: { p_opponent_points: number; p_outcome: string; p_points: number }
        Returns: number
      }
      combat_arena_player_state: {
        Args: { p_user: string }
        Returns: {
          defenses_seen_at: string
          points: number
          season: string
          updated_at: string
          user_id: string
        }
        SetofOptions: {
          from: "*"
          to: "combat_arena_players"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      combat_arena_points: { Args: { p_user: string }; Returns: number }
      combat_arena_refresh: { Args: never; Returns: Json }
      combat_arena_reset: { Args: { p_points: number }; Returns: number }
      combat_arena_score: {
        Args: { p_battle: string; p_outcome: string }
        Returns: undefined
      }
      combat_arena_seen: { Args: never; Returns: undefined }
      combat_create: {
        Args: {
          p_auto: boolean
          p_card_instance_ids: string[]
          p_rules: Json
          p_seed: number
          p_setup: Json
          p_tactics: Json
          p_user: string
        }
        Returns: string
      }
      combat_defense_ok: { Args: { p_user: string }; Returns: boolean }
      combat_defense_save: {
        Args: { p_card_instance_ids: string[]; p_tactics: Json; p_user: string }
        Returns: Json
      }
      combat_give_up: { Args: { p_battle: string }; Returns: boolean }
      combat_kit_unlocked: {
        Args: { p_definition: string; p_user: string }
        Returns: boolean
      }
      combat_objective_available: {
        Args: { p_metric: string; p_user: string }
        Returns: boolean
      }
      combat_record: {
        Args: {
          p_actions: Json
          p_battle: string
          p_from: number
          p_result: Json
          p_user: string
        }
        Returns: Json
      }
      combat_unlock_counts: {
        Args: { p_user: string }
        Returns: {
          definition_id: string
          played: number
          wins: number
        }[]
      }
      combat_unlock_since: { Args: never; Returns: string }
      complete_achievement: {
        Args: {
          p_achievement: Database["public"]["Tables"]["achievements"]["Row"]
          p_granted: boolean
          p_user: string
        }
        Returns: boolean
      }
      config_int: { Args: { p_key: string }; Returns: number }
      config_text: { Args: { p_key: string }; Returns: string }
      conquest_pair_on_cooldown: {
        Args: { p_a: string; p_b: string }
        Returns: boolean
      }
      conquest_payload: {
        Args: { p_match_id: string; p_side: string }
        Returns: Json
      }
      convert_all_duplicates: { Args: never; Returns: Json }
      convert_definition_duplicates: {
        Args: { p_count: number; p_definition_id: string; p_user: string }
        Returns: Record<string, unknown>
      }
      convert_duplicates: {
        Args: { p_count?: number; p_definition_id: string }
        Returns: Json
      }
      coop_add_ally: { Args: { p_room: string }; Returns: undefined }
      coop_ally_squad: { Args: never; Returns: string[] }
      coop_close_stale: { Args: never; Returns: undefined }
      coop_create_room: { Args: { p_operation: string }; Returns: Json }
      coop_foreseen: { Args: { p_room: string }; Returns: Json }
      coop_join_room: { Args: { p_code: string }; Returns: Json }
      coop_leave_room: { Args: { p_room: string }; Returns: undefined }
      coop_member_key: {
        Args: { p_seat: number; p_user: string }
        Returns: string
      }
      coop_member_stars: {
        Args: { p_room: string; p_user: string }
        Returns: string[]
      }
      coop_notify: {
        Args: { p_kind: string; p_room: string }
        Returns: undefined
      }
      coop_open_room: { Args: { p_user: string }; Returns: string }
      coop_open_round: {
        Args: { p_room: string; p_round: number }
        Returns: undefined
      }
      coop_panic_limit: { Args: { p_players: number }; Returns: number }
      coop_place: {
        Args: {
          p_cards: Json
          p_ready: boolean
          p_room: string
          p_round: number
        }
        Returns: Json
      }
      coop_queue_join: {
        Args: { p_card_instance_ids: string[]; p_operation: string }
        Returns: Json
      }
      coop_queue_leave: { Args: never; Returns: undefined }
      coop_queue_match: { Args: { p_operation: string }; Returns: string }
      coop_queue_poll: { Args: never; Returns: Json }
      coop_queue_status: { Args: { p_user: string }; Returns: Json }
      coop_record_round: {
        Args: { p_record: Json; p_room: string; p_round: number }
        Returns: Json
      }
      coop_remove_ally: {
        Args: { p_room: string; p_seat: number }
        Returns: undefined
      }
      coop_round_context: {
        Args: { p_room: string; p_user: string }
        Returns: Json
      }
      coop_seat_ally: { Args: { p_room: string }; Returns: number }
      coop_set_ready: {
        Args: { p_ready: boolean; p_room: string }
        Returns: undefined
      }
      coop_set_squad: {
        Args: { p_card_instance_ids: string[]; p_room: string }
        Returns: undefined
      }
      coop_signal: {
        Args: { p_room: string; p_signal: string }
        Returns: undefined
      }
      coop_squad_definitions: {
        Args: { p_card_instance_ids: string[]; p_user: string }
        Returns: string[]
      }
      coop_star_rules_payload: {
        Args: {
          p_operation: Database["public"]["Tables"]["coop_operations"]["Row"]
        }
        Returns: Json
      }
      coop_start: { Args: { p_room: string }; Returns: undefined }
      coop_state: { Args: { p_room: string }; Returns: Json }
      coop_target: {
        Args: { p_boss: boolean; p_level: number }
        Returns: number
      }
      coop_threat_panic: {
        Args: { p_boss: boolean; p_level: number; p_reinforced: boolean }
        Returns: number
      }
      coop_threats_stopped: {
        Args: { p_room: string; p_user: string }
        Returns: {
          resolved_at: string
          room_id: string
          round: number
          slot: number
        }[]
      }
      coop_unlocked: {
        Args: { p_operation: string; p_user: string }
        Returns: boolean
      }
      cosmetics_payload: { Args: { p_user: string }; Returns: Json }
      create_bonus_code: {
        Args: {
          p_card_codes?: string[]
          p_code: string
          p_coins?: number
          p_expires_at?: string
          p_max_uses?: number
          p_note?: string
          p_packs?: number
          p_random_variants?: Json
          p_shards?: number
        }
        Returns: string
      }
      create_challenge_lobby: {
        Args: { p_card_instance_ids: string[]; p_challenge_id: string }
        Returns: Json
      }
      create_lobby: {
        Args: { p_card_instance_ids: string[]; p_format?: string }
        Returns: Json
      }
      create_pvp_match: {
        Args: {
          p_mode: string
          p_player_a: string
          p_player_b: string
          p_team_a: string[]
          p_team_b: string[]
          p_threat_ids: string[]
        }
        Returns: string
      }
      current_chronicle_id: { Args: { p_at?: string }; Returns: string }
      current_event_id: { Args: { p_at?: string }; Returns: string }
      daily_objective_card_fits: {
        Args: { p_faction: string; p_params: Json; p_rank: number }
        Returns: boolean
      }
      daily_objective_match_amount: {
        Args: {
          p_match: Database["public"]["Tables"]["matches"]["Row"]
          p_metric: string
          p_params: Json
          p_side: string
        }
        Returns: number
      }
      daily_objective_params_valid: {
        Args: { p_metric: string; p_params: Json }
        Returns: boolean
      }
      daily_objectives_payload: {
        Args: { p_day: string; p_user: string }
        Returns: Json
      }
      delayed_nullified: {
        Args: { p_match_id: string; p_round: number; p_side: string }
        Returns: boolean
      }
      delete_formation: { Args: { p_formation_id: string }; Returns: undefined }
      draw_daily_objective: {
        Args: {
          p_day: string
          p_difficulty: string
          p_slot: number
          p_user: string
        }
        Returns: string
      }
      draw_fixed_modifiers: {
        Args: { p_threat_ids: string[] }
        Returns: Json[]
      }
      draw_match_modifiers: { Args: { p_threat_ids: string[] }; Returns: Json }
      draw_pack_definitions: {
        Args: { p_count: number; p_guaranteed_min_rank: number }
        Returns: string[]
      }
      draw_quadrant_border_threats: { Args: never; Returns: Json }
      draw_rarity_rank: { Args: { p_min_rank: number }; Returns: number }
      draw_special_pack_card: {
        Args: { p_min_rank: number; p_pack_id: string }
        Returns: string
      }
      draw_special_pack_variant: {
        Args: {
          p_definition_id: string
          p_pack: Database["public"]["Tables"]["special_packs"]["Row"]
          p_user: string
        }
        Returns: string
      }
      draw_threat_modifiers: { Args: { p_levels: number[] }; Returns: Json }
      draw_threat_rule: {
        Args: { p_previous: string; p_threat_id: string }
        Returns: Json
      }
      draw_variant: { Args: { p_definition_id: string }; Returns: string }
      draw_variant_at: {
        Args: { p_chance_percent: number; p_definition_id: string }
        Returns: string
      }
      eligible_rarities: {
        Args: never
        Returns: {
          code: string
          color: string
          drop_weight: number
          name: string
          rank: number
        }[]
      }
      emergency_close_days: { Args: never; Returns: undefined }
      emergency_ensure_day: {
        Args: { p_threat_ids: string[] }
        Returns: undefined
      }
      emergency_lineups_payload: {
        Args: { p_day: string; p_viewer: string }
        Returns: Json
      }
      emergency_play_context: { Args: { p_user: string }; Returns: Json }
      emergency_prize_for: {
        Args: { p_rank: number }
        Returns: {
          coins: number
          packs: number
          shards: number
        }[]
      }
      emergency_prize_table: { Args: never; Returns: Json }
      emergency_record_play: {
        Args: {
          p_base: number
          p_bonus: number
          p_card_instance_id: string
          p_required: number
          p_round: number
          p_score: number
          p_user: string
        }
        Returns: undefined
      }
      emergency_record_play_state: {
        Args: {
          p_base: number
          p_bonus: number
          p_card_instance_id: string
          p_parts?: Json
          p_required: number
          p_round: number
          p_score: number
          p_user: string
        }
        Returns: Json
      }
      emergency_start: {
        Args: { p_card_instance_ids: string[]; p_user: string }
        Returns: string
      }
      emergency_state_payload: { Args: { p_user: string }; Returns: Json }
      emergency_state_payload_base: { Args: { p_user: string }; Returns: Json }
      emergency_state_payload_foreseen: {
        Args: { p_user: string }
        Returns: Json
      }
      emergency_week_close: { Args: never; Returns: undefined }
      emergency_week_current: { Args: never; Returns: string }
      emergency_week_ends_at: { Args: { p_week: string }; Returns: string }
      emergency_week_ensure: {
        Args: { p_threat_ids: string[] }
        Returns: undefined
      }
      emergency_week_lineups_payload: {
        Args: { p_viewer: string; p_week: string }
        Returns: Json
      }
      emergency_week_play_context: { Args: { p_user: string }; Returns: Json }
      emergency_week_prize_for: {
        Args: { p_rank: number }
        Returns: {
          coins: number
          packs: number
          shards: number
        }[]
      }
      emergency_week_prize_table: { Args: never; Returns: Json }
      emergency_week_ranking: {
        Args: { p_week: string }
        Returns: {
          passed: number
          players: number
          rank: number
          run_id: string
          total_score: number
          user_id: string
        }[]
      }
      emergency_week_record_play: {
        Args: {
          p_base: number
          p_bonus: number
          p_card_instance_id: string
          p_parts?: Json
          p_required: number
          p_round: number
          p_score: number
          p_user: string
        }
        Returns: Json
      }
      emergency_week_start: {
        Args: { p_card_instance_ids: string[]; p_user: string }
        Returns: string
      }
      emergency_week_state_payload: { Args: { p_user: string }; Returns: Json }
      emergency_week_state_payload_foreseen: {
        Args: { p_user: string }
        Returns: Json
      }
      end_notice_challenge: {
        Args: { p_challenge_id: string; p_user: string }
        Returns: Json
      }
      end_notice_emergency_week: {
        Args: { p_user: string; p_week: string }
        Returns: Json
      }
      end_notice_entry: {
        Args: {
          p_avatar_url: string
          p_is_me: boolean
          p_rank: number
          p_username: string
          p_value: number
          p_value2: number
        }
        Returns: Json
      }
      end_notice_event: {
        Args: { p_event_id: string; p_user: string }
        Returns: Json
      }
      end_notice_ranked_season: {
        Args: { p_season: string; p_user: string }
        Returns: Json
      }
      ensure_chronicle_card: {
        Args: { p_chronicle: string; p_user: string }
        Returns: string
      }
      ensure_daily_objectives: { Args: { p_user: string }; Returns: string }
      event_admits_everyone: {
        Args: { p_factions: string[]; p_rarities: string[]; p_traits: string[] }
        Returns: boolean
      }
      event_admitted_count: {
        Args: { p_factions: string[]; p_rarities: string[]; p_traits: string[] }
        Returns: number
      }
      event_admitted_description: {
        Args: { p_factions: string[]; p_rarities: string[]; p_traits: string[] }
        Returns: Json
      }
      event_leaderboard_allowed: {
        Args: { p_event_id: string; p_user: string }
        Returns: boolean
      }
      event_leaderboard_payload: {
        Args: { p_event_id: string; p_user: string }
        Returns: Json
      }
      event_payload: {
        Args: { p_event_id: string; p_user: string }
        Returns: Json
      }
      event_points_rules: { Args: { p_points: Json }; Returns: Json }
      event_ref_team: {
        Args: { p_ref_id: string; p_user: string }
        Returns: string[]
      }
      event_ref_team_variants: {
        Args: { p_ref_id: string; p_user: string }
        Returns: number
      }
      event_reward_cards: {
        Args: { p_card_codes: string[] }
        Returns: Record<string, unknown>
      }
      event_team_admitted:
        | {
            Args: { p_definition_ids: string[]; p_traits: string[] }
            Returns: boolean
          }
        | {
            Args: {
              p_definition_ids: string[]
              p_factions: string[]
              p_rarities: string[]
              p_traits: string[]
            }
            Returns: boolean
          }
      finish_match: {
        Args: { p_match_id: string; p_reason: string; p_result: string }
        Returns: undefined
      }
      fog_card: { Args: { p_play: Json }; Returns: Json }
      fog_hides: {
        Args: {
          p_match_id: string
          p_round: number
          p_rule_index: number
          p_side: string
        }
        Returns: boolean
      }
      forfeit_match: { Args: { p_match_id: string }; Returns: Json }
      game_day: { Args: { p_at?: string }; Returns: string }
      game_week: { Args: { p_day: string }; Returns: string }
      get_achievements: { Args: never; Returns: Json }
      get_active_match: { Args: never; Returns: Json }
      get_bestiary: { Args: never; Returns: Json }
      get_challenge_leaderboard: {
        Args: { p_challenge_id: string }
        Returns: Json
      }
      get_challenges: { Args: never; Returns: Json }
      get_chronicle: { Args: never; Returns: Json }
      get_chronicle_points_for: { Args: { p_ref_id: string }; Returns: Json }
      get_collection: {
        Args: never
        Returns: {
          convertible_copies: number
          copies: number
          definition_id: string
          locked_copies: number
          starter_copies: number
        }[]
      }
      get_combat_arena: { Args: never; Returns: Json }
      get_combat_arena_board: { Args: { p_season?: string }; Returns: Json }
      get_combat_unlocks: { Args: never; Returns: Json }
      get_conquest_history: { Args: never; Returns: Json }
      get_conquest_status: { Args: never; Returns: Json }
      get_coop: { Args: never; Returns: Json }
      get_cosmetics: { Args: never; Returns: Json }
      get_daily_objectives: { Args: never; Returns: Json }
      get_emergency_leaderboard: { Args: never; Returns: Json }
      get_emergency_lineups: { Args: never; Returns: Json }
      get_emergency_prizes: { Args: never; Returns: Json }
      get_emergency_week_leaderboard: { Args: never; Returns: Json }
      get_emergency_week_lineups: { Args: never; Returns: Json }
      get_emergency_week_prizes: { Args: never; Returns: Json }
      get_end_notices: { Args: never; Returns: Json }
      get_event: { Args: never; Returns: Json }
      get_event_leaderboard: { Args: { p_event_id?: string }; Returns: Json }
      get_event_points_for: { Args: { p_ref_id: string }; Returns: Json }
      get_leaderboard: {
        Args: { p_board: string; p_period: string }
        Returns: Json
      }
      get_leaderboard_titles: { Args: never; Returns: Json }
      get_lobby_challenge: { Args: { p_code: string }; Returns: string }
      get_lobby_format: { Args: { p_code: string }; Returns: string }
      get_match_history: { Args: { p_limit?: number }; Returns: Json }
      get_match_opponent_title: {
        Args: { p_match_id: string }
        Returns: string
      }
      get_match_reward: { Args: { p_match_id: string }; Returns: Json }
      get_match_rewards: { Args: never; Returns: Json }
      get_match_state: { Args: { p_match_id: string }; Returns: Json }
      get_match_unranked_history: { Args: { p_limit?: number }; Returns: Json }
      get_my_leaderboard_places: { Args: never; Returns: Json }
      get_my_ranked: { Args: never; Returns: Json }
      get_pack_odds: { Args: never; Returns: Json }
      get_pack_opening: { Args: { p_opening_id: string }; Returns: Json }
      get_pack_status: { Args: never; Returns: Json }
      get_player_notifications: { Args: never; Returns: Json }
      get_raid: { Args: never; Returns: Json }
      get_ranked_board: {
        Args: { p_format?: string; p_season?: string }
        Returns: Json
      }
      get_ranked_hall: { Args: never; Returns: Json }
      get_special_packs: { Args: never; Returns: Json }
      get_story: { Args: never; Returns: Json }
      get_story_reward: { Args: { p_match_id: string }; Returns: Json }
      grant_challenge_tier: {
        Args: {
          p_tier: Database["public"]["Tables"]["challenge_tiers"]["Row"]
          p_user: string
        }
        Returns: undefined
      }
      grant_chronicle_tier: {
        Args: {
          p_chronicle: string
          p_tier: number
          p_track: string
          p_user: string
        }
        Returns: undefined
      }
      grant_event_tier: {
        Args: {
          p_tier: Database["public"]["Tables"]["event_tiers"]["Row"]
          p_user: string
        }
        Returns: undefined
      }
      grant_level_rewards: {
        Args: { p_match_id: string; p_user: string }
        Returns: undefined
      }
      grant_level_unlocks: {
        Args: { p_match_id: string; p_user: string }
        Returns: undefined
      }
      grant_random_variants: {
        Args: { p_spec: Json; p_user: string; p_via: string }
        Returns: {
          instance_id: string
          is_new: boolean
        }[]
      }
      grant_reward_shards: {
        Args: {
          p_reason: string
          p_ref: string
          p_shards: number
          p_user: string
        }
        Returns: undefined
      }
      grant_starter_set: { Args: { p_user: string }; Returns: number }
      has_active_match: { Args: { p_user: string }; Returns: boolean }
      insert_boss_match: {
        Args: {
          p_boss_id?: string
          p_boss_values: Json
          p_bot_difficulty: string
          p_definitions_a: string[]
          p_definitions_b: string[]
          p_mode: string
          p_player_a: string
          p_player_b: string
          p_team_a: string[]
          p_team_b: string[]
        }
        Returns: string
      }
      insert_conquest_bot_match: {
        Args: {
          p_bot_definition_ids: string[]
          p_definitions: string[]
          p_difficulty: string
          p_team: string[]
          p_threat_ids: string[]
          p_user: string
        }
        Returns: string
      }
      insert_pvp_match: {
        Args: {
          p_definitions_a: string[]
          p_definitions_b: string[]
          p_mode: string
          p_player_a: string
          p_player_b: string
          p_team_a: string[]
          p_team_b: string[]
          p_threat_ids: string[]
        }
        Returns: string
      }
      insert_quadrant_match: {
        Args: {
          p_abilities?: string[]
          p_bot_difficulty: string
          p_definitions_a: string[]
          p_definitions_b: string[]
          p_first?: string
          p_format: string
          p_mode: string
          p_player_a: string
          p_player_b: string
          p_team_a: string[]
          p_team_b: string[]
        }
        Returns: string
      }
      insert_ranked_ghost_match: {
        Args: {
          p_boss_values: Json
          p_bot_definition_ids: string[]
          p_difficulty: string
          p_format: string
          p_team: string[]
          p_threat_ids: string[]
          p_user: string
        }
        Returns: string
      }
      insert_triple_match: {
        Args: {
          p_bot_difficulty: string
          p_definitions_a: string[]
          p_definitions_b: string[]
          p_mode: string
          p_player_a: string
          p_player_b: string
          p_team_a: string[]
          p_team_b: string[]
          p_threat_ids?: string[]
        }
        Returns: string
      }
      instance_in_active_match: {
        Args: { p_instance_id: string }
        Returns: boolean
      }
      is_admin: { Args: never; Returns: boolean }
      is_pack_card: {
        Args: {
          p_definition: Database["public"]["Tables"]["card_definitions"]["Row"]
        }
        Returns: boolean
      }
      is_pack_color: { Args: { p_color: string }; Returns: boolean }
      is_quadrant: { Args: { p_format: string }; Returns: boolean }
      leaderboard_board_name: { Args: { p_board: string }; Returns: string }
      leaderboard_board_title: { Args: { p_board: string }; Returns: string }
      leaderboard_close_week: { Args: never; Returns: undefined }
      leaderboard_range: {
        Args: { p_board: string; p_period: string }
        Returns: Record<string, unknown>
      }
      leaderboard_record_match: {
        Args: { p_match: Database["public"]["Tables"]["matches"]["Row"] }
        Returns: undefined
      }
      leaderboard_rows: {
        Args: { p_board: string; p_from: string; p_to: string }
        Returns: {
          detail: Json
          reached_at: string
          user_id: string
          value: number
          value2: number
        }[]
      }
      leave_queue: { Args: never; Returns: undefined }
      level_for_xp: { Args: { p_xp: number }; Returns: number }
      mark_challenge_rewards_seen: {
        Args: { p_challenge_id: string }
        Returns: undefined
      }
      mark_chronicle_rewards_seen: {
        Args: { p_chronicle: string }
        Returns: undefined
      }
      mark_end_notice_seen: {
        Args: { p_kind: string; p_ref: string }
        Returns: undefined
      }
      mark_event_rewards_seen: {
        Args: { p_event_id: string }
        Returns: undefined
      }
      mark_player_notifications_seen: {
        Args: { p_ids: string[] }
        Returns: number
      }
      match_create_boss_bot: {
        Args: {
          p_boss_id?: string
          p_boss_values: Json
          p_bot_definition_ids: string[]
          p_card_instance_ids: string[]
          p_difficulty: string
          p_user: string
        }
        Returns: string
      }
      match_create_bot: {
        Args: {
          p_bot_definition_ids: string[]
          p_card_instance_ids: string[]
          p_difficulty: string
          p_threat_ids: string[]
          p_user: string
        }
        Returns: string
      }
      match_create_conquest_bot: {
        Args: {
          p_bot_definition_ids: string[]
          p_difficulty: string
          p_threat_ids: string[]
          p_user: string
        }
        Returns: string
      }
      match_create_quadrant_bot: {
        Args: {
          p_abilities?: string[]
          p_bot_definition_ids: string[]
          p_card_instance_ids: string[]
          p_difficulty: string
          p_first?: string
          p_format: string
          p_user: string
        }
        Returns: string
      }
      match_create_triple_bot: {
        Args: {
          p_bot_definition_ids: string[]
          p_card_instance_ids: string[]
          p_difficulty: string
          p_threat_ids?: string[]
          p_user: string
        }
        Returns: string
      }
      match_heartbeat: { Args: { p_match_id: string }; Returns: undefined }
      match_join_lobby: {
        Args: {
          p_boss_values?: Json
          p_code: string
          p_guest: string
          p_team: string[]
          p_threat_ids: string[]
        }
        Returns: string
      }
      match_opponent_looks: {
        Args: { p_match_id: string; p_payload: Json; p_side: string }
        Returns: Json
      }
      match_ping: { Args: { p_match_id: string }; Returns: Json }
      match_queue_candidates: {
        Args: {
          p_fama: number
          p_format: string
          p_level: number
          p_mode: string
          p_since: string
          p_user: string
          p_value: number
        }
        Returns: {
          card_instance_ids: string[]
          enqueued_at: string
          fama: number
          format: string
          level: number
          mode: string
          refreshed_at: string
          team_value: number
          user_id: string
        }[]
        SetofOptions: {
          from: "*"
          to: "matchmaking_queue"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      match_queue_join: {
        Args: {
          p_boss_values?: Json
          p_bot_definition_ids?: string[]
          p_bot_difficulty?: string
          p_format?: string
          p_mode: string
          p_team: string[]
          p_threat_ids: string[]
          p_user: string
        }
        Returns: string
      }
      match_record_boss_turn: {
        Args: {
          p_holders: Json
          p_match_id: string
          p_play_a: Json
          p_play_b: Json
          p_result: string
          p_turn: number
        }
        Returns: undefined
      }
      match_record_boss_turn_state: {
        Args: {
          p_holders: Json
          p_match_id: string
          p_play_a: Json
          p_play_b: Json
          p_result: string
          p_side: string
          p_turn: number
        }
        Returns: Json
      }
      match_record_quadrant_move: {
        Args: {
          p_board: Json
          p_match_id: string
          p_move: number
          p_play: Json
          p_result: string
        }
        Returns: undefined
      }
      match_record_quadrant_move_state: {
        Args: {
          p_board: Json
          p_match_id: string
          p_move: number
          p_play: Json
          p_result: string
          p_side: string
        }
        Returns: Json
      }
      match_record_round: {
        Args: {
          p_match_id: string
          p_play_a: Json
          p_play_b: Json
          p_result: string
          p_round: number
          p_winner_side: string
        }
        Returns: undefined
      }
      match_record_round_state: {
        Args: {
          p_match_id: string
          p_play_a: Json
          p_play_b: Json
          p_result: string
          p_round: number
          p_side: string
          p_winner_side: string
        }
        Returns: Json
      }
      match_record_triple_round: {
        Args: {
          p_match_id: string
          p_plays_a: Json
          p_plays_b: Json
          p_result: string
          p_round: number
          p_winners: Json
        }
        Returns: undefined
      }
      match_record_triple_round_state: {
        Args: {
          p_match_id: string
          p_plays_a: Json
          p_plays_b: Json
          p_result: string
          p_round: number
          p_side: string
          p_winners: Json
        }
        Returns: Json
      }
      match_reward_mode: {
        Args: { p_match: Database["public"]["Tables"]["matches"]["Row"] }
        Returns: string
      }
      match_reward_rule: {
        Args: {
          p_match: Database["public"]["Tables"]["matches"]["Row"]
          p_outcome: string
        }
        Returns: {
          coins: number
          mode_key: string
          opponent: string
          outcome: string
          packs: number
          updated_at: string
          xp: number
        }
        SetofOptions: {
          from: "*"
          to: "match_reward_rules"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      match_reward_setting_bounds: {
        Args: never
        Returns: {
          key: string
          max_value: number
          min_value: number
        }[]
      }
      match_rewards_payload: { Args: never; Returns: Json }
      match_round_base_context: {
        Args: { p_match_id: string; p_user: string }
        Returns: Json
      }
      match_round_context: {
        Args: { p_match_id: string; p_user: string }
        Returns: Json
      }
      match_round_unranked_context: {
        Args: { p_match_id: string; p_user: string }
        Returns: Json
      }
      match_state_for_user: {
        Args: { p_match_id: string; p_user: string }
        Returns: Json
      }
      match_state_payload: {
        Args: { p_match_id: string; p_side: string }
        Returns: Json
      }
      match_state_unranked_payload: {
        Args: { p_match_id: string; p_side: string }
        Returns: Json
      }
      match_submit_play: {
        Args: {
          p_card_instance_id: string
          p_front_slot?: number
          p_match_id: string
          p_round: number
          p_user: string
        }
        Returns: string
      }
      match_submit_quadrant: {
        Args: {
          p_card_instance_id: string
          p_match_id: string
          p_move: number
          p_rotation: number
          p_user: string
          p_x: number
          p_y: number
        }
        Returns: string
      }
      match_submit_triple: {
        Args: {
          p_card_instance_ids: string[]
          p_match_id: string
          p_round: number
          p_user: string
        }
        Returns: string
      }
      mode_availability_payload: { Args: never; Returns: Json }
      mode_keys_for: {
        Args: { p_format: string; p_mode: string; p_story: boolean }
        Returns: string[]
      }
      mode_open: { Args: { p_at?: string; p_key: string }; Returns: boolean }
      next_reset_at: { Args: { p_at?: string }; Returns: string }
      notify_achievements: {
        Args: { p_ids: string[]; p_user: string }
        Returns: undefined
      }
      notify_combat_kits_unlocked: {
        Args: { p_user: string }
        Returns: undefined
      }
      notify_match: {
        Args: { p_kind: string; p_match_id: string }
        Returns: undefined
      }
      notify_player: {
        Args: { p_kind: string; p_match_id: string; p_user: string }
        Returns: undefined
      }
      nullified_in_round: {
        Args: { p_match_id: string; p_round: number; p_side: string }
        Returns: boolean
      }
      open_conquest_claim: {
        Args: { p_match_id: string; p_winner_side: string }
        Returns: undefined
      }
      open_pack: {
        Args: { p_pack_type: string; p_user: string }
        Returns: string
      }
      open_pack_at_chance: {
        Args: { p_chance: number; p_pack_type: string; p_user: string }
        Returns: string
      }
      open_quadrant_move: {
        Args: { p_match_id: string; p_move: number }
        Returns: undefined
      }
      open_special_pack: {
        Args: { p_pack_id: string; p_user: string }
        Returns: string
      }
      open_triple_round: {
        Args: { p_match_id: string; p_round: number }
        Returns: undefined
      }
      pack_opening_payload: { Args: { p_opening_id: string }; Returns: Json }
      pay_chronicle_tiers: {
        Args: { p_chronicle: string; p_user: string }
        Returns: undefined
      }
      phoenix_back: {
        Args: { p_definition_id: string; p_match_id: string; p_side: string }
        Returns: boolean
      }
      place_modifier: {
        Args: { p_code: string; p_params: Json }
        Returns: Json
      }
      play_parts_valid: {
        Args: { p_bonus: number; p_parts: Json }
        Returns: boolean
      }
      power_text: {
        Args: { p_params: Json; p_power_code: string }
        Returns: string
      }
      quadrant_cell_legal: {
        Args: { p_board: Json; p_format: string; p_x: number; p_y: number }
        Returns: boolean
      }
      quadrant_controlled: {
        Args: { p_board: Json; p_side: string }
        Returns: number
      }
      quadrant_hand: {
        Args: { p_match_id: string; p_side: string }
        Returns: {
          definition_id: string
          instance_id: string
          ord: number
        }[]
      }
      quadrant_result_of: {
        Args: { p_board: Json; p_first: string }
        Returns: string
      }
      quadrant_seals: {
        Args: { p_board: Json; p_side: string }
        Returns: number
      }
      quadrant_side_of_move: {
        Args: { p_first: string; p_move: number }
        Returns: string
      }
      quadrant_state_base_payload: {
        Args: { p_match_id: string; p_side: string }
        Returns: Json
      }
      quadrant_state_payload: {
        Args: { p_match_id: string; p_side: string }
        Returns: Json
      }
      quadrant_values: {
        Args: {
          p_abilities: string[]
          p_definition_id: string
          p_rotation: number
        }
        Returns: number[]
      }
      queue_candidates: {
        Args: {
          p_level: number
          p_mode: string
          p_since: string
          p_user: string
          p_value: number
        }
        Returns: {
          card_instance_ids: string[]
          enqueued_at: string
          fama: number
          format: string
          level: number
          mode: string
          refreshed_at: string
          team_value: number
          user_id: string
        }[]
        SetofOptions: {
          from: "*"
          to: "matchmaking_queue"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      raid_add_ally: { Args: { p_room: string }; Returns: undefined }
      raid_ally_squad: { Args: never; Returns: string[] }
      raid_assert_free: { Args: { p_user: string }; Returns: undefined }
      raid_attack: {
        Args: { p_forza: number; p_level: number; p_players: number }
        Returns: number
      }
      raid_close_stale: { Args: never; Returns: undefined }
      raid_community_damage: { Args: { p_event: string }; Returns: number }
      raid_community_grant: {
        Args: { p_event: string; p_user: string }
        Returns: boolean
      }
      raid_community_payload: { Args: { p_user: string }; Returns: Json }
      raid_create_room: { Args: { p_boss: string }; Returns: Json }
      raid_draw_moves: {
        Args: { p_boss: string; p_levels: number[] }
        Returns: string[]
      }
      raid_draw_threats: { Args: { p_boss: string }; Returns: string[] }
      raid_foreseen: { Args: { p_room: string }; Returns: Json }
      raid_join_room: { Args: { p_code: string }; Returns: Json }
      raid_leave_room: { Args: { p_room: string }; Returns: undefined }
      raid_member_eligible: {
        Args: { p_room: string; p_seat: number }
        Returns: boolean
      }
      raid_member_stars: {
        Args: { p_room: string; p_seat: number }
        Returns: string[]
      }
      raid_move_modifiers: { Args: { p_moves: string[] }; Returns: Json }
      raid_new_room: {
        Args: { p_boss: string; p_host: string }
        Returns: string
      }
      raid_notify: {
        Args: { p_kind: string; p_room: string }
        Returns: undefined
      }
      raid_open_room: { Args: { p_user: string }; Returns: string }
      raid_open_round: {
        Args: { p_room: string; p_round: number }
        Returns: undefined
      }
      raid_percent: {
        Args: { p_hundredths: number; p_value: number }
        Returns: number
      }
      raid_place: {
        Args: {
          p_card: string
          p_ready: boolean
          p_room: string
          p_round: number
        }
        Returns: Json
      }
      raid_queue_join: {
        Args: { p_boss: string; p_card_instance_ids: string[] }
        Returns: Json
      }
      raid_queue_leave: { Args: never; Returns: undefined }
      raid_queue_match: { Args: { p_boss: string }; Returns: string }
      raid_queue_poll: { Args: never; Returns: Json }
      raid_queue_status: { Args: { p_user: string }; Returns: Json }
      raid_record_round: {
        Args: { p_record: Json; p_room: string; p_round: number }
        Returns: Json
      }
      raid_remove_ally: {
        Args: { p_room: string; p_seat: number }
        Returns: undefined
      }
      raid_round_context: {
        Args: { p_room: string; p_user: string }
        Returns: Json
      }
      raid_seat_ally: { Args: { p_room: string }; Returns: number }
      raid_set_ready: {
        Args: { p_ready: boolean; p_room: string }
        Returns: undefined
      }
      raid_set_squad: {
        Args: { p_card_instance_ids: string[]; p_room: string }
        Returns: undefined
      }
      raid_signal: {
        Args: { p_room: string; p_signal: string }
        Returns: undefined
      }
      raid_squad_definitions: {
        Args: { p_card_instance_ids: string[]; p_user: string }
        Returns: string[]
      }
      raid_star_rules: {
        Args: {
          p_boss: Database["public"]["Tables"]["boss_definitions"]["Row"]
        }
        Returns: Json
      }
      raid_start: { Args: { p_room: string }; Returns: undefined }
      raid_state: { Args: { p_room: string }; Returns: Json }
      raid_vita_max: {
        Args: { p_forza: number; p_players: number; p_vita_percent: number }
        Returns: number
      }
      raid_week_boss: { Args: { p_week: string }; Returns: string }
      random_variants_payload: { Args: { p_spec: Json }; Returns: Json }
      random_variants_spec: { Args: { p_spec: Json }; Returns: Json }
      ranked_board_entry: {
        Args: {
          p_fama: number
          p_losses: number
          p_matches: number
          p_place: number
          p_user: string
          p_value: number
          p_wins: number
        }
        Returns: Json
      }
      ranked_board_format: { Args: { p_format: string }; Returns: string }
      ranked_board_rows: {
        Args: { p_format: string; p_season: string }
        Returns: {
          fama: number
          losses: number
          matches: number
          reached_at: string
          user_id: string
          value: number
          wins: number
        }[]
      }
      ranked_close_seasons: { Args: never; Returns: undefined }
      ranked_current_fama: { Args: { p_user: string }; Returns: number }
      ranked_current_season: { Args: never; Returns: string }
      ranked_fama_change: {
        Args: {
          p_fama: number
          p_opponent_fama: number
          p_outcome: string
          p_streak: number
        }
        Returns: number
      }
      ranked_ghost_ready: {
        Args: { p_match_id: string; p_round: number }
        Returns: boolean
      }
      ranked_ghost_wait: {
        Args: { p_since: string; p_user: string }
        Returns: string
      }
      ranked_league_name: { Args: { p_league: string }; Returns: string }
      ranked_league_of: { Args: { p_fama: number }; Returns: string }
      ranked_league_start: { Args: { p_fama: number }; Returns: number }
      ranked_match_started: { Args: { p_match_id: string }; Returns: string }
      ranked_next_league_at: { Args: { p_fama: number }; Returns: number }
      ranked_pick_ghost: {
        Args: { p_fama: number; p_level: number; p_user: string }
        Returns: {
          avatar_definition_id: string | null
          created_at: string
          fama: number
          id: string
          level: number
          matches: number
          title: string | null
          username: string
        }
        SetofOptions: {
          from: "*"
          to: "ranked_ghosts"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      ranked_plan_ghost_turn: {
        Args: { p_match_id: string; p_round: number }
        Returns: undefined
      }
      ranked_player_state: {
        Args: { p_user: string }
        Returns: {
          best_fama: number
          draws: number
          fama: number
          losses: number
          season: string
          streak: number
          updated_at: string
          user_id: string
          wins: number
        }
        SetofOptions: {
          from: "*"
          to: "ranked_players"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      ranked_queue_candidates: {
        Args: {
          p_fama: number
          p_format: string
          p_since: string
          p_user: string
        }
        Returns: {
          card_instance_ids: string[]
          enqueued_at: string
          fama: number
          format: string
          level: number
          mode: string
          refreshed_at: string
          team_value: number
          user_id: string
        }[]
        SetofOptions: {
          from: "*"
          to: "matchmaking_queue"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      ranked_queue_info: {
        Args: { p_team: string[]; p_user: string }
        Returns: Json
      }
      ranked_record_match: {
        Args: { p_match: Database["public"]["Tables"]["matches"]["Row"] }
        Returns: undefined
      }
      ranked_reset_fama: { Args: { p_fama: number }; Returns: number }
      ranked_season_ends_at: { Args: { p_season: string }; Returns: string }
      ranked_season_label: { Args: { p_season: string }; Returns: string }
      ranked_season_of: { Args: { p_day: string }; Returns: string }
      record_threat_sighting: {
        Args: { p_at: string; p_threat_id: string; p_user: string }
        Returns: undefined
      }
      redeem_bonus_code: { Args: { p_code: string }; Returns: Json }
      refresh_daily_objective: {
        Args: { p_objective_id: string }
        Returns: Json
      }
      resolve_conquest_claim: {
        Args: { p_auto: boolean; p_instance_id: string; p_match_id: string }
        Returns: undefined
      }
      rule_abilities: {
        Args: { p_modifier: Json; p_required: string[] }
        Returns: Json
      }
      rule_levels: {
        Args: { p_modifiers: Json; p_threat_ids: string[] }
        Returns: number[]
      }
      rule_threat_entry: {
        Args: {
          p_entry: Json
          p_hide: boolean
          p_modifier: Json
          p_required: string[]
        }
        Returns: Json
      }
      save_formation: {
        Args: {
          p_card_instance_ids: string[]
          p_formation_id: string
          p_name: string
        }
        Returns: {
          card_instance_ids: string[]
          created_at: string
          definition_ids: string[] | null
          id: string
          name: string
          updated_at: string
          user_id: string
        }
        SetofOptions: {
          from: "*"
          to: "formations"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      set_avatar: {
        Args: { p_definition_id: string; p_variant_id?: string }
        Returns: {
          avatar_definition_id: string | null
          avatar_url: string | null
          avatar_variant_id: string | null
          best_streak: number
          bot_draws: number
          bot_losses: number
          bot_wins: number
          cards_conquered: number
          cards_lost: number
          conquest_unlocked: boolean
          created_at: string
          current_streak: number
          draws: number
          id: string
          level: number
          losses: number
          matches_played: number
          starter_granted_at: string | null
          title: string | null
          updated_at: string
          username: string
          wins: number
          xp: number
        }
        SetofOptions: {
          from: "*"
          to: "profiles"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      set_cosmetic_visible: {
        Args: { p_definition_id: string; p_kind: string; p_visible: boolean }
        Returns: Json
      }
      set_player_title: { Args: { p_achievement_id: string }; Returns: string }
      set_username: {
        Args: { p_username: string }
        Returns: {
          avatar_definition_id: string | null
          avatar_url: string | null
          avatar_variant_id: string | null
          best_streak: number
          bot_draws: number
          bot_losses: number
          bot_wins: number
          cards_conquered: number
          cards_lost: number
          conquest_unlocked: boolean
          created_at: string
          current_streak: number
          draws: number
          id: string
          level: number
          losses: number
          matches_played: number
          starter_granted_at: string | null
          title: string | null
          updated_at: string
          username: string
          wins: number
          xp: number
        }
        SetofOptions: {
          from: "*"
          to: "profiles"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      settle_expired_claims: { Args: { p_user: string }; Returns: undefined }
      shard_balance: { Args: { p_user: string }; Returns: number }
      shard_reward_from: {
        Args: { p_error: string; p_value: Json }
        Returns: number
      }
      shard_reward_valid: { Args: { p_shards: number }; Returns: boolean }
      short_foresight_until: {
        Args: { p_match_id: string; p_side: string }
        Returns: number
      }
      special_pack_card_odds: {
        Args: { p_pack_id: string }
        Returns: {
          definition_id: string
          probability: number
          rarity_rank: number
        }[]
      }
      special_pack_is_open: {
        Args: { p_pack: Database["public"]["Tables"]["special_packs"]["Row"] }
        Returns: boolean
      }
      special_pack_shop_payload: {
        Args: { p_pack: Database["public"]["Tables"]["special_packs"]["Row"] }
        Returns: Json
      }
      store_play_parts: {
        Args: {
          p_match_id: string
          p_play: Json
          p_round: number
          p_side: string
        }
        Returns: undefined
      }
      story_create_match: {
        Args: {
          p_card_instance_ids: string[]
          p_mission_code: string
          p_user: string
        }
        Returns: string
      }
      story_default_star_coins: { Args: { p_chapter: number }; Returns: number }
      story_match_stars: {
        Args: { p_match: Database["public"]["Tables"]["matches"]["Row"] }
        Returns: string[]
      }
      story_mission_unlocked: {
        Args: {
          p_mission: Database["public"]["Tables"]["story_missions"]["Row"]
          p_user: string
        }
        Returns: boolean
      }
      story_star_rules_payload: {
        Args: { p_rarities: string[]; p_traits: string[] }
        Returns: Json
      }
      story_team_has_rarities: {
        Args: { p_definition_ids: string[]; p_rarities: string[] }
        Returns: boolean
      }
      story_team_has_traits: {
        Args: { p_definition_ids: string[]; p_traits: string[] }
        Returns: boolean
      }
      team_size_for: { Args: { p_format: string }; Returns: number }
      team_value: { Args: { p_definition_ids: string[] }; Returns: number }
      threat_rarity_payload: { Args: { p_threat_id: string }; Returns: Json }
      trait_admitted_count: { Args: { p_traits: string[] }; Returns: number }
      trait_catalog_payload: { Args: never; Returns: Json }
      traits_description: { Args: { p_traits: string[] }; Returns: Json }
      triple_deck_size: { Args: never; Returns: number }
      triple_state_payload: {
        Args: { p_match_id: string; p_side: string }
        Returns: Json
      }
      username_base: { Args: { p_source: string }; Returns: string }
      valid_boss_values: { Args: { p_values: Json }; Returns: boolean }
      validate_conquest_team: {
        Args: { p_instance_ids: string[]; p_user: string }
        Returns: string[]
      }
      validate_team: {
        Args: { p_instance_ids: string[]; p_user: string }
        Returns: string[]
      }
      validate_team_for: {
        Args: { p_format: string; p_instance_ids: string[]; p_user: string }
        Returns: string[]
      }
      variant_break_summary: {
        Args: { p_user: string }
        Returns: {
          breakable: number
          copies: number
          definition_id: string
          variant_id: string
        }[]
      }
      variant_chance_now: { Args: never; Returns: number }
      variant_event_now: {
        Args: never
        Returns: {
          chance: number
          title: string
        }[]
      }
      visible_modifier: {
        Args: { p_hide: boolean; p_modifier: Json }
        Returns: Json
      }
      with_challenge: {
        Args: { p_match_id: string; p_payload: Json; p_side: string }
        Returns: Json
      }
      with_emergency_omens: {
        Args: {
          p_definition_ids: string[]
          p_levels: number[]
          p_modifiers: Json
          p_payload: Json
          p_played: string[]
          p_threat_ids: string[]
        }
        Returns: Json
      }
      with_fog: {
        Args: { p_match_id: string; p_payload: Json; p_side: string }
        Returns: Json
      }
      with_place_modifiers:
        | { Args: { p_modifiers: Json; p_threat_ids: string[] }; Returns: Json }
        | {
            Args: {
              p_modifiers: Json
              p_previous: Json
              p_threat_ids: string[]
            }
            Returns: Json
          }
      with_play_parts: {
        Args: { p_match_id: string; p_payload: Json; p_side: string }
        Returns: Json
      }
      with_ranked: {
        Args: { p_match_id: string; p_payload: Json; p_side: string }
        Returns: Json
      }
      with_rare_rules: {
        Args: { p_match_id: string; p_payload: Json; p_side: string }
        Returns: Json
      }
      with_rare_threats: { Args: { p_threat_ids: string[] }; Returns: string[] }
      with_rare_triple_rules: {
        Args: { p_match_id: string; p_payload: Json }
        Returns: Json
      }
      with_rule_powers: {
        Args: { p_match_id: string; p_payload: Json; p_side: string }
        Returns: Json
      }
      with_short_foresight: {
        Args: { p_match_id: string; p_payload: Json; p_side: string }
        Returns: Json
      }
      with_supplied_team: {
        Args: { p_match_id: string; p_payload: Json; p_side: string }
        Returns: Json
      }
      with_triple_districts: {
        Args: { p_match_id: string; p_payload: Json }
        Returns: Json
      }
      with_triple_play_parts: {
        Args: { p_match_id: string; p_payload: Json; p_side: string }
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
