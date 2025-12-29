// components/TombolHapusMotor.tsx
'use client'

import { useTransition } from 'react'

export default function TombolHapusMotor({ 
  id, 
  hapusAction 
}: { 
  id: string, 
  hapusAction: (id: string) => Promise<void> 
}) {
  const [isPending, startTransition] = useTransition()

  return (
    <button
      disabled={isPending}
      onClick={() => {
        if (confirm('Apakah Anda yakin ingin menghapus unit motor ini?')) {
          startTransition(async () => {
            await hapusAction(id)
          })
        }
      }}
      className={`text-xs font-bold transition p-2 ${
        isPending ? 'text-slate-300' : 'text-red-500 hover:text-red-700'
      }`}
    >
      {isPending ? 'Menghapus...' : 'Hapus Unit'}
    </button>
  )
}