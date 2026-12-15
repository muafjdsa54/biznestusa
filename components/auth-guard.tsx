'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { onAuthStateChanged } from 'firebase/auth'
import { auth } from '@/lib/firebase'

/** Only Firebase-authenticated users may see protected areas. Stored
 *  localStorage sessions are never trusted; unauthenticated visitors are
 *  redirected to /login. Email verification is not required (feature flag),
 *  but authentication is mandatory. */
export default function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const [state, setState] = useState<'checking' | 'authed'>('checking')
  useEffect(() => onAuthStateChanged(auth, (user) => {
    if (user) setState('authed')
    else router.replace('/login')
  }), [router])
  if (state !== 'authed') {
    return <div className="min-h-[50vh] flex items-center justify-center text-sm font-semibold text-slate-500">Checking your sign-in…</div>
  }
  return <>{children}</>
}
