import { createClient } from '@supabase/supabase-js';
import { createBrowserClient } from '@supabase/ssr';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

// Browser client for client components
export function createSupabaseBrowserClient() {
  return createBrowserClient(supabaseUrl, supabaseAnonKey);
}

// Simple client for server-side operations
export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Review = {
  id: string;
  user_id: string;
  platform: string;
  reviewer_name: string | null;
  stars: number;
  review_text: string;
  review_date: string | null;
  business_type: string;
  analysis: Record<string, unknown> | null;
  response: Record<string, unknown> | null;
  response_posted: boolean;
  created_at: string;
};

export type BusinessProfile = {
  id: string;
  user_id: string;
  business_name: string;
  business_type: string;
  contact_email: string | null;
  contact_phone: string | null;
  response_tone: string;
  auto_respond: boolean;
  webhook_url: string | null;
  created_at: string;
};
