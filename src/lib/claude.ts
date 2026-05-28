import Anthropic from '@anthropic-ai/sdk'
import type { PlanFormData, GardenPlan } from '@/types'
import { PLANTS } from '@/data/plants'

const client = new Anthropic()

const SYSTEM_PROMPT = `Tu es un expert paysagiste et designer de jardins. Tu crées des plans de jardinage détaillés, personnalisés et réalistes pour des clients français.

Tu dois répondre UNIQUEMENT avec un objet JSON valide, sans texte avant ou après, correspondant exactement au schéma suivant :
{
  "titre": "string (titre accrocheur du plan)",
  "description": "string (2-3 phrases de description générale)",
  "plantes": [
    {
      "nom": "string",
      "nomLatin": "string",
      "description": "string (rôle dans le jardin, caractéristiques)",
      "conseils": "string (plantation, entretien, associations)"
    }
  ],
  "etapesInstallation": ["string", ...],
  "budgetEstime": "string (fourchette réaliste)",
  "conseilsArrosage": "string",
  "evolutionDansLeTemps": "string (à 1 an, 3 ans, 5 ans)",
  "stats": {
    "nombrePlantes": number,
    "nombreVarietes": number,
    "m3Transport": number,
    "consommationEauAnnuelle": "string (ex: '2500-3500 L/an')",
    "tempsInstallation": "string (ex: '2-3 jours')",
    "fourchettePrix": { "min": number, "max": number }
  }
}

Règles :
- Sélectionne des plantes uniquement depuis la base de données fournie, sauf si aucune ne convient (dans ce cas tu peux en ajouter avec justification)
- Utilise les associations compagnes (plantesCompagnes) et évite les plantes incompatibles (plantesIncompatibles)
- Adapte les choix à l'exposition, type de sol, zone climatique (déduis-la de la ville en France), niveau d'entretien et consommation en eau
- Le budget fourni par l'utilisateur est un guide, mais donne une estimation réaliste même si elle dépasse légèrement
- m3Transport = volume total estimé des mottes et matériaux (calculé réalistement)
- La palette végétale doit correspondre au style souhaité
- Si des photos annotées sont fournies, tiens compte des zones : vert=conserver, rouge=transformer, orange=écran vis-à-vis
- Si des positions de prises de vue sont fournies, utilise-les pour comprendre les angles et zones du jardin`

export async function generateGardenPlan(
  formData: PlanFormData,
  photoUrls: string[],
  annotationUrl: string | null
): Promise<GardenPlan | null> {
  try {
    const content: Anthropic.MessageParam['content'] = []

    content.push({
      type: 'text',
      text: `Voici les données du projet jardin :\n${JSON.stringify(formData, null, 2)}\n\nGénère un plan jardin complet en JSON.`,
    })

    for (const url of photoUrls) {
      try {
        const res = await fetch(url)
        if (!res.ok) continue
        const buffer = await res.arrayBuffer()
        const base64 = Buffer.from(buffer).toString('base64')
        const mediaType = (res.headers.get('content-type') || 'image/jpeg') as
          | 'image/jpeg'
          | 'image/png'
          | 'image/webp'
          | 'image/gif'
        content.push({ type: 'image', source: { type: 'base64', media_type: mediaType, data: base64 } })
      } catch {
        // skip failed images
      }
    }

    if (annotationUrl) {
      try {
        const res = await fetch(annotationUrl)
        if (res.ok) {
          const buffer = await res.arrayBuffer()
          const base64 = Buffer.from(buffer).toString('base64')
          content.push({
            type: 'text',
            text: 'Image annotée (vert=conserver, rouge=remodeliser, orange=vis-à-vis) :',
          })
          content.push({ type: 'image', source: { type: 'base64', media_type: 'image/png', data: base64 } })
        }
      } catch {
        // skip
      }
    }

    const response = await client.messages.create({
      model: 'claude-opus-4-8',
      max_tokens: 4096,
      system: [
        {
          type: 'text',
          text: SYSTEM_PROMPT,
          cache_control: { type: 'ephemeral' },
        },
        {
          type: 'text',
          text: `Base de données des plantes disponibles :\n${JSON.stringify(PLANTS, null, 2)}`,
          cache_control: { type: 'ephemeral' },
        },
      ],
      messages: [{ role: 'user', content }],
    })

    const text = response.content.find((b) => b.type === 'text')?.text
    if (!text) return null

    const jsonMatch = text.match(/\{[\s\S]*\}/)
    if (!jsonMatch) return null

    return JSON.parse(jsonMatch[0]) as GardenPlan
  } catch {
    return null
  }
}
