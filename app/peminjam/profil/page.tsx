// app/peminjam/profil/page.tsx
import { createClient } from '@/utils/supabase/server'
import { updateProfile, updatePassword } from './actions'

export default async function ProfilPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  // Ambil data dari tabel profiles
  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user?.id)
    .single()

  const isAdmin = user?.email === 'admin@email.com'

  return (
    <div className="bg-slate-900 min-h-screen p-8 text-white">
      <div className="max-w-2xl mx-auto bg-slate-800 p-8 rounded-2xl shadow-xl border border-slate-700">
        <h1 className="text-3xl font-bold mb-8">Profil Saya</h1>

        {/* Tampilan Foto Profil */}
        <div className="flex items-center gap-6 mb-10 pb-8 border-b border-slate-700">
          <div className="w-20 h-20 rounded-full bg-slate-600 border-2 border-blue-500 overflow-hidden flex items-center justify-center">
            {profile?.avatar_url ? (
              <img src={profile.avatar_url} alt="Avatar" className="w-full h-full object-cover" />
            ) : (
              <span className="text-3xl font-bold">{user?.email?.[0].toUpperCase()}</span>
            )}
          </div>
          <div>
            <p className="text-sm text-slate-400 font-bold uppercase tracking-tight">Email</p>
            <p className="text-lg font-medium">{user?.email}</p>
          </div>
        </div>

        {/* Form khusus user biasa (Bukan Admin) */}
        {!isAdmin ? (
          <div className="space-y-8">
            <form action={updateProfile} className="space-y-4">
              <h2 className="text-sm font-bold text-blue-400 uppercase tracking-widest">Data Diri</h2>
              <input 
                name="nama"
                defaultValue={profile?.nama || ""}
                placeholder="Nama Lengkap"
                className="w-full bg-slate-700 border border-slate-600 p-3 rounded-lg outline-none focus:ring-2 focus:ring-blue-500" 
              />
              <input 
                name="avatar_url"
                defaultValue={profile?.avatar_url || ""}
                placeholder="URL Foto Profil"
                className="w-full bg-slate-700 border border-slate-600 p-3 rounded-lg outline-none focus:ring-2 focus:ring-blue-500" 
              />
              <button className="bg-blue-600 hover:bg-blue-700 px-6 py-2 rounded-lg font-bold transition">
                Simpan Profil
              </button>
            </form>

            <form action={updatePassword} className="space-y-4 pt-8 border-t border-slate-700">
              <h2 className="text-sm font-bold text-red-400 uppercase tracking-widest">Keamanan</h2>
              <input 
                name="password"
                type="password"
                placeholder="Password Baru"
                className="w-full bg-slate-700 border border-slate-600 p-3 rounded-lg outline-none focus:ring-2 focus:ring-red-500" 
              />
              <input 
                name="confirmPassword"
                type="password"
                placeholder="Konfirmasi Password"
                className="w-full bg-slate-700 border border-slate-600 p-3 rounded-lg outline-none focus:ring-2 focus:ring-red-500" 
              />
              <button className="bg-red-600 hover:bg-red-700 px-6 py-2 rounded-lg font-bold transition">
                Ganti Password
              </button>
            </form>
          </div>
        ) : (
          <p className="text-yellow-500 italic text-sm">Mode Admin: Perubahan profil dinonaktifkan.</p>
        )}
      </div>
    </div>
  )
}