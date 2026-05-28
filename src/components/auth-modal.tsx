'use client'

import { useState } from 'react'
import { createBrowserSupabase } from '@/lib/supabase-client'

interface Props {
  onSuccess: () => void
  onClose: () => void
}

type Mode = 'signin' | 'signup'
type State = 'idle' | 'loading' | 'error'

export default function AuthModal({ onSuccess, onClose }: Props) {
  const [mode, setMode] = useState<Mode>('signup')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [state, setState] = useState<State>('idle')
  const [errorMsg, setErrorMsg] = useState('')

  const supabase = createBrowserSupabase()

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault()
    setState('loading')
    setErrorMsg('')

    const fn = mode === 'signup'
      ? supabase.auth.signUp({ email, password })
      : supabase.auth.signInWithPassword({ email, password })

    const { error } = await fn

    if (error) {
      setState('error')
      setErrorMsg(error.message)
      return
    }
    setState('idle')
    onSuccess()
  }

  const handleOAuth = async (provider: 'google' | 'apple') => {
    setState('loading')
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || window.location.origin
    const { error } = await supabase.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo: `${appUrl}/auth/callback`,
        queryParams: { next: window.location.pathname + window.location.search },
      },
    })
    if (error) {
      setState('error')
      setErrorMsg(error.message)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-stone-400 hover:text-stone-600 text-xl"
        >
          ✕
        </button>

        <div className="mb-6 text-center">
          <div className="text-3xl mb-2">🌿</div>
          <h2 className="text-xl font-bold text-stone-900">
            {mode === 'signup' ? 'Créer votre compte' : 'Se connecter'}
          </h2>
          <p className="text-sm text-stone-500 mt-1">
            Pour sauvegarder et débloquer votre plan
          </p>
        </div>

        <div className="flex flex-col gap-3 mb-6">
          <button
            onClick={() => handleOAuth('google')}
            disabled={state === 'loading'}
            className="flex items-center justify-center gap-3 w-full py-3 border border-stone-200 rounded-xl hover:bg-stone-50 transition-colors font-medium text-stone-700 disabled:opacity-50"
          >
            <svg width="18" height="18" viewBox="0 0 48 48">
              <path fill="#4285F4" d="M45.12 24.5c0-1.56-.14-3.06-.4-4.5H24v8.51h11.84c-.51 2.75-2.06 5.08-4.39 6.64v5.52h7.11c4.16-3.83 6.56-9.47 6.56-16.17z"/>
              <path fill="#34A853" d="M24 46c5.94 0 10.92-1.97 14.56-5.33l-7.11-5.52c-1.97 1.32-4.49 2.1-7.45 2.1-5.73 0-10.58-3.87-12.32-9.07H4.34v5.7C7.96 41.07 15.4 46 24 46z"/>
              <path fill="#FBBC05" d="M11.68 28.18A13.97 13.97 0 0 1 10.8 24c0-1.45.25-2.85.68-4.18V14.1H4.34A23.93 23.93 0 0 0 0 24c0 3.86.92 7.5 2.56 10.73l7.12-6.55z"/>
              <path fill="#EA4335" d="M24 10.75c3.23 0 6.13 1.11 8.41 3.29l6.31-6.31C34.91 4.18 29.93 2 24 2 15.4 2 7.96 6.93 4.34 14.1l7.34 5.72c1.74-5.2 6.59-9.07 12.32-9.07z"/>
            </svg>
            Continuer avec Google
          </button>

          <button
            onClick={() => handleOAuth('apple')}
            disabled={state === 'loading'}
            className="flex items-center justify-center gap-3 w-full py-3 bg-black text-white rounded-xl hover:bg-stone-900 transition-colors font-medium disabled:opacity-50"
          >
            <svg width="16" height="18" viewBox="0 0 814 1000" fill="white">
              <path d="M788.1 340.9c-5.8 4.5-108.2 62.2-108.2 190.5 0 148.4 130.3 200.9 134.2 202.2-.6 3.2-20.7 71.9-68.7 141.9-42.8 61.6-87.5 123.1-155.5 123.1s-85.5-39.5-164-39.5c-76 0-103.7 40.8-165.9 40.8s-105-57.8-155.5-127.4C46 411.5 15 353.2 15 295.9c0-103.7 67.4-158.4 132.8-158.4 50 0 91.5 32.6 121.2 32.6 28.4 0 74.1-34.3 130.4-34.3 30.7 0 108.2 1.3 164 77.5zm-116.4-228.5c27.4-31.5 48.5-75.9 48.5-120.3 0-6.4-.5-12.9-1.9-18.1-45.7 1.9-99.3 30.4-131.7 65.7-25.7 28.3-50.2 71.7-50.2 116.7 0 7 1.3 13.9 1.9 16.2 3.2.6 8.4 1.3 13.5 1.3 40.8 0 91.5-26.8 120-61.5z"/>
            </svg>
            Continuer avec Apple
          </button>
        </div>

        <div className="flex items-center gap-3 mb-6">
          <div className="flex-1 h-px bg-stone-200" />
          <span className="text-xs text-stone-400">ou par e-mail</span>
          <div className="flex-1 h-px bg-stone-200" />
        </div>

        <form onSubmit={handleEmailAuth} className="flex flex-col gap-4">
          <input
            type="email"
            placeholder="votre@email.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full px-4 py-3 border border-stone-200 rounded-xl text-stone-900 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
          <input
            type="password"
            placeholder="Mot de passe (min. 8 caractères)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={8}
            className="w-full px-4 py-3 border border-stone-200 rounded-xl text-stone-900 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />

          {errorMsg && (
            <p className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg">{errorMsg}</p>
          )}

          <button
            type="submit"
            disabled={state === 'loading'}
            className="w-full py-3 bg-emerald-600 text-white rounded-xl font-semibold hover:bg-emerald-700 transition-colors disabled:opacity-50"
          >
            {state === 'loading'
              ? 'Chargement...'
              : mode === 'signup'
              ? 'Créer mon compte'
              : 'Se connecter'}
          </button>
        </form>

        <p className="text-center text-sm text-stone-500 mt-4">
          {mode === 'signup' ? 'Déjà un compte ?' : 'Pas encore de compte ?'}{' '}
          <button
            onClick={() => setMode(mode === 'signup' ? 'signin' : 'signup')}
            className="text-emerald-700 font-medium hover:underline"
          >
            {mode === 'signup' ? 'Se connecter' : "S'inscrire"}
          </button>
        </p>
      </div>
    </div>
  )
}
