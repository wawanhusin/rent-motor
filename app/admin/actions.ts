'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'

// Fungsi untuk memperbarui status transaksi (Lunas/Selesai/Batal)
export async function updateStatusRental(rentalId: number, statusBaru: string) {
  const supabase = await createClient()
  const { error } = await supabase
    .from('rentals')
    .update({ status_transaksi: statusBaru })
    .eq('id', rentalId)

  if (error) {
    console.error("Error update status:", error.message)
    throw new Error("Gagal update status")
  }
  
  revalidatePath('/admin')
}

// Fungsi untuk menambah unit motor baru dengan dukungan URL Gambar
export async function tambahMotor(formData: FormData) {
  const supabase = await createClient()

  // Mengambil data dari form dan memasukkannya ke objek data
  const data = {
    merk: formData.get('merk') as string,
    model: formData.get('model') as string,
    plat_nomor: formData.get('plat_nomor') as string,
    harga_per_hari: Number(formData.get('harga_per_hari')),
    image_url: formData.get('image_url') as string, // Mendukung kolom foto
    status: 'tersedia'
  }

  // Validasi sederhana sebelum kirim ke database
  if (!data.merk || !data.model || !data.plat_nomor || isNaN(data.harga_per_hari)) {
    throw new Error("Data tidak lengkap atau harga tidak valid")
  }

  const { error } = await supabase.from('motorcycles').insert([data])

  if (error) {
    console.error("Detail Error Supabase:", error.message)
    throw new Error("Gagal tambah motor: " + error.message)
  }
  
  // Refresh data di semua halaman terkait
  revalidatePath('/admin')
  revalidatePath('/admin/motorcycles')
  revalidatePath('/peminjam')
}