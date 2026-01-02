import { createClient } from '../../../utils/supabase/server'
import { uploadBuktiPembayaran } from '../actions' // Pastikan fungsi ini sudah di-export di actions.ts

// 1. Definisikan struktur data agar TypeScript tidak error
interface RentalData {
  id: number
  tgl_mulai: string
  tgl_kembali: string
  total_harga: number
  status_transaksi: string
  bukti_pembayaran_url: string | null // Kolom untuk menyimpan link gambar bukti
  motorcycles: {
    merk: string
    model: string
    plat_nomor: string
  } | null
}

export default async function RiwayatSewaPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  // Jika user belum login, tampilkan pesan dan link ke halaman login
  if (!user) {
    return (
      <div className="p-8 bg-white min-h-screen text-slate-900">
        <div className="text-center py-20">
          <p className="text-slate-500">Silakan <a href="/login" className="text-blue-600 underline">login</a> untuk melihat riwayat sewa Anda.</p>
        </div>
      </div>
    )
  }

  // 2. Ambil data rentals beserta relasi motorcycles
  const { data, error } = await supabase
    .from('rentals')
    .select(`
      id,
      tgl_mulai,
      tgl_kembali,
      total_harga,
      status_transaksi,
      bukti_pembayaran_url,
      motorcycles (merk, model, plat_nomor)
    `)
    .eq('user_id', user?.id)
    .order('created_at', { ascending: false })

  const rentals = data as unknown as RentalData[]

  if (error) return <div className="p-10 text-red-500 text-center">Gagal memuat riwayat: {error.message}</div>

  return (
    <div className="p-8 bg-white min-h-screen text-slate-900">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Riwayat Sewa Saya</h1>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-200 shadow-sm">
        <table className="w-full border-collapse bg-white">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="p-4 text-left text-xs font-bold text-slate-500 uppercase">Motor & Detail Bayar</th>
              <th className="p-4 text-left text-xs font-bold text-slate-500 uppercase">Mulai</th>
              <th className="p-4 text-left text-xs font-bold text-slate-500 uppercase">Selesai</th>
              <th className="p-4 text-left text-xs font-bold text-slate-500 uppercase">Total Harga</th>
              <th className="p-4 text-left text-xs font-bold text-slate-500 uppercase">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {rentals?.map((item) => (
              <tr key={item.id} className="hover:bg-slate-50/50 transition-colors">
                <td className="p-4">
                  <div className="mb-2">
                    <p className="font-bold text-slate-800 leading-none">
                      {item.motorcycles?.merk} {item.motorcycles?.model}
                    </p>
                    <p className="text-[10px] text-slate-400 font-mono mt-1">
                      {item.motorcycles?.plat_nomor}
                    </p>
                  </div>

                  {/* FORM UPLOAD: Hanya muncul jika status masih 'Belum Bayar' */}
                  {item.status_transaksi === 'Belum Bayar' && (
                    <div className="mt-4 p-3 bg-slate-50 rounded-lg border border-dashed border-slate-300 max-w-xs shadow-inner">
                      <p className="text-[9px] font-black mb-2 text-slate-500 uppercase tracking-widest">Aksi: Upload Bukti Transfer</p>
                      <form action={uploadBuktiPembayaran} className="flex flex-col gap-2">
                        <input type="hidden" name="rentalId" value={item.id} />
                        <input 
                          type="file" 
                          name="file" 
                          accept="image/*" 
                          required 
                          className="text-[10px] text-slate-500 file:mr-2 file:py-1 file:px-3 file:rounded-full file:border-0 file:bg-blue-600 file:text-white file:text-[9px] file:font-bold hover:file:bg-blue-700 cursor-pointer"
                        />
                        <button className="bg-slate-800 text-white px-3 py-1.5 rounded-md text-[10px] font-bold hover:bg-slate-700 transition-all active:scale-95">
                          Kirim Bukti Pembayaran
                        </button>
                      </form>
                    </div>
                  )}

                  {/* Tampilan Link jika Bukti sudah pernah diunggah */}
                  {item.bukti_pembayaran_url && (
                    <div className="mt-2">
                      <a 
                        href={item.bukti_pembayaran_url} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-[10px] text-blue-600 hover:text-blue-800 hover:underline flex items-center gap-1 font-bold"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        Bukti Terkirim (Lihat Gambar)
                      </a>
                    </div>
                  )}
                </td>
                <td className="p-4 text-sm text-slate-600 align-top">
                  {new Date(item.tgl_mulai).toLocaleDateString('id-ID')}
                </td>
                <td className="p-4 text-sm text-slate-600 align-top">
                  {new Date(item.tgl_kembali).toLocaleDateString('id-ID')}
                </td>
                <td className="p-4 font-bold text-orange-600 align-top text-sm">
                  Rp {Number(item.total_harga).toLocaleString('id-ID')}
                </td>
                <td className="p-4 align-top">
                  <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-tighter ${
                    item.status_transaksi === 'Belum Bayar' ? 'bg-red-50 text-red-600 border border-red-100' :
                    item.status_transaksi === 'Menunggu Konfirmasi' ? 'bg-blue-50 text-blue-600 border border-blue-100 animate-pulse' :
                    'bg-green-50 text-green-600 border border-green-100'
                  }`}>
                    {item.status_transaksi}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        
        {(!rentals || rentals.length === 0) && (
          <div className="text-center py-20 bg-slate-50">
            <p className="text-slate-400 italic text-sm">Belum ada riwayat sewa motor.</p>
          </div>
        )}
      </div>
    </div>
  )
}