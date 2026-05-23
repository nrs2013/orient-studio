import { useState } from 'react'
import type { LedZone, OrientSheet, Pt, StageScene } from '../types'
import { makeId, putImage } from '../store'
import { SceneCanvas } from './SceneCanvas'

interface Props {
  sheet: OrientSheet
  onChange: (s: OrientSheet) => void
}

export function StageTab({ sheet, onChange }: Props) {
  const [selectedSceneId, setSelectedSceneId] = useState<string | null>(sheet.scenes[0]?.id ?? null)
  const [selectedLedId, setSelectedLedId] = useState<string | null>(null)

  const scene = sheet.scenes.find((s) => s.id === selectedSceneId) ?? null

  function patchScene(id: string, patch: Partial<StageScene>) {
    onChange({ ...sheet, scenes: sheet.scenes.map((s) => (s.id === id ? { ...s, ...patch } : s)) })
  }

  async function addSceneWithImage(file: File) {
    const imageId = makeId()
    await putImage(imageId, file)
    const n = sheet.scenes.length + 1
    const newScene: StageScene = {
      id: makeId(),
      name: `SCENE ${n}`,
      bgImageId: imageId,
      ledZones: [],
      layers: [],
    }
    onChange({ ...sheet, scenes: [...sheet.scenes, newScene] })
    setSelectedSceneId(newScene.id)
    setSelectedLedId(null)
  }

  function pickImage() {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = 'image/*'
    input.onchange = async () => {
      const f = input.files?.[0]
      if (f) await addSceneWithImage(f)
    }
    input.click()
  }

  function removeScene(id: string) {
    if (!confirm('このシーンを削除しますか？')) return
    onChange({
      ...sheet,
      scenes: sheet.scenes.filter((s) => s.id !== id),
      rows: sheet.rows.map((r) => (r.sceneId === id ? { ...r, sceneId: null } : r)),
    })
    if (selectedSceneId === id) {
      const remain = sheet.scenes.filter((s) => s.id !== id)
      setSelectedSceneId(remain[0]?.id ?? null)
    }
  }

  function addLed(points: [Pt, Pt, Pt, Pt]) {
    if (!scene) return
    const n = scene.ledZones.length + 1
    const led: LedZone = { id: makeId(), name: `LED ${n}`, points }
    patchScene(scene.id, { ledZones: [...scene.ledZones, led] })
    setSelectedLedId(led.id)
  }

  function updateLed(id: string, patch: Partial<LedZone>) {
    if (!scene) return
    patchScene(scene.id, {
      ledZones: scene.ledZones.map((l) => (l.id === id ? { ...l, ...patch } : l)),
    })
  }

  function removeLed(id: string) {
    if (!scene) return
    if (!confirm('この LED ゾーンを削除しますか？')) return
    patchScene(scene.id, { ledZones: scene.ledZones.filter((l) => l.id !== id) })
    if (selectedLedId === id) setSelectedLedId(null)
  }

  return (
    <div className="flex-1 grid grid-cols-[240px_1fr_280px] overflow-hidden">
      {/* 左: シーン一覧 */}
      <div className="overflow-auto border-r border-zinc-800 p-3 space-y-2">
        <div className="flex items-center justify-between mb-2">
          <div className="font-mono text-xs text-zinc-400">SCENES</div>
          <button className="btn-xs" onClick={pickImage}>+ シーン追加</button>
        </div>
        {sheet.scenes.length === 0 && (
          <div className="text-zinc-500 text-xs font-mono p-4 text-center border border-dashed border-zinc-800">
            「+ シーン追加」で<br/>ステージ図面をアップロード
          </div>
        )}
        {sheet.scenes.map((s) => (
          <div key={s.id}
            className={`border p-2 cursor-pointer ${selectedSceneId === s.id ? 'border-white bg-zinc-800' : 'border-zinc-800 hover:border-zinc-600'}`}
            onClick={() => { setSelectedSceneId(s.id); setSelectedLedId(null) }}
          >
            <div className="flex items-center justify-between">
              <input
                className="input-sm flex-1 bg-transparent border-0 px-0"
                value={s.name}
                onChange={(e) => patchScene(s.id, { name: e.target.value })}
                onClick={(e) => e.stopPropagation()}
              />
              <button className="btn-xs-danger" onClick={(e) => { e.stopPropagation(); removeScene(s.id) }}>×</button>
            </div>
            <div className="font-mono text-[10px] text-zinc-500 mt-1">
              {s.ledZones.length} LED · {s.layers.length} layer
            </div>
          </div>
        ))}
      </div>

      {/* 中央: キャンバス */}
      {scene ? (
        <SceneCanvas
          scene={scene}
          selectedLedId={selectedLedId}
          onSelectLed={setSelectedLedId}
          onAddLed={addLed}
          onUpdateLed={updateLed}
        />
      ) : (
        <div className="bg-black grid place-items-center text-zinc-500 text-sm font-mono">
          左で「+ シーン追加」を押して、ステージ図面をアップロードしてください
        </div>
      )}

      {/* 右: インスペクタ */}
      <div className="overflow-auto border-l border-zinc-800 p-3 space-y-3">
        <div className="font-mono text-xs text-zinc-400">LED ZONES</div>
        {scene && scene.ledZones.length === 0 && (
          <div className="text-zinc-500 text-xs font-mono p-3 border border-dashed border-zinc-800 text-center">
            キャンバス上で<br/>「+ LED ゾーン追加」<br/>から4点クリック
          </div>
        )}
        {scene?.ledZones.map((led) => (
          <div key={led.id}
            className={`border p-2 space-y-1 cursor-pointer ${selectedLedId === led.id ? 'border-white bg-zinc-800' : 'border-zinc-800'}`}
            onClick={() => setSelectedLedId(led.id)}
          >
            <div className="flex items-center gap-2">
              <input className="input-sm flex-1"
                value={led.name}
                onChange={(e) => updateLed(led.id, { name: e.target.value })}
                onClick={(e) => e.stopPropagation()}
              />
              <button className="btn-xs-danger" onClick={(e) => { e.stopPropagation(); removeLed(led.id) }}>×</button>
            </div>
            <div className="font-mono text-[9px] text-zinc-500">
              {led.points.map((p) => `(${(p.x * 100).toFixed(0)},${(p.y * 100).toFixed(0)})`).join(' ')}
            </div>
          </div>
        ))}
        {scene && (
          <div className="mt-4 pt-3 border-t border-zinc-800">
            <div className="font-mono text-[10px] text-zinc-500">
              Phase 2b で実装予定:<br/>・VJ 透視変換合成<br/>・nano banana 自動生成<br/>・小道具/照明/特効レイヤー
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
