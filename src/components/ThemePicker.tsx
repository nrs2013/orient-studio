import { THEME_LIST } from '../themes'
import type { ThemeId } from '../types'

export function ThemePicker({
  value, onChange,
}: { value: ThemeId; onChange: (v: ThemeId) => void }) {
  return (
    <div className="flex gap-1">
      {THEME_LIST.map((t) => (
        <button
          key={t.id}
          onClick={() => onChange(t.id)}
          className={`px-3 py-1 font-mono text-xs border ${value === t.id ? 'border-white' : 'border-zinc-700'}`}
          style={{
            background: value === t.id ? `#${t.primary}` : 'transparent',
            color: value === t.id ? `#${t.fg}` : '#a1a1aa',
          }}
        >
          {t.label}
        </button>
      ))}
    </div>
  )
}
