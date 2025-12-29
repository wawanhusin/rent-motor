'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { logout } from '@/app/login/actions'

export default function Navbar({ userEmail }: { userEmail?: string }) {
  const pathname = usePathname()

  // Navbar otomatis hilang di halaman login
  if (pathname === '/login') return null

  const isAdmin = userEmail === 'admin@email.com'

  return (
    <nav className="bg-slate-900 text-white p-4 shadow-md">
      <div className="max-w-6xl mx-auto flex justify-between items-center">
        <div className="flex gap-6 items-center">
          <Link href="/peminjam" className="text-xl font-extrabold tracking-tighter hover:text-blue-400 transition">
            ANRAZ<span className="text-blue-500">MOTORent</span>
          </Link>
          
          <div className="hidden md:flex gap-4 text-sm font-medium">
            <Link href="/peminjam" className="hover:text-blue-400">Daftar Motor</Link>
            <Link href="/peminjam/riwayat" className="hover:text-blue-400">Riwayat Sewa</Link>
            <Link href="/peminjam/profil" className="hover:text-blue-400">Profil</Link>
            {isAdmin && (
  <div className="flex gap-4">
    <Link href="/admin" className="text-yellow-400 hover:text-yellow-300 font-bold">
      Transaksi
    </Link>
    <Link href="/admin/motorcycles" className="text-yellow-400 hover:text-yellow-300 font-bold">
      Armada Motor
    </Link>
  </div>
)}
          </div>
        </div>

        <div className="flex items-center gap-4">
          <span className="text-xs text-slate-400 hidden sm:block">{userEmail}</span>
          {userEmail && (
            <form action={logout}>
              <button type="submit" className="bg-red-600 hover:bg-red-700 px-4 py-1.5 rounded-lg text-sm font-bold transition">
                Logout
              </button>
            </form>
          )}
        </div>
      </div>
    </nav>
  )
}