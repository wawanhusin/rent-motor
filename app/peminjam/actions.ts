// app/peminjam/actions.ts
'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'

// FUNGSI 1: Upload Bukti (Wajib ada 'export')
export async function uploadBuktiPembayaran(formData: FormData) {
  const supabase = await createClient()
  const file = formData.get('file') as File
  const rentalId = formData.get('rentalId') as string

  if (!file || file.size === 0) throw new Error("File tidak ditemukan")

  // 1. Upload ke Storage
  const fileExt = file.name.split('.').pop()
  const fileName = `${rentalId}-${Math.random().toString(36).substring(7)}.${fileExt}`
  
  const { error: uploadError } = await supabase.storage
    .from('bukti-transfer')
    .upload(fileName, file)

  if (uploadError) throw uploadError

  // 2. Ambil URL Publik
  const { data: { publicUrl } } = supabase.storage
    .from('bukti-transfer')
    .getPublicUrl(fileName)

  // 3. Update tabel rentals
  const { error: updateError } = await supabase
    .from('rentals')
    .update({ 
      bukti_pembayaran_url: publicUrl,
      status_transaksi: 'Menunggu Konfirmasi' 
    })
    .eq('id', rentalId)

  if (updateError) throw updateError

  revalidatePath('/peminjam/riwayat')
}

// FUNGSI 2: Membuat Pesanan (Perbaikan Error image_87f405.png)
export async function buatPesananRental(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) throw new Error("Silakan login terlebih dahulu")

  // ambil motor id dari form (dukungan untuk nama field 'motor_id' atau 'motorcycle_id')
  const motorId = (formData.get('motor_id') ?? formData.get('motorcycle_id')) as string | null

  const data: any = {
    user_id: user.id,
    motor_id: motorId,
    motorcycle_id: motorId, // beberapa skema menggunakan motorcycle_id sebagai foreign key
    tgl_mulai: formData.get('tgl_mulai'),
    tgl_kembali: formData.get('tgl_kembali'),
    total_harga: Number(formData.get('total_harga')),
    status_transaksi: 'Belum Bayar'
  }

  const { error: rentalError } = await supabase.from('rentals').insert([data])
  
  if (rentalError) {
    // Ini menangani error "violates foreign key constraint" di gambar image_87f405.png
    throw new Error("Gagal membuat pesanan: Akun Anda belum terdaftar di profil.")
  }

  revalidatePath('/peminjam/riwayat')
}