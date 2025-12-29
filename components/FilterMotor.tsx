// components/FilterMotor.tsx
'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { useTransition } from 'react'

export default function FilterMotor() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [isPending, startTransition] = useTransition()

  function handleFilter(query: string, sort: string) {
    const params = new URLSearchParams(searchParams.toString())
    
    if (query) params.set('search', query)
    else params.delete('search')
    
    if (sort) params.set('sort', sort)
    else params.delete('sort')

    startTransition(() => {
      router.push(`/peminjam?${params.toString()}`)
    })
  }

  return (
    <div className="flex flex-col md:flex-row gap-4 mb-8 bg-white p-4 rounded-xl shadow-sm border border-slate-200">
      <div className="flex-1 relative">
        <input
          type="text"
          placeholder="Cari merk atau model (contoh: Vario)..."
          defaultValue={searchParams.get('search') || ''}
          onChange={(e) => handleFilter(e.target.value, searchParams.get('sort') || '')}
          className="w-full p-3 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
        />
      </div>
      <div className="md:w-64">
        <select
          defaultValue={searchParams.get('sort') || ''}
          onChange={(e) => handleFilter(searchParams.get('search') || '', e.target.value)}
          className="w-full p-3 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:ring-2 focus:ring-blue-500 outline-none cursor-pointer"
        >
          <option value="">Urutkan Harga</option>
          <option value="asc">Harga: Termurah</option>
          <option value="desc">Harga: Termahal</option>
        </select>
      </div>
      {isPending && <span className="text-xs text-blue-500 animate-pulse self-center font-medium">Memuat...</span>}
    </div>
  )
}