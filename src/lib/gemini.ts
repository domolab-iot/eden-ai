import { GoogleGenerativeAI } from '@google/generative-ai'
import type { PlanFormData } from '@/types'
import { createServiceClient } from './supabase-server'

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!)

const STYLE_LABELS: Record<string, string> = {
  naturel: 'naturel et champêtre',
  contemporain: 'contemporain et épuré',
  potager: 'potager productif',
  zen: 'zen et minimaliste',
  provencal: 'provençal et méditerranéen',
}

export async function generateGardenImage(
  formData: PlanFormData,
  annotationUrl: string | null
): Promise<string | null> {
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash-exp' })

    const styleLabel = STYLE_LABELS[formData.style] || formData.style
    const formeLabel = formData.formesMassif === 'organique' ? 'aux formes organiques et courbes' : 'aux lignes géométriques et droites'
    const eauLabel = formData.consommationEau === 'ecologique' ? 'avec des plantes résistantes à la sécheresse' : ''

    const prompt = `Une photo réaliste d'un jardin ${styleLabel} ${formeLabel}, vue légèrement en hauteur. Style photographique professionnel, lumière naturelle dorée en fin de journée. ${
      formData.infrastructures.includes('terrasse') ? 'Avec une terrasse.' : ''
    } ${
      formData.infrastructures.includes('pergola') ? 'Avec une pergola.' : ''
    } ${eauLabel}. Palette de couleurs : ${formData.couleursUtiliser || 'verts, blancs et touches de violet'}. Jardin français bien entretenu, perspective réaliste, haute résolution.`

    const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [
      { text: prompt },
    ]

    if (annotationUrl) {
      try {
        const res = await fetch(annotationUrl)
        if (res.ok) {
          const buffer = await res.arrayBuffer()
          const base64 = Buffer.from(buffer).toString('base64')
          parts.push({
            inlineData: { mimeType: 'image/png', data: base64 },
          })
          parts.push({
            text: "Utilise cette image annotée comme référence de mise en page de l'espace.",
          })
        }
      } catch {
        // skip
      }
    }

    const result = await model.generateContent(parts)
    const response = result.response
    const imagePart = response.candidates?.[0]?.content?.parts?.find(
      (p: { inlineData?: { mimeType: string; data: string } }) => p.inlineData?.mimeType?.startsWith('image/')
    )
    if (!imagePart?.inlineData) return null

    const imageBuffer = Buffer.from(imagePart.inlineData.data, 'base64')
    const supabase = createServiceClient()
    const fileName = `garden-${Date.now()}.jpg`

    const { error } = await supabase.storage
      .from('plan-uploads')
      .upload(fileName, imageBuffer, { contentType: 'image/jpeg' })

    if (error) return null

    const { data } = supabase.storage.from('plan-uploads').getPublicUrl(fileName)
    return data.publicUrl
  } catch {
    return null
  }
}
