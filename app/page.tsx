// app/page.tsx
import { redirect } from 'next/navigation';

export default function Home() {
  // Langsung arahkan user ke halaman daftar motor
  redirect('/peminjam');
}