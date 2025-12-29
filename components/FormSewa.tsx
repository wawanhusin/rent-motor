// components/FormSewa.tsx
"use client"

import { useState } from "react"
import { buatPesananRental } from "@/app/peminjam/actions"

interface MotorProps {
  id: string;
  harga_per_hari: number;
}

export default function FormSewa({ motor }: { motor: MotorProps }) {
  const hariIni = new Date().toISOString().split("T")[0]
  const [tglMulai, setTglMulai] = useState("")
  const [tglKembali, setTglKembali] = useState("")

  // LOGIKA BARU: Hitung langsung tanpa useEffect
  // Ini akan menghapus garis merah di VS Code Anda selamanya
  let totalEstimasi = 0
  if (tglMulai && tglKembali) {
    const mulai = new Date(tglMulai)
    const kembali = new Date(tglKembali)
    const diffTime = kembali.getTime() - mulai.getTime()
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    
    if (diffDays > 0) {
      totalEstimasi = diffDays * motor.harga_per_hari
    }
  }

  return (
    <form action={buatPesananRental} className="flex flex-col gap-3 mt-4 p-4 border rounded-xl bg-slate-50 text-slate-900">
      <input type="hidden" name="motor_id" value={motor.id} />
      <input type="hidden" name="total_harga" value={totalEstimasi} />

      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="text-[10px] font-bold uppercase text-slate-500">Tgl Mulai</label>
          <input 
            type="date" name="tgl_mulai" min={hariIni} required 
            value={tglMulai} onChange={(e) => setTglMulai(e.target.value)}
            className="w-full border p-2 rounded-lg text-xs" 
          />
        </div>
        <div>
          <label className="text-[10px] font-bold uppercase text-slate-500">Tgl Kembali</label>
          <input 
            type="date" name="tgl_kembali" min={tglMulai || hariIni} required 
            value={tglKembali} onChange={(e) => setTglKembali(e.target.value)}
            className="w-full border p-2 rounded-lg text-xs" 
          />
        </div>
      </div>

      {totalEstimasi > 0 && (
        <div className="bg-blue-600 p-3 rounded-lg text-white mt-2">
          <p className="text-[10px] font-bold uppercase opacity-80">Estimasi Total:</p>
          <p className="text-lg font-black tracking-tight">Rp {totalEstimasi.toLocaleString('id-ID')}</p>
        </div>
      )}

      <button 
        type="submit" disabled={totalEstimasi <= 0}
        className={`py-2 rounded-xl font-bold mt-2 text-sm ${
          totalEstimasi > 0 ? "bg-slate-800 text-white hover:bg-slate-700" : "bg-slate-200 text-slate-400 cursor-not-allowed"
        }`}
      >
        Sewa Sekarang
      </button>
    </form>
  )
}