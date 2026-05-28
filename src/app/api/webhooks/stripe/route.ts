import { NextRequest, NextResponse } from 'next/server'
import { stripe } from '@/lib/stripe'
import { createServiceClient } from '@/lib/supabase-server'
import Stripe from 'stripe'

export async function POST(req: NextRequest) {
  const body = await req.text()
  const sig = req.headers.get('stripe-signature')!

  let event: Stripe.Event
  try {
    event = stripe.webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET!)
  } catch {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object as Stripe.Checkout.Session
    const planId = session.metadata?.planId
    const userId = session.metadata?.userId

    if (planId) {
      const supabase = createServiceClient()
      await supabase
        .from('plans')
        .update({
          paid: true,
          user_id: userId || null,
          customer_email: session.customer_email,
          stripe_session_id: session.id,
        })
        .eq('id', planId)
    }
  }

  return NextResponse.json({ received: true })
}
