import type { Superficie } from '@/types'

const PRICING: Record<Superficie, { amount: number; label: string }> = {
  '<10':     { amount: 2900,  label: '29€' },
  '10-25':   { amount: 4900,  label: '49€' },
  '25-50':   { amount: 7900,  label: '79€' },
  '50-100':  { amount: 9900,  label: '99€' },
  '100-200': { amount: 14900, label: '149€' },
  '200+':    { amount: 19900, label: '199€' },
}

export function getPrice(superficie: Superficie) {
  return PRICING[superficie]
}
