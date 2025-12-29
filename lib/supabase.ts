// lib/supabase.ts
import { createClient } from '@supabase/supabase-js';

// Ambil URL dan KEY dari dashboard Supabase -> Settings -> API
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Catatan: Pastikan Anda sudah membuat file .env.local 
// dan mengisi NEXT_PUBLIC_SUPABASE_URL serta NEXT_PUBLIC_SUPABASE_ANON_KEY