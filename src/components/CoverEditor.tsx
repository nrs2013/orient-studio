import type { Cover, Show } from '../types'
import { makeId } from '../store'

interface Props {
  cover: Cover
  storyJa: string
  storyEn: string
  onCoverChange: (c: Cover) => void
  onStoryChange: (ja: string, en: string) => void
}

export function CoverEditor({ cover, storyJa, storyEn, onCoverChange, onStoryChange }: Props) {
  function patchShow(id: string, patch: Partial<Show>) {
    onCoverChange({
      ...cover,
      shows: cover.shows.map((s) => (s.id === id ? { ...s, ...patch } : s)),
    })
  }
  function addShow() {
    onCoverChange({
      ...cover,
      shows: [
        ...cover.shows,
        { id: makeId(), city: '', venue: '', dates: [{ date: '', open: '', start: '' }] },
      ],
    })
  }
  function removeShow(id: string) {
    onCoverChange({ ...cover, shows: cover.shows.filter((s) => s.id !== id) })
  }

  return (
    <div className="space-y-3">
      <Field label="ARTIST">
        <input className="input" value={cover.artistName}
          onChange={(e) => onCoverChange({ ...cover, artistName: e.target.value })} />
      </Field>
      <Field label="TOUR TITLE">
        <input className="input" value={cover.tourTitle}
          onChange={(e) => onCoverChange({ ...cover, tourTitle: e.target.value })} />
      </Field>
      <Field label="SUBTITLE">
        <input className="input" value={cover.subtitle}
          onChange={(e) => onCoverChange({ ...cover, subtitle: e.target.value })} />
      </Field>

      <div className="mt-4">
        <div className="flex items-center justify-between mb-2">
          <div className="font-mono text-xs text-zinc-400">SHOWS</div>
          <button className="btn-xs" onClick={addShow}>+ 公演追加</button>
        </div>
        <div className="space-y-3">
          {cover.shows.map((s) => (
            <div key={s.id} className="border border-zinc-800 p-2 space-y-2">
              <div className="grid grid-cols-2 gap-2">
                <input className="input" placeholder="city (例: 東京)"
                  value={s.city} onChange={(e) => patchShow(s.id, { city: e.target.value })} />
                <input className="input" placeholder="venue"
                  value={s.venue} onChange={(e) => patchShow(s.id, { venue: e.target.value })} />
              </div>
              {s.dates.map((d, idx) => (
                <div key={idx} className="grid grid-cols-3 gap-2">
                  <input className="input" placeholder="date"
                    value={d.date}
                    onChange={(e) => patchShow(s.id, {
                      dates: s.dates.map((x, i) => i === idx ? { ...x, date: e.target.value } : x)
                    })} />
                  <input className="input" placeholder="open"
                    value={d.open}
                    onChange={(e) => patchShow(s.id, {
                      dates: s.dates.map((x, i) => i === idx ? { ...x, open: e.target.value } : x)
                    })} />
                  <input className="input" placeholder="start"
                    value={d.start}
                    onChange={(e) => patchShow(s.id, {
                      dates: s.dates.map((x, i) => i === idx ? { ...x, start: e.target.value } : x)
                    })} />
                </div>
              ))}
              <div className="flex gap-2">
                <button className="btn-xs" onClick={() => patchShow(s.id, {
                  dates: [...s.dates, { date: '', open: '', start: '' }]
                })}>+ 日程</button>
                <button className="btn-xs-danger" onClick={() => removeShow(s.id)}>削除</button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-4">
        <Field label="STORY (JA)">
          <textarea className="input min-h-[100px]" value={storyJa}
            onChange={(e) => onStoryChange(e.target.value, storyEn)} />
        </Field>
        <Field label="STORY (EN)">
          <textarea className="input min-h-[100px]" value={storyEn}
            onChange={(e) => onStoryChange(storyJa, e.target.value)} />
        </Field>
      </div>
    </div>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <div className="font-mono text-xs text-zinc-400 mb-1">{label}</div>
      {children}
    </label>
  )
}
