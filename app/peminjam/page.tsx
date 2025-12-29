// app/peminjam/page.tsx
import { createClient } from '@/utils/supabase/server'
import FormSewa from '@/components/FormSewa'
import FilterMotor from '@/components/FilterMotor'

export default async function PeminjamPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; sort?: string }>
}) {
  const supabase = await createClient()
  const { search, sort } = await searchParams

  // 1. Logika Query Supabase dengan Fitur Search & Filter
  let query = supabase
    .from('motorcycles')
    .select('*')
    .eq('status', 'tersedia')

  if (search) {
    query = query.or(`merk.ilike.%${search}%,model.ilike.%${search}%`)
  }

  if (sort === 'asc') {
    query = query.order('harga_per_hari', { ascending: true })
  } else if (sort === 'desc') {
    query = query.order('harga_per_hari', { ascending: false })
  }

  const { data: motorcycles } = await query

  return (
  <div className="bg-slate-50 min-h-screen text-slate-900">
    <div className="p-8 max-w-6xl mx-auto">
        <header className="mb-8">
          <h1 className="text-3xl font-extrabold text-slate-800">Daftar Motor Tersedia</h1>
          <p className="text-slate-500">Pilih armada terbaik untuk perjalanan Anda.</p>
        </header>

        {/* Komponen Pencarian dan Filter */}
        <FilterMotor />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mt-6">
          {motorcycles?.map((motor) => (
            <div key={motor.id} className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col hover:shadow-md transition-shadow">
               
               {/* BAGIAN FOTO MOTOR (Sudah Diupdate) */}
               <div className="aspect-video bg-slate-200 overflow-hidden border-b border-slate-100 flex items-center justify-center">
                  {motor.image_url ? (
                    <img 
                      src={motor.image_url} 
                      alt={`${motor.merk} ${motor.model}`} 
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 italic bg-slate-100">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 mb-2 opacity-20" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      <span className="text-xs">Foto tidak tersedia</span>
                    </div>
                  )}
               </div>
               
               <div className="p-6 flex flex-col flex-1">
                  <h2 className="text-xl font-bold text-slate-800">{motor.merk} {motor.model}</h2>
                  <p className="text-sm font-mono text-slate-400 mb-4">{motor.plat_nomor}</p>
                  
                  <div className="mb-4">
                    <span className="text-2xl font-black text-blue-600">Rp {motor.harga_per_hari.toLocaleString('id-ID')}</span>
                    <span className="text-slate-400 text-sm"> /hari</span>
                  </div>

                  {/* Form Sewa dengan Estimasi Harga Otomatis */}
                  <div className="mt-auto">
                    <FormSewa motor={motor} />
                  </div>
               </div>
            </div>
          ))}
        </div>

        {/* State jika motor tidak ditemukan */}
        {motorcycles?.length === 0 && (
          <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-slate-300 shadow-inner">
            <p className="text-slate-500 italic text-lg">Motor tidak ditemukan. Coba kata kunci lain.</p>
          </div>
        )}
      </div>
    </div>
  )
}