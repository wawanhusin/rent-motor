// app/admin/motorcycles/page.tsx
import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'
import TombolHapusMotor from '@/components/TombolHapusMotor'

export default async function KelolaMotorPage() {
  const supabase = await createClient()
  const { data: motorcycles } = await supabase.from('motorcycles').select('*')

  // Server Action untuk menghapus data
  async function hapusMotorAction(id: string) {
    'use server'
    const supabase = await createClient()
    await supabase.from('motorcycles').delete().eq('id', id)
    
    // Refresh data agar tabel langsung terupdate
    revalidatePath('/admin/motorcycles')
    revalidatePath('/peminjam')
  }

  return (
    <div className="p-8 bg-slate-50 min-h-screen text-slate-900">
      <h1 className="text-2xl font-bold mb-6 text-slate-800">Kelola Armada Motor</h1>
      
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden text-slate-900">
        <table className="w-full text-left">
          <thead className="bg-slate-800 text-white text-sm">
            <tr>
              <th className="p-4 font-semibold">Motor</th>
              <th className="p-4 font-semibold">Plat Nomor</th>
              <th className="p-4 font-semibold text-center">Status</th>
              <th className="p-4 text-center font-semibold">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-slate-900">
            {motorcycles?.map((motor) => (
              <tr key={motor.id} className="hover:bg-slate-50 transition-colors">
                <td className="p-4">
                    <span className="font-bold">{motor.merk}</span> {motor.model}
                </td>
                <td className="p-4 font-mono text-sm text-slate-600">{motor.plat_nomor}</td>
                <td className="p-4 text-center">
                  <span className={`px-2 py-1 rounded-full text-[10px] font-black uppercase ${
                    motor.status === 'tersedia' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                  }`}>
                    {motor.status}
                  </span>
                </td>
                <td className="p-4 text-center">
                  {/* Memasukkan Client Component ke dalam tabel Server Component */}
                  <TombolHapusMotor id={motor.id} hapusAction={hapusMotorAction} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        
        {motorcycles?.length === 0 && (
          <div className="p-20 text-center text-slate-400 italic bg-white">
            Belum ada armada motor terdaftar.
          </div>
        )}
      </div>
    </div>
  )
}