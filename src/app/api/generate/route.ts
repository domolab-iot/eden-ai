import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase-server'
import { generateGardenPlan } from '@/lib/claude'
import { generateGardenImage } from '@/lib/gemini'
import type { PlanFormData } from '@/types'

export const maxDuration = 60

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const formData: PlanFormData = body.formData

    const supabase = createServiceClient()

    // Insert empty plan to get an ID immediately
    const { data: plan, error: insertError } = await supabase
      .from('plans')
      .insert({ form_data: formData, photo_urls: formData.photoUrls })
      .select('id')
      .single()

    if (insertError || !plan) {
      return NextResponse.json({ error: 'Failed to create plan' }, { status: 500 })
    }

    // Run AI generation in parallel
    const [claudeResult, geminiImageUrl] = await Promise.all([
      generateGardenPlan(formData, formData.photoUrls, formData.annotationUrl),
      generateGardenImage(formData, formData.annotationUrl),
    ])

    await supabase
      .from('plans')
      .update({
        claude_result: claudeResult,
        gemini_image_url: geminiImageUrl,
        annotation_url: formData.annotationUrl,
      })
      .eq('id', plan.id)

    return NextResponse.json({ planId: plan.id })
  } catch (err) {
    console.error('generate error', err)
    return NextResponse.json({ error: 'Internal error' }, { status: 500 })
  }
}
