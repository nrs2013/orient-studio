import { useEffect, useRef, useState } from 'react'
import type { StageScene, LedZone, Pt } from '../types'
import { getImageDataURL } from '../store'

interface Props {
  scene: StageScene
  selectedLedId: string | null
  onSelectLed: (id: string | null) => void
  onAddLed: (points: [Pt, Pt, Pt, Pt]) => void
  onUpdateLed: (id: string, patch: Partial<LedZone>) => void
}

type Mode = 'idle' | 'defining'

export function SceneCanvas({
  scene, selectedLedId, onSelectLed, onAddLed, onUpdateLed,
}: Props) {
  const bgRef = useRef<HTMLDivElement>(null)
  const [bgUrl, setBgUrl] = useState<string | null>(null)
  const [bgSize, setBgSize] = useState<{ w: number; h: number } | null>(null)
  const [mode, setMode] = useState<Mode>('idle')
  const [draft, setDraft] = useState<Pt[]>([])
  const [dragging, setDragging] = useState<{ ledId: string; idx: number } | null>(null)

  useEffect(() => {
    (async () => {
      const u = await getImageDataURL(scene.bgImageId)
      setBgUrl(u)
      if (u) {
        const img = new Image()
        img.onload = () => setBgSize({ w: img.naturalWidth, h: img.naturalHeight })
        img.src = u
      } else {
        setBgSize(null)
      }
    })()
  }, [scene.bgImageId])

  function relPos(e: React.MouseEvent): Pt | null {
    const el = bgRef.current
    if (!el) return null
    const r = el.getBoundingClientRect()
    return {
      x: Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)),
      y: Math.max(0, Math.min(1, (e.clientY - r.top) / r.height)),
    }
  }

  function handleBgClick(e: React.MouseEvent) {
    if (mode !== 'defining') {
      onSelectLed(null)
      return
    }
    const p = relPos(e)
    if (!p) return
    const next = [...draft, p]
    if (next.length === 4) {
      onAddLed(next as [Pt, Pt, Pt, Pt])
      setDraft([])
      setMode('idle')
    } else {
      setDraft(next)
    }
  }

  function handleMove(e: React.MouseEvent) {
    if (!dragging) return
    const p = relPos(e)
    if (!p) return
    const led = scene.ledZones.find((l) => l.id === dragging.ledId)
    if (!led) return
    const pts = led.points.slice() as [Pt, Pt, Pt, Pt]
    pts[dragging.idx] = p
    onUpdateLed(led.id, { points: pts })
  }

  return (
    <div className="flex-1 flex flex-col bg-black"
      onMouseMove={handleMove}
      onMouseUp={() => setDragging(null)}
    >
      <div className="px-4 py-2 border-b border-zinc-800 flex items-center gap-3">
        <div className="font-mono text-xs text-zinc-400">SCENE · {scene.name}</div>
        <div className="ml-auto flex gap-2 items-center">
          {mode === 'idle' ? (
            <button className="btn"
              onClick={() => { if (!bgUrl) { alert('まず図面をアップロードしてください'); return } setMode('defining'); setDraft([]) }}
            >+ LED ゾーン追加</button>
          ) : (
            <>
              <span className="font-mono text-xs text-amber-400">{draft.length}/4 点クリック</span>
              <button className="btn" onClick={() => { setMode('idle'); setDraft([]) }}>キャンセル</button>
            </>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-auto p-6 grid place-items-center">
        {bgUrl && bgSize ? (
          <div
            ref={bgRef}
            className="relative shadow-2xl select-none"
            style={{
              width: Math.min(bgSize.w, 1100),
              aspectRatio: `${bgSize.w}/${bgSize.h}`,
              backgroundImage: `url(${bgUrl})`,
              backgroundSize: 'contain',
              backgroundRepeat: 'no-repeat',
              backgroundPosition: 'center',
              cursor: mode === 'defining' ? 'crosshair' : 'default',
            }}
            onClick={handleBgClick}
          >
            <svg className="absolute inset-0 w-full h-full pointer-events-none">
              {scene.ledZones.map((led) => (
                <g key={led.id}>
                  <polygon
                    points={led.points.map((p) => `${p.x * 100}%,${p.y * 100}%`).join(' ')}
                    fill={selectedLedId === led.id ? 'rgba(251,191,36,0.15)' : 'rgba(0,176,255,0.10)'}
                    stroke={selectedLedId === led.id ? '#fbbf24' : '#00B0FF'}
                    strokeWidth="2"
                    strokeDasharray={selectedLedId === led.id ? '0' : '4 4'}
                    style={{ pointerEvents: 'all', cursor: 'pointer' }}
                    onClick={(e) => { e.stopPropagation(); onSelectLed(led.id) }}
                  />
                </g>
              ))}
              {draft.length >= 2 && (
                <polyline
                  points={draft.map((p) => `${p.x * 100}%,${p.y * 100}%`).join(' ')}
                  fill="none" stroke="#fbbf24" strokeWidth="2" strokeDasharray="4 4"
                />
              )}
            </svg>

            {/* LED ラベル */}
            {scene.ledZones.map((led) => (
              <div
                key={led.id}
                className="absolute font-mono text-[10px] px-1 py-0.5 bg-black/80 text-white cursor-pointer"
                style={{
                  left: `${led.points[0].x * 100}%`,
                  top: `${led.points[0].y * 100}%`,
                  transform: 'translateY(-100%)',
                }}
                onClick={(e) => { e.stopPropagation(); onSelectLed(led.id) }}
              >
                {led.name}
              </div>
            ))}

            {/* 4点ハンドル（選択中のみ） */}
            {scene.ledZones.filter((l) => l.id === selectedLedId).flatMap((led) =>
              led.points.map((p, idx) => (
                <div
                  key={`${led.id}-${idx}`}
                  className="absolute w-3 h-3 -translate-x-1/2 -translate-y-1/2 bg-amber-400 border-2 border-black cursor-grab"
                  style={{ left: `${p.x * 100}%`, top: `${p.y * 100}%` }}
                  onMouseDown={(e) => { e.stopPropagation(); setDragging({ ledId: led.id, idx }) }}
                />
              ))
            )}

            {/* 描画中の点 */}
            {draft.map((p, i) => (
              <div key={i}
                className="absolute w-3 h-3 -translate-x-1/2 -translate-y-1/2 bg-amber-400 border-2 border-black"
                style={{ left: `${p.x * 100}%`, top: `${p.y * 100}%` }}
              />
            ))}
          </div>
        ) : (
          <div className="text-zinc-500 font-mono text-sm">図面がまだありません。左で「+ シーン追加」してください。</div>
        )}
      </div>
    </div>
  )
}
