'use client'

import { useRef, useState, useEffect } from 'react'

type Tool = 'conserver' | 'remodeliser' | 'vis-a-vis' | 'effacer'
type BrushSize = 'S' | 'M' | 'L'

const TOOL_COLORS: Record<Tool, string> = {
  conserver: 'rgba(34,197,94,0.5)',
  remodeliser: 'rgba(239,68,68,0.5)',
  'vis-a-vis': 'rgba(249,115,22,0.5)',
  effacer: 'rgba(0,0,0,1)',
}

const BRUSH_PX: Record<BrushSize, number> = { S: 8, M: 18, L: 32 }

const TOOL_LABELS: Record<Tool, string> = {
  conserver: '🟢 Conserver',
  remodeliser: '🔴 Remodeliser',
  'vis-a-vis': '🟠 Vis-à-vis',
  effacer: '✏️ Effacer',
}

interface Props {
  imageSrc: string
  onExport: (dataUrl: string) => void
}

export default function AnnotationCanvas({ imageSrc, onExport }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [tool, setTool] = useState<Tool>('conserver')
  const [brushSize, setBrushSize] = useState<BrushSize>('M')
  const [painting, setPainting] = useState(false)
  const [imgSize, setImgSize] = useState({ w: 800, h: 500 })

  useEffect(() => {
    const img = new Image()
    img.onload = () => {
      const maxW = 800
      const ratio = img.height / img.width
      const w = Math.min(img.width, maxW)
      const h = Math.round(w * ratio)
      setImgSize({ w, h })
      const ctx = canvasRef.current?.getContext('2d')
      if (!ctx) return
      ctx.clearRect(0, 0, w, h)
    }
    img.src = imageSrc
  }, [imageSrc])

  const getPos = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!
    const rect = canvas.getBoundingClientRect()
    const scaleX = canvas.width / rect.width
    const scaleY = canvas.height / rect.height
    if ('touches' in e) {
      return {
        x: (e.touches[0].clientX - rect.left) * scaleX,
        y: (e.touches[0].clientY - rect.top) * scaleY,
      }
    }
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    }
  }

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!painting) return
    const ctx = canvasRef.current?.getContext('2d')
    if (!ctx) return
    const { x, y } = getPos(e)
    ctx.globalCompositeOperation = tool === 'effacer' ? 'destination-out' : 'source-over'
    ctx.fillStyle = TOOL_COLORS[tool]
    ctx.beginPath()
    ctx.arc(x, y, BRUSH_PX[brushSize], 0, Math.PI * 2)
    ctx.fill()
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-2">
        {(Object.keys(TOOL_LABELS) as Tool[]).map((t) => (
          <button
            key={t}
            onClick={() => setTool(t)}
            className={`px-3 py-1.5 rounded-full text-sm font-medium border transition-all ${
              tool === t
                ? 'bg-stone-800 text-white border-stone-800'
                : 'bg-white text-stone-700 border-stone-300 hover:border-stone-500'
            }`}
          >
            {TOOL_LABELS[t]}
          </button>
        ))}
      </div>

      <div className="flex items-center gap-3">
        <span className="text-sm text-stone-600">Taille :</span>
        {(['S', 'M', 'L'] as BrushSize[]).map((s) => (
          <button
            key={s}
            onClick={() => setBrushSize(s)}
            className={`w-8 h-8 rounded-full border font-medium text-sm ${
              brushSize === s ? 'bg-stone-800 text-white border-stone-800' : 'border-stone-300 text-stone-600'
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      <div className="relative rounded-xl overflow-hidden border border-stone-200">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={imageSrc}
          alt="Photo à annoter"
          className="w-full block"
          style={{ maxWidth: imgSize.w }}
        />
        <canvas
          ref={canvasRef}
          width={imgSize.w}
          height={imgSize.h}
          className="absolute inset-0 w-full h-full cursor-crosshair"
          onMouseDown={(e) => { setPainting(true); draw(e) }}
          onMouseMove={draw}
          onMouseUp={() => setPainting(false)}
          onMouseLeave={() => setPainting(false)}
          onTouchStart={(e) => { e.preventDefault(); setPainting(true); draw(e) }}
          onTouchMove={(e) => { e.preventDefault(); draw(e) }}
          onTouchEnd={() => setPainting(false)}
        />
      </div>

      <button
        onClick={() => {
          const canvas = canvasRef.current
          if (!canvas) return
          onExport(canvas.toDataURL('image/png'))
        }}
        className="self-start px-4 py-2 bg-emerald-600 text-white rounded-lg font-medium hover:bg-emerald-700 transition-colors"
      >
        Valider l&apos;annotation
      </button>
    </div>
  )
}
