// app/login/actions.ts
'use server'

import { createClient } from '../../utils/supabase/server' 
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

// --- FUNGSI LOGIN ---
export async function login(formData: FormData) {
  const supabase = await createClient()

  const data = {
    email: formData.get('email') as string,
    password: formData.get('password') as string,
  }

  const { error } = await supabase.auth.signInWithPassword(data)

  if (error) {
    // Gunakan '&' bukan '?' jika ingin menambah parameter kedua
    return redirect('/login?error=Email atau password salah')
  }

  revalidatePath('/', 'layout')
  return redirect('/peminjam')
}

// --- FUNGSI LOGOUT ---
export async function logout() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  
  revalidatePath('/', 'layout')
  return redirect('/login')
}

// --- FUNGSI SIGNUP ---
export async function signup(formData: FormData) {
  const supabase = await createClient()

  const data = {
    email: formData.get('email') as string,
    password: formData.get('password') as string,
  }

  const { error } = await supabase.auth.signUp(data)

  if (error) {
    return redirect('/login?error=Gagal mendaftar akun')
  }

  revalidatePath('/', 'layout')
  return redirect('/login?message=Cek email konfirmasi Anda')
}