import type { Chapter, Row, RowKind } from '../types'
import { makeId } from '../store'

interface Props {
  rows: Row[]
  chapters: Chapter[]
  selectedId: string | null
  onSelect: (id: string) => void
  onChange: (rows: Row[]) => void
  onChaptersChange: (chapters: Chapter[]) => void
}

const KIND_LABEL: Record<RowKind, string> = {
  song: '♪',
  mc: 'MC',
  vcr: 'VCR',
  dance: 'DC',
  new: 'NEW',
  encore: 'EN',
}

export function RowList({
  rows, chapters, selectedId, onSelect, onChange, onChaptersChange,
}: Props) {
  function addRow(kind: RowKind) {
    const lastChapterId = rows.length > 0 ? rows[rows.length - 1].chapterId : (chapters[0]?.id ?? null)
    const newRow: Row = {
      id: makeId(), kind, index: `M${rows.filter((r) => r.kind === 'song').length + 1}`,
      title: kind === 'song' ? '新規曲' : kind.toUpperCase(),
      etc: '', contents: '', staging: '',
      refs: [], imageIds: [], chapterId: lastChapterId,
      sceneId: null, vjAssignments: {},
    }
    onChange([...rows, newRow])
    onSelect(newRow.id)
  }
  function moveRow(id: string, dir: -1 | 1) {
    const i = rows.findIndex((r) => r.id === id)
    if (i < 0) return
    const j = i + dir
    if (j < 0 || j >= rows.length) return
    const copy = rows.slice()
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
    onChange(copy)
  }
  function removeRow(id: string) {
    if (!confirm('この行を削除しますか？')) return
    onChange(rows.filter((r) => r.id !== id))
  }
  function addChapter() {
    const n = chapters.length + 1
    const numerals = ['第一章', '第二章', '第三章', '第四章', '第五章', '第六章', '第七章', '第八章', '第九章']
    const ch: Chapter = {
      id: makeId(),
      number: numerals[n - 1] ?? `第${n}章`,
      title: '新しい章',
      subtitle: '',
    }
    onChaptersChange([...chapters, ch])
  }
  function patchChapter(id: string, patch: Partial<Chapter>) {
    onChaptersChange(chapters.map((c) => (c.id === id ? { ...c, ...patch } : c)))
  }
  function removeChapter(id: string) {
    if (!confirm('この章を削除しますか？（曲は残ります）')) return
    onChaptersChange(chapters.filter((c) => c.id !== id))
    onChange(rows.map((r) => (r.chapterId === id ? { ...r, chapterId: null } : r)))
  }

  return (
    <div className="space-y-3">
      <div>
        <div className="flex items-center justify-between mb-2">
          <div className="font-mono text-xs text-zinc-400">CHAPTERS</div>
          <button className="btn-xs" onClick={addChapter}>+ 章追加</button>
        </div>
        <div className="space-y-1">
          {chapters.map((c) => (
            <div key={c.id} className="border border-zinc-800 p-2 grid grid-cols-[80px_1fr_auto] gap-2 items-center">
              <input className="input-sm" value={c.number}
                onChange={(e) => patchChapter(c.id, { number: e.target.value })} />
              <input className="input-sm" value={c.title}
                onChange={(e) => patchChapter(c.id, { title: e.target.value })} />
              <button className="btn-xs-danger" onClick={() => removeChapter(c.id)}>×</button>
            </div>
          ))}
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-2">
          <div className="font-mono text-xs text-zinc-400">SETLIST</div>
          <div className="flex gap-1">
            <button className="btn-xs" onClick={() => addRow('song')}>+ 曲</button>
            <button className="btn-xs" onClick={() => addRow('mc')}>+ MC</button>
            <button className="btn-xs" onClick={() => addRow('vcr')}>+ VCR</button>
            <button className="btn-xs" onClick={() => addRow('dance')}>+ DC</button>
          </div>
        </div>
        <div className="space-y-1">
          {rows.map((r) => (
            <div
              key={r.id}
              className={`border p-2 grid grid-cols-[40px_30px_1fr_auto] gap-2 items-center cursor-pointer ${selectedId === r.id ? 'border-white bg-zinc-800' : 'border-zinc-800 hover:border-zinc-600'}`}
              onClick={() => onSelect(r.id)}
            >
              <div className="font-mono text-xs text-zinc-500">{KIND_LABEL[r.kind]}</div>
              <div className="font-mono text-xs text-zinc-400">{r.index}</div>
              <div className="font-bold text-sm truncate">{r.title}</div>
              <div className="flex gap-1" onClick={(e) => e.stopPropagation()}>
                <button className="btn-xs" onClick={() => moveRow(r.id, -1)}>↑</button>
                <button className="btn-xs" onClick={() => moveRow(r.id, 1)}>↓</button>
                <button className="btn-xs-danger" onClick={() => removeRow(r.id)}>×</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
