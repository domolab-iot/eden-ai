import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase-server'
import { createCheckoutSession } from '@/lib/stripe'
import { getPrice } from '@/lib/pricing'
import type { PlanFormData } from '@/types'

export async function POST(req: NextRequest) {
  try {
    const { planId, userId, email } = await req.json()

    const supabase = createServiceClient()
    const { data: plan } = await supabase
      .from('plans')
      .select('id, form_data')
      .eq('id', planId)
      .single()

    if (!plan) {
      return NextResponse.json({ error: 'Plan not found' }, { status: 404 })
    }

    const formData = plan.form_data as PlanFormData
    const { amount, label } = getPrice(formData.superficie)

    const session = await createCheckoutSession({ planId, userId, email, amount, label })

    return NextResponse.json({ url: session.url })
  } catch (err) {
    console.error('checkout error', err)
    return NextResponse.json({ error: 'Internal error' }, { status: 500 })
  }
}
