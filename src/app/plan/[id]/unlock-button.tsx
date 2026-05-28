'use client'

import { useState } from 'react'
import AuthModal from '@/components/auth-modal'
import { createBrowserSupabase } from '@/lib/supabase-client'

interface Props {
  planId: string
  priceLabel: string
}

export default function UnlockButton({ planId, priceLabel }: Props) {
  const [showAuth, setShowAuth] = useState(false)
  const [loading, setLoading] = useState(false)

  const startCheckout = async () => {
    setLoading(true)
    const supabase = createBrowserSupabase()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      setShowAuth(true)
      setLoading(false)
      return
    }

    await doCheckout(user.id, user.email)
  }

  const doCheckout = async (userId: string, email?: string) => {
    setLoading(true)
    const res = await fetch('/api/checkout', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ planId, userId, email }),
    })
    if (!res.ok) { setLoading(false); return }
    const { url } = await res.json()
    window.location.href = url
  }

  const handleAuthSuccess = async () => {
    setShowAuth(false)
    const supabase = createBrowserSupabase()
    const { data: { user } } = await supabase.auth.getUser()
    if (user) await doCheckout(user.id, user.email ?? undefined)
  }

  return (
    <>
      <button
        onClick={startCheckout}
        disabled={loading}
        className="px-8 py-4 bg-emerald-600 text-white text-lg font-bold rounded-2xl hover:bg-emerald-700 disabled:opacity-50 transition-colors shadow-lg shadow-emerald-200"
      >
        {loading ? '⏳ Chargement...' : `Débloquer mon plan — ${priceLabel}`}
      </button>
      <p className="text-xs text-stone-400 mt-3">Paiement sécurisé · Accès immédiat · Compte requis</p>

      {showAuth && (
        <AuthModal
          onSuccess={handleAuthSuccess}
          onClose={() => setShowAuth(false)}
        />
      )}
    </>
  )
}
