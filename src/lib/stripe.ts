import Stripe from 'stripe'

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2026-05-27.dahlia',
})

export async function createCheckoutSession({
  planId,
  userId,
  email,
  amount,
  label,
}: {
  planId: string
  userId: string
  email?: string
  amount: number
  label: string
}) {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL!
  return stripe.checkout.sessions.create({
    mode: 'payment',
    customer_email: email,
    line_items: [
      {
        price_data: {
          currency: 'eur',
          unit_amount: amount,
          product_data: { name: `Plan jardin Edenia — ${label}` },
        },
        quantity: 1,
      },
    ],
    metadata: { planId, userId },
    success_url: `${appUrl}/merci?plan_id=${planId}`,
    cancel_url: `${appUrl}/plan/${planId}`,
  })
}
