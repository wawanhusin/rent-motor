'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'

/**
 * FUNGSI: UPDATE PROFIL
 * Memperbarui Nama dan URL Avatar di tabel profiles.
 */
export async function updateProfile(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user || user.email === 'admin@email.com') return 

  const nama = formData.get('nama') as string
  const avatar_url = formData.get('avatar_url') as string

  const { error } = await supabase
    .from('profiles')
    .update({ nama, avatar_url })
    .eq('id', user.id)

  if (error) {
    console.error("Error updating profile:", error.message)
    throw new Error(error.message)
  }
  
  revalidatePath('/peminjam/profil')
}

/**
 * FUNGSI: UPDATE PASSWORD
 * Memperbarui kredensial login user di Supabase Auth.
 */
export async function updatePassword(formData: FormData) {
  const supabase = await createClient()
  
  const password = formData.get('password') as string
  const confirmPassword = formData.get('confirmPassword') as string

  if (password !== confirmPassword) {
    throw new Error("Konfirmasi password tidak cocok")
  }

  const { error } = await supabase.auth.updateUser({ password })
  
  if (error) {
    console.error("Error updating password:", error.message)
    throw new Error(error.message)
  }
}

/**
 * FUNGSI: UPLOAD BUKTI PEMBAYARAN
 * Mengupload file ke Storage Bucket dan menyimpan URL-nya ke tabel rentals.
 */
export async function uploadBuktiPembayaran(formData: FormData) {
  const supabase = await createClient()
  const file = formData.get('file') as File
  const rentalId = formData.get('rentalId') as string

  if (!file || file.size === 0) {
    throw new Error("File tidak ditemukan atau kosong")
  }

  // 1. Upload file ke Storage Bucket 'bukti-transfer'
  // Menggunakan nama unik untuk menghindari bentrok file
  const fileExt = file.name.split('.').pop()
  const fileName = `${rentalId}-${Math.random().toString(36).substring(7)}.${fileExt}`
  
  const { data: uploadData, error: uploadError } = await supabase.storage
    .from('bukti-transfer')
    .upload(fileName, file)

  if (uploadError) {
    console.error("Storage Upload Error:", uploadError.message)
    throw uploadError
  }

  // 2. Ambil URL Publik agar bisa diakses oleh Admin
  const { data: { publicUrl } } = supabase.storage
    .from('bukti-transfer')
    .getPublicUrl(fileName)

  // 3. Update data transaksi di tabel rentals
  const { error: updateError } = await supabase
    .from('rentals')
    .update({ 
      bukti_pembayaran_url: publicUrl,
      status_transaksi: 'Menunggu Konfirmasi' 
    })
    .eq('id', rentalId)

  if (updateError) {
    console.error("Database Update Error:", updateError.message)
    throw updateError
  }

  // Refresh halaman riwayat agar status langsung berubah di layar user
  revalidatePath('/peminjam/riwayat')
}