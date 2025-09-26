export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          username: string | null
          created_at: string
        }
        Insert: {
          id?: string
          username?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          username?: string | null
          created_at?: string
        }
      }
      games: {
        Row: {
          id: string
          host_user_id: string
          guest_user_id: string | null
          room_code: string
          status: 'waiting' | 'playing' | 'finished'
          created_at: string
        }
        Insert: {
          id?: string
          host_user_id: string
          guest_user_id?: string | null
          room_code: string
          status?: 'waiting' | 'playing' | 'finished'
          created_at?: string
        }
        Update: {
          id?: string
          host_user_id?: string
          guest_user_id?: string | null
          room_code?: string
          status?: 'waiting' | 'playing' | 'finished'
          created_at?: string
        }
      }
      rounds: {
        Row: {
          id: string
          game_id: string
          round_number: number
          prompt: string
          winner_user_id: string | null
          created_at: string
        }
        Insert: {
          id?: string
          game_id: string
          round_number: number
          prompt: string
          winner_user_id?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          game_id?: string
          round_number?: number
          prompt?: string
          winner_user_id?: string | null
          created_at?: string
        }
      }
      drawings: {
        Row: {
          id: string
          round_id: string
          user_id: string
          image_url: string | null
          score: number | null
          created_at: string
        }
        Insert: {
          id?: string
          round_id: string
          user_id: string
          image_url?: string | null
          score?: number | null
          created_at?: string
        }
        Update: {
          id?: string
          round_id?: string
          user_id?: string
          image_url?: string | null
          score?: number | null
          created_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
  }
}