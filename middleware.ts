// middleware.ts
import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
  // Gunakan 'const' karena variabel response tidak di-reassign
  const response = NextResponse.next({
    request,
  })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (cookiesToSet) => {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
        },
      },
    }
  )

  const { data: { user } } = await supabase.auth.getUser()

  // 1. Proteksi halaman dalam: Jika belum login, lempar ke /login
  if (!user && (request.nextUrl.pathname.startsWith('/peminjam') || request.nextUrl.pathname.startsWith('/admin'))) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  // 2. Proteksi khusus Admin: Pastikan hanya email admin yang bisa masuk /admin
  if (user && request.nextUrl.pathname.startsWith('/admin') && user.email !== 'admin@email.com') {
    return NextResponse.redirect(new URL('/peminjam', request.url))
  }

  // 3. Jika sudah login dan mencoba ke /login, lempar ke /peminjam
  if (user && request.nextUrl.pathname === '/login') {
    return NextResponse.redirect(new URL('/peminjam', request.url))
  }

  return response
}

export const config = {
  matcher: ['/peminjam/:path*', '/admin/:path*', '/login'],
}