import getSupabaseAdmin from '../../lib/supabaseAdmin'
import { createClient } from '../../utils/supabase/server'
import { tambahMotor, updateStatusRental } from './actions'

// TAHAP 1: Update Interface agar TypeScript mengenali relasi 'profiles' secara eksplisit
interface AdminRentalData {
  id: number
  created_at: string
  tgl_mulai: string
  tgl_kembali: string
  total_harga: number
  status_transaksi: string
  bukti_pembayaran_url: string | null
  motorcycles: {
    merk: string
    model: string
    plat_nomor: string
  } | null
  // Definisi objek profiles untuk menampung nama dan email penyewa
  profiles: {
    nama: string | null
    email: string | null
  } | null
}

export default async function AdminDashboard() {
  // Buat supabase admin client secara aman (akan melempar error jika env tidak diset)
  let supabase
  let missingServiceKey = false

  try {
    supabase = getSupabaseAdmin()
  } catch (e) {
    // fallback: coba gunakan createClient() yang memakai session cookie (jika admin login)
    missingServiceKey = true
    supabase = await createClient()
  }

  // TAHAP 2: Query Select dengan Join ke tabel 'profiles'
  const { data, error } = await supabase
    .from('rentals')
    .select(`
      id,
      created_at,
      tgl_mulai,
      tgl_kembali,
      total_harga,
      status_transaksi,
      bukti_pembayaran_url,
      motorcycles (merk, model, plat_nomor),
      profiles (nama, email)
    `)
    .order('created_at', { ascending: false })

  // Casting data ke interface yang diperbarui
  const allRentals = data as unknown as AdminRentalData[]

  if (error) return <div className="p-10 text-red-500">Gagal memuat data admin: {error.message}</div>

  return (
    <div className="p-8 bg-slate-50 min-h-screen text-slate-900">
      
      {/* HEADER DASHBOARD */}
      <div className="mb-8 flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-slate-800 tracking-tight">Admin Dashboard</h1>
          <p className="text-slate-500">Pantau transaksi rental dan kelola unit motor.</p>
        </div>
      </div>

      {/* FORM TAMBAH MOTOR BARU */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 mb-8">
        <h2 className="text-sm font-black mb-4 text-slate-400 uppercase tracking-widest">Tambah Unit Motor Baru</h2>
        <form action={tambahMotor} className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <input name="merk" placeholder="Merk (Honda)" className="border border-slate-200 p-2 rounded text-sm outline-none focus:ring-2 focus:ring-blue-500 bg-slate-50" required />
          <input name="model" placeholder="Model (Vario)" className="border border-slate-200 p-2 rounded text-sm outline-none focus:ring-2 focus:ring-blue-500 bg-slate-50" required />
          <input name="plat_nomor" placeholder="Plat Nomor" className="border border-slate-200 p-2 rounded text-sm outline-none focus:ring-2 focus:ring-blue-500 bg-slate-50" required />
          <input name="harga_per_hari" type="number" placeholder="Harga/Hari" className="border border-slate-200 p-2 rounded text-sm outline-none focus:ring-2 focus:ring-blue-500 bg-slate-50" required />
          <input name="image_url" placeholder="URL Foto Motor" className="border border-slate-200 p-2 rounded text-sm outline-none focus:ring-2 focus:ring-blue-500 bg-slate-50" />
          <button type="submit" className="bg-slate-900 text-white rounded font-bold hover:bg-slate-800 transition py-2 text-sm">
            Simpan Motor
          </button>
        </form>
      </div>
      
      {/* TABEL TRANSAKSI RENTAL */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-white">
            <h2 className="font-bold text-slate-800">Daftar Transaksi Masuk</h2>
            <div className="flex items-center gap-2">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
              </span>
              <span className="text-[10px] text-blue-600 font-black uppercase tracking-tighter">Live Monitor</span>
            </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead className="bg-slate-900 text-slate-300">
              <tr>
                <th className="p-4 text-left text-[10px] font-black uppercase tracking-widest">Peminjam</th>
                <th className="p-4 text-left text-[10px] font-black uppercase tracking-widest">Motor</th>
                <th className="p-4 text-left text-[10px] font-black uppercase tracking-widest">Durasi</th>
                <th className="p-4 text-center text-[10px] font-black uppercase tracking-widest">Bukti</th>
                <th className="p-4 text-left text-[10px] font-black uppercase tracking-widest">Status</th>
                <th className="p-4 text-center text-[10px] font-black uppercase tracking-widest">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {allRentals?.map((rental) => (
                <tr key={rental.id} className="hover:bg-slate-50/50 transition-colors">
                  {/* TAHAP 4: Implementasi tampilan Nama & Email Penyewa secara aman */}
                  <td className="p-4">
                    <p className="font-bold text-slate-800 text-sm">
                      {rental.profiles?.nama || 'Penyewa Umum'}
                    </p>
                    <p className="text-[10px] text-slate-400 font-medium italic">
                      {rental.profiles?.email || 'Email tidak terdaftar'}
                    </p>
                  </td>
                  <td className="p-4">
                    <p className="text-slate-700 font-semibold text-sm">
                      {rental.motorcycles?.merk} {rental.motorcycles?.model}
                    </p>
                    <p className="text-[10px] font-mono text-slate-400">
                      {rental.motorcycles?.plat_nomor}
                    </p>
                  </td>
                  <td className="p-4 text-[11px] text-slate-600">
                    <div className="font-bold">{new Date(rental.tgl_mulai).toLocaleDateString('id-ID')}</div>
                    <div className="text-slate-300 py-0.5">sampai</div>
                    <div className="font-bold">{new Date(rental.tgl_kembali).toLocaleDateString('id-ID')}</div>
                  </td>
                  
                  <td className="p-4 text-center">
                    {rental.bukti_pembayaran_url ? (
                      <a 
                        href={rental.bukti_pembayaran_url} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-600 border border-emerald-100 px-3 py-1 rounded-full text-[9px] font-black hover:bg-emerald-100 transition shadow-sm"
                      >
                        VIEW IMAGE
                      </a>
                    ) : (
                      <span className="text-slate-300 text-[9px] font-black uppercase italic">No Data</span>
                    )}
                  </td>

                  <td className="p-4">
                    <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border ${
                      rental.status_transaksi === 'Menunggu Konfirmasi' ? 'bg-blue-50 text-blue-600 border-blue-100 animate-pulse' :
                      rental.status_transaksi === 'Lunas' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' :
                      'bg-slate-50 text-slate-400 border-slate-100'
                    }`}>
                      {rental.status_transaksi}
                    </span>
                  </td>
                  
                  <td className="p-4">
                    <div className="flex justify-center gap-2">
                      {rental.status_transaksi === 'Menunggu Konfirmasi' && (
                        <form action={async () => {
                          'use server'
                          await updateStatusRental(rental.id, 'Lunas')
                        }}>
                          <button className="bg-blue-600 text-white px-3 py-1.5 rounded-lg text-[10px] font-black hover:bg-blue-700 transition shadow-md uppercase active:scale-95">
                            Validasi Lunas
                          </button>
                        </form>
                      )}
                      
                      {rental.status_transaksi === 'Lunas' && (
                        <form action={async () => {
                          'use server'
                          await updateStatusRental(rental.id, 'Selesai')
                        }}>
                          <button className="bg-slate-800 text-white px-3 py-1.5 rounded-lg text-[10px] font-black hover:bg-slate-900 transition shadow-md uppercase active:scale-95">
                            Selesaikan
                          </button>
                        </form>
                      )}

                      {rental.status_transaksi === 'Selesai' && (
                        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest opacity-50">Archived</span>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {(!allRentals || allRentals.length === 0) && (
          <div className="text-center py-20 bg-slate-50/50">
            <p className="text-slate-400 italic text-sm">Belum ada transaksi rental masuk.</p>
          </div>
        )}
      </div>
    </div>
  )
}