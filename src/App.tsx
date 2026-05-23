import { useEffect, useState } from 'react'
import { CoverEditor } from './components/CoverEditor'
import { RowList } from './components/RowList'
import { RowEditor } from './components/RowEditor'
import { ThemePicker } from './components/ThemePicker'
import { StageTab } from './components/StageTab'
import { SettingsModal } from './components/SettingsModal'
import { loadSheet, saveSheet } from './store'
import { buildPptx, buildPptxBase64 } from './pptx/builder'
import { THEMES } from './themes'
import type { OrientSheet } from './types'

type Tab = 'cover' | 'songs' | 'stage'

export default function App() {
  const [sheet, setSheet] = useState<OrientSheet>(() => loadSheet())
  const [tab, setTab] = useState<Tab>('songs')
  const [selectedId, setSelectedId] = useState<string | null>(sheet.rows[0]?.id ?? null)
  const [busy, setBusy] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)

  useEffect(() => { saveSheet(sheet) }, [sheet])
  useEffect(() => {
    if (import.meta.env.DEV) {
      ;(window as any).__buildPptxBase64 = () => buildPptxBase64(sheet)
    }
  }, [sheet])

  const theme = THEMES[sheet.theme]
  const selectedRow = sheet.rows.find((r) => r.id === selectedId) ?? null

  async function handleExport() {
    setBusy(true)
    try {
      await buildPptx(sheet)
    } catch (err) {
      console.error(err)
      alert('PPTX 書き出しに失敗しました。コンソールを見てください。')
    } finally {
      setBusy(false)
    }
  }

  function handleReset() {
    if (!confirm('編集中のデータを破棄して新規に始めますか？')) return
    localStorage.removeItem('orient-studio.sheet.v1')
    location.reload()
  }

  return (
    <div className="h-screen flex flex-col bg-zinc-950 text-white">
      <header className="relative border-b border-zinc-800 px-6 pt-3 pb-2">
        <div className="absolute left-0 right-0 bottom-0 h-px" style={{ background: `#${theme.primary}` }} />
        <div className="flex items-end gap-6">
          <div className="flex items-baseline gap-[14px] leading-none">
            <h1
              className="font-display tracking-[0.04em]"
              style={{ color: `#${theme.primary}`, fontSize: '68px', lineHeight: 0.9, fontWeight: 700 }}
            >
              ORIENT
            </h1>
            <h1
              className="font-display tracking-[0.04em]"
              style={{ fontSize: '68px', lineHeight: 0.9, fontWeight: 700 }}
            >
              STUDIO
            </h1>
            <div className="font-mono text-[10px] text-zinc-500 self-end pb-2">
              v1.1 · PHASE 2a
            </div>
          </div>
          <div className="ml-2 flex gap-1 pb-2">
            <TabBtn active={tab === 'cover'} onClick={() => setTab('cover')}>COVER</TabBtn>
            <TabBtn active={tab === 'songs'} onClick={() => setTab('songs')}>SETLIST</TabBtn>
            <TabBtn active={tab === 'stage'} onClick={() => setTab('stage')}>STAGE</TabBtn>
          </div>
          <div className="ml-auto flex items-center gap-3 pb-2">
            <ThemePicker value={sheet.theme}
              onChange={(t) => setSheet({ ...sheet, theme: t })} />
            <div className="w-px h-6 bg-zinc-800" />
            <button className="btn" onClick={() => setSettingsOpen(true)} title="API キー設定">⚙</button>
            <button className="btn" onClick={handleReset}>RESET</button>
            <button
              className="btn-primary"
              style={{ background: `#${theme.primary}` }}
              onClick={handleExport}
              disabled={busy}
            >
              {busy ? '書き出し中…' : '▸ EXPORT PPTX'}
            </button>
          </div>
        </div>
      </header>

      {tab === 'cover' && (
        <div className="flex-1 overflow-auto p-6 max-w-3xl mx-auto w-full">
          <CoverEditor
            cover={sheet.cover}
            storyJa={sheet.story.ja}
            storyEn={sheet.story.en}
            onCoverChange={(cover) => setSheet({ ...sheet, cover })}
            onStoryChange={(ja, en) => setSheet({ ...sheet, story: { ja, en } })}
          />
        </div>
      )}

      {tab === 'songs' && (
        <div className="flex-1 grid grid-cols-[400px_1fr] overflow-hidden">
          <div className="overflow-auto border-r border-zinc-800 p-3">
            <RowList
              rows={sheet.rows}
              chapters={sheet.chapters}
              selectedId={selectedId}
              onSelect={setSelectedId}
              onChange={(rows) => setSheet({ ...sheet, rows })}
              onChaptersChange={(chapters) => setSheet({ ...sheet, chapters })}
            />
          </div>
          <div className="overflow-auto p-4">
            <RowEditor
              row={selectedRow}
              chapters={sheet.chapters}
              onChange={(r) => setSheet({
                ...sheet,
                rows: sheet.rows.map((x) => (x.id === r.id ? r : x)),
              })}
            />
          </div>
        </div>
      )}

      {tab === 'stage' && (
        <StageTab sheet={sheet} onChange={setSheet} />
      )}

      <footer className="border-t border-zinc-800 px-4 py-1 text-xs font-mono text-zinc-500 flex justify-between">
        <span>ORIENT STUDIO · {sheet.rows.length} rows · {sheet.chapters.length} chapters · {sheet.scenes.length} scenes</span>
        <span>theme: {sheet.theme}</span>
      </footer>

      <SettingsModal open={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </div>
  )
}

function TabBtn({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={`px-3 py-1 font-mono text-xs border ${active ? 'border-white' : 'border-zinc-700 text-zinc-500'}`}
    >
      {children}
    </button>
  )
}
