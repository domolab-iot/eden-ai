'use client'

import { useEffect, useRef } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import LoadingSequence from '@/components/loading-sequence'
import { Suspense } from 'react'

function ChargementInner() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const planId = searchParams.get('id')
  const redirected = useRef(false)

  useEffect(() => {
    if (!planId) {
      router.replace('/creer')
      return
    }
    const timeout = setTimeout(() => {
      if (!redirected.current) {
        redirected.current = true
        router.replace(`/plan/${planId}`)
      }
    }, 6000)
    return () => clearTimeout(timeout)
  }, [planId, router])

  return (
    <div className="flex flex-col min-h-screen items-center justify-center bg-gradient-to-b from-emerald-50 to-stone-50 px-6">
      <div className="text-center max-w-md">
        <div className="text-5xl mb-4">🌿</div>
        <h1 className="text-2xl font-bold text-stone-900 mb-2">Votre plan est en cours de création</h1>
        <p className="text-stone-500 mb-8 text-sm">Notre IA analyse votre espace et sélectionne les meilleures plantes pour vous.</p>
        <LoadingSequence />
      </div>
    </div>
  )
}

export default function ChargementPage() {
  return (
    <Suspense>
      <ChargementInner />
    </Suspense>
  )
}
