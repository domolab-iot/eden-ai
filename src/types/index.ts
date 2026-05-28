export type SpaceType = 'balcon' | 'terrasse' | 'jardin' | 'cour'
export type Superficie = '<10' | '10-25' | '25-50' | '50-100' | '100-200' | '200+'
export type Exposition = 'plein-soleil' | 'mi-ombre' | 'ombre'
export type TypeSol = 'argileux' | 'sableux' | 'limoneux' | 'calcaire' | 'tourbeux'
export type Style = 'naturel' | 'contemporain' | 'potager' | 'zen' | 'provencal'
export type FormesMassif = 'organique' | 'geometrique'
export type Infrastructure = 'terrasse' | 'pergola' | 'sentier-pave' | 'rochers'
export type ConsommationEau = 'faible' | 'moderee' | 'elevee' | 'ecologique'
export type SalonJardin = 'aucun' | '4' | '6' | '8+'
export type TableChaises = 'aucun' | '4' | '6' | '8+'
export type NbTransat = 0 | 1 | 2 | 3

export interface CadastreParcelle {
  geojson: object
  lat: number
  lng: number
  superficieM2: number
}

export interface PhotoPosition {
  photoIndex: number
  lat: number
  lng: number
  azimuth: number
}

export interface PlanFormData {
  // Step 1
  spaceType: SpaceType
  superficie: Superficie
  dimensions: string
  adresse: string
  // Step 2
  exposition: Exposition
  typeSol: TypeSol
  massifBas: boolean
  // Step 3
  formesMassif: FormesMassif
  infrastructures: Infrastructure[]
  salonJardin: SalonJardin
  tableChaises: TableChaises
  nbTransat: NbTransat
  parasol: boolean
  voileOmbrage: boolean
  hamac: boolean
  style: Style
  couleursEviter: string
  couleursUtiliser: string
  niveauEntretien: number
  consommationEau: ConsommationEau
  // Step 4
  photoUrls: string[]
  photoPositions: PhotoPosition[]
  annotationUrl: string | null
  budget: number
}

export interface PlantInfo {
  nom: string
  nomLatin: string
  description: string
  conseils: string
}

export interface PlanStats {
  nombrePlantes: number
  nombreVarietes: number
  m3Transport: number
  consommationEauAnnuelle: string
  tempsInstallation: string
  fourchettePrix: { min: number; max: number }
}

export interface GardenPlan {
  titre: string
  description: string
  plantes: PlantInfo[]
  etapesInstallation: string[]
  budgetEstime: string
  conseilsArrosage: string
  evolutionDansLeTemps: string
  stats: PlanStats
}

export interface Plan {
  id: string
  user_id: string | null
  form_data: PlanFormData
  claude_result: GardenPlan | null
  gemini_image_url: string | null
  photo_urls: string[]
  annotation_url: string | null
  paid: boolean
  customer_email: string | null
  created_at: string
}
