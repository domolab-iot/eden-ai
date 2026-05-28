'use client'

import { useState } from 'react'

export default function CopyLink({ planId }: { planId: string }) {
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    await navigator.clipboard.writeText(`${window.location.origin}/merci?plan_id=${planId}`)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <button
      onClick={copy}
      className="px-4 py-2 text-sm font-medium border border-stone-200 rounded-full hover:bg-stone-50 transition-colors text-stone-600"
    >
      {copied ? '✓ Lien copié !' : '🔗 Copier le lien'}
    </button>
  )
}
