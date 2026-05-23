import { useEffect, useState } from 'react'
import { loadSettings, saveSettings } from '../store'

interface Props {
  open: boolean
  onClose: () => void
}

export function SettingsModal({ open, onClose }: Props) {
  const [key, setKey] = useState('')
  const [reveal, setReveal] = useState(false)

  useEffect(() => {
    if (open) setKey(loadSettings().geminiApiKey)
  }, [open])

  if (!open) return null

  function save() {
    saveSettings({ geminiApiKey: key.trim() })
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div className="bg-zinc-950 border border-zinc-700 w-full max-w-lg p-6 space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-baseline justify-between">
          <h2 className="font-display text-2xl tracking-wider">SETTINGS</h2>
          <button className="btn-xs" onClick={onClose}>× CLOSE</button>
        </div>

        <div className="space-y-2">
          <div className="font-mono text-xs text-zinc-400">GEMINI API KEY (nano banana)</div>
          <div className="flex gap-2">
            <input
              className="input flex-1 font-mono"
              type={reveal ? 'text' : 'password'}
              value={key}
              onChange={(e) => setKey(e.target.value)}
              placeholder="AIza..."
            />
            <button className="btn-xs" onClick={() => setReveal(!reveal)}>
              {reveal ? '隠す' : '表示'}
            </button>
          </div>
          <div className="text-xs text-zinc-500 font-mono leading-relaxed">
            取得: <a href="https://aistudio.google.com/app/apikey" target="_blank" className="underline text-zinc-300">aistudio.google.com/app/apikey</a><br/>
            キーはこのブラウザ内 (LocalStorage) のみに保存されます。Phase 2b で AI 画像生成に使います。
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2 border-t border-zinc-800">
          <button className="btn" onClick={onClose}>キャンセル</button>
          <button className="btn-primary bg-amber-500" onClick={save}>保存</button>
        </div>
      </div>
    </div>
  )
}
