import { useEffect, useState } from 'react'
import type { Chapter, Row, RowKind } from '../types'
import { putImage, deleteImage, getImageDataURL, makeId } from '../store'

interface Props {
  row: Row | null
  chapters: Chapter[]
  onChange: (row: Row) => void
}

const KIND_OPTIONS: RowKind[] = ['song', 'mc', 'vcr', 'dance', 'new', 'encore']

export function RowEditor({ row, chapters, onChange }: Props) {
  if (!row) {
    return (
      <div className="text-zinc-500 text-sm font-mono p-8 text-center">
        左の曲リストから選んでください
      </div>
    )
  }

  function patch(p: Partial<Row>) {
    if (!row) return
    onChange({ ...row, ...p })
  }

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-[120px_120px_1fr] gap-2">
        <select className="input" value={row.kind}
          onChange={(e) => patch({ kind: e.target.value as RowKind })}>
          {KIND_OPTIONS.map((k) => <option key={k} value={k}>{k.toUpperCase()}</option>)}
        </select>
        <input className="input" placeholder="M1" value={row.index}
          onChange={(e) => patch({ index: e.target.value })} />
        <select className="input" value={row.chapterId ?? ''}
          onChange={(e) => patch({ chapterId: e.target.value || null })}>
          <option value="">（章なし）</option>
          {chapters.map((c) => (
            <option key={c.id} value={c.id}>{c.number} {c.title}</option>
          ))}
        </select>
      </div>

      <label className="block">
        <div className="font-mono text-xs text-zinc-400 mb-1">TITLE</div>
        <input className="input text-lg font-bold" value={row.title}
          onChange={(e) => patch({ title: e.target.value })} />
      </label>

      <label className="block">
        <div className="font-mono text-xs text-zinc-400 mb-1">e.t.c</div>
        <input className="input" value={row.etc}
          onChange={(e) => patch({ etc: e.target.value })} />
      </label>

      <label className="block">
        <div className="font-mono text-xs text-zinc-400 mb-1">CONTENTS</div>
        <textarea className="input min-h-[120px]" value={row.contents}
          onChange={(e) => patch({ contents: e.target.value })} />
      </label>

      <label className="block">
        <div className="font-mono text-xs text-zinc-400 mb-1">STAGING</div>
        <textarea className="input min-h-[80px]" value={row.staging}
          onChange={(e) => patch({ staging: e.target.value })} />
      </label>

      <ImageSlots row={row} onChange={onChange} />
    </div>
  )
}

function ImageSlots({ row, onChange }: { row: Row; onChange: (r: Row) => void }) {
  const [previews, setPreviews] = useState<(string | null)[]>([null, null, null, null])

  useEffect(() => {
    (async () => {
      const next: (string | null)[] = []
      for (let i = 0; i < 4; i++) {
        const id = row.imageIds[i]
        next.push(id ? await getImageDataURL(id) : null)
      }
      setPreviews(next)
    })()
  }, [row.id, row.imageIds.join('|')])

  async function handleFile(idx: number, file: File) {
    const id = makeId()
    await putImage(id, file)
    const oldId = row.imageIds[idx]
    if (oldId) await deleteImage(oldId).catch(() => {})
    const ids = row.imageIds.slice()
    ids[idx] = id
    onChange({ ...row, imageIds: ids })
  }

  async function removeImage(idx: number) {
    const oldId = row.imageIds[idx]
    if (oldId) await deleteImage(oldId).catch(() => {})
    const ids = row.imageIds.slice()
    ids[idx] = ''
    onChange({ ...row, imageIds: ids.filter(Boolean) })
  }

  return (
    <div>
      <div className="font-mono text-xs text-zinc-400 mb-2">REFERENCE IMAGES (4)</div>
      <div className="grid grid-cols-2 gap-2">
        {[0, 1, 2, 3].map((i) => (
          <div key={i}
            className="aspect-video border border-dashed border-zinc-700 flex items-center justify-center relative overflow-hidden cursor-pointer"
            onDragOver={(e) => { e.preventDefault() }}
            onDrop={async (e) => {
              e.preventDefault()
              const f = e.dataTransfer.files[0]
              if (f) await handleFile(i, f)
            }}
            onClick={() => {
              const input = document.createElement('input')
              input.type = 'file'
              input.accept = 'image/*'
              input.onchange = async () => {
                const f = input.files?.[0]
                if (f) await handleFile(i, f)
              }
              input.click()
            }}
          >
            {previews[i] ? (
              <>
                <img src={previews[i]!} className="absolute inset-0 w-full h-full object-cover" />
                <button
                  className="absolute top-1 right-1 btn-xs-danger z-10"
                  onClick={(e) => { e.stopPropagation(); removeImage(i) }}
                >×</button>
              </>
            ) : (
              <div className="text-zinc-600 font-mono text-xs">VJ {i + 1}<br/>クリック or D&D</div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
