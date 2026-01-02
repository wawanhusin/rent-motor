// lib/supabaseAdmin.ts
import { createClient, SupabaseClient } from '@supabase/supabase-js'

// Fungsi pembuat client admin agar kita bisa mem-validasi env var dengan aman
export function getSupabaseAdmin(): SupabaseClient {
	const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
	const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

	if (!supabaseUrl || !supabaseServiceRoleKey) {
		throw new Error('Supabase service role key (SUPABASE_SERVICE_ROLE_KEY) atau NEXT_PUBLIC_SUPABASE_URL tidak ditemukan. Tambahkan ke .env.local pada server.')
	}

	// Client server-side dengan service role (JANGAN expose key ini ke browser)
	return createClient(supabaseUrl, supabaseServiceRoleKey)
}

export default getSupabaseAdmin
