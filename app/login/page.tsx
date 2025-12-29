// app/login/page.tsx
import { login, signup } from './actions'

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 p-6">
      <div className="w-full max-w-md space-y-8 rounded-2xl bg-white p-10 shadow-xl border border-gray-200 text-slate-900">
        <div className="text-center">
          <h1 className="text-3xl font-extrabold">Rental Motor</h1>
          <p className="mt-2 text-sm text-slate-600">Silakan masuk untuk mulai menyewa</p>
        </div>
        
        <form className="mt-8 space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
            <input 
              name="email" 
              type="email" 
              required 
              className="w-full border border-slate-300 p-3 rounded-lg outline-none focus:ring-2 focus:ring-blue-500" 
              placeholder="nama@email.com" 
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
            <input 
              name="password" 
              type="password" 
              required 
              className="w-full border border-slate-300 p-3 rounded-lg outline-none focus:ring-2 focus:ring-blue-500" 
              placeholder="••••••••" 
            />
          </div>

          <div className="flex flex-col gap-3 pt-4">
            <button 
              formAction={login} 
              className="w-full bg-blue-600 text-white p-3 rounded-lg font-bold hover:bg-blue-700 transition"
            >
              Masuk (Login)
            </button>
            <button 
              formAction={signup} 
              className="w-full border border-slate-300 text-slate-700 p-3 rounded-lg font-semibold hover:bg-slate-50 transition"
            >
              Daftar Akun Baru
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}