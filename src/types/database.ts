/**
 * Supabase PostgreSQL JSONB カラム用の厳密な JSON 型
 */
export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

/**
 * タスクの進行ステータス
 */
export type TaskStatus = "todo" | "in_progress" | "done";

/**
 * AIアドバイス内の「今日やるべき優先タスク」1件分の構造
 */
export interface AdvicePlanItem {
  taskTitle: string;
  subject: string;
  allocatedMinutes: number;
  reason: string;
  firstStep: string;
}

/**
 * Gemini API から生成・DB保存される構造化AIアドバイス本体
 */
export interface AdviceContent {
  summary: string;
  encouragement: string;
  todayPlan: AdvicePlanItem[];
  recoveryTip: string;
}

/**
 * Supabase Client (`@supabase/supabase-js` / `@supabase/ssr`) 用の完全データベース型定義
 */
export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          display_name: string | null;
          avatar_url: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          display_name?: string | null;
          avatar_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          display_name?: string | null;
          avatar_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      tasks: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          subject: string;
          due_date: string | null;
          estimated_minutes: number | null;
          status: TaskStatus;
          memo: string | null;
          completed_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id?: string;
          title: string;
          subject?: string;
          due_date?: string | null;
          estimated_minutes?: number | null;
          status?: TaskStatus;
          memo?: string | null;
          completed_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          title?: string;
          subject?: string;
          due_date?: string | null;
          estimated_minutes?: number | null;
          status?: TaskStatus;
          memo?: string | null;
          completed_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "tasks_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      study_logs: {
        Row: {
          id: string;
          user_id: string;
          task_id: string | null;
          subject: string;
          duration_minutes: number;
          studied_on: string;
          memo: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id?: string;
          task_id?: string | null;
          subject?: string;
          duration_minutes: number;
          studied_on?: string;
          memo?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          task_id?: string | null;
          subject?: string;
          duration_minutes?: number;
          studied_on?: string;
          memo?: string | null;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "study_logs_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "study_logs_task_id_fkey";
            columns: ["task_id"];
            isOneToOne: false;
            referencedRelation: "tasks";
            referencedColumns: ["id"];
          },
        ];
      };
      ai_advices: {
        Row: {
          id: string;
          user_id: string;
          available_minutes: number | null;
          advice_json: Json;
          model_name: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id?: string;
          available_minutes?: number | null;
          advice_json: Json;
          model_name?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          available_minutes?: number | null;
          advice_json?: Json;
          model_name?: string;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "ai_advices_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}

/**
 * アプリケーション層で利用するエンティティ型エイリアス
 */
export type Profile = Database["public"]["Tables"]["profiles"]["Row"];
export type Task = Database["public"]["Tables"]["tasks"]["Row"];
export type TaskInsert = Database["public"]["Tables"]["tasks"]["Insert"];
export type TaskUpdate = Database["public"]["Tables"]["tasks"]["Update"];
export type StudyLog = Database["public"]["Tables"]["study_logs"]["Row"];
export type StudyLogInsert = Database["public"]["Tables"]["study_logs"]["Insert"];
export type AiAdviceRow = Database["public"]["Tables"]["ai_advices"]["Row"];

/**
 * パース済みAIアドバイスエンティティ型
 */
export interface AiAdviceRecord {
  id: string;
  userId: string;
  availableMinutes: number | null;
  advice: AdviceContent;
  modelName: string;
  createdAt: string;
}

/**
 * タスク情報を結合した学習記録の表示用型
 */
export interface StudyLogWithTask extends StudyLog {
  tasks: {
    id: string;
    title: string;
  } | null;
}