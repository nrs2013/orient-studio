import { openDB, type IDBPDatabase } from 'idb'
import type { OrientSheet, Row, Chapter, Show, ThemeId } from './types'

const LS_KEY = 'orient-studio.sheet.v1'
const IDB_NAME = 'orient-studio'
const IDB_VERSION = 1
const IDB_STORE = 'images'

let dbPromise: Promise<IDBPDatabase> | null = null

function getDB() {
  if (!dbPromise) {
    dbPromise = openDB(IDB_NAME, IDB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE)
        }
      },
    })
  }
  return dbPromise
}

export async function putImage(id: string, blob: Blob): Promise<void> {
  const db = await getDB()
  await db.put(IDB_STORE, blob, id)
}

export async function getImage(id: string): Promise<Blob | undefined> {
  const db = await getDB()
  return db.get(IDB_STORE, id)
}

export async function getImageDataURL(id: string): Promise<string | null> {
  const blob = await getImage(id)
  if (!blob) return null
  return blobToDataURL(blob)
}

export async function deleteImage(id: string): Promise<void> {
  const db = await getDB()
  await db.delete(IDB_STORE, id)
}

export function blobToDataURL(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const fr = new FileReader()
    fr.onload = () => resolve(fr.result as string)
    fr.onerror = reject
    fr.readAsDataURL(blob)
  })
}

export function loadSheet(): OrientSheet {
  try {
    const raw = localStorage.getItem(LS_KEY)
    if (raw) return JSON.parse(raw) as OrientSheet
  } catch {
    // ignore
  }
  return makeEmptySheet()
}

export function saveSheet(sheet: OrientSheet): void {
  localStorage.setItem(LS_KEY, JSON.stringify({ ...sheet, updatedAt: Date.now() }))
}

export function makeId(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36)
}

export function makeEmptySheet(): OrientSheet {
  const chapter1: Chapter = {
    id: makeId(),
    number: '第一章',
    title: '侵入',
    subtitle: '',
  }
  const show1: Show = {
    id: makeId(),
    city: '東京',
    venue: '会場名を入力',
    dates: [{ date: '2026/00/00 (土)', open: '17:00', start: '18:00' }],
  }
  const sampleRow: Row = {
    id: makeId(),
    kind: 'song',
    index: 'M1',
    title: '曲タイトル',
    etc: '',
    contents: 'ここに演出のメモを書きます。',
    staging: 'メインアクティングエリア',
    refs: [],
    imageIds: [],
    chapterId: chapter1.id,
  }
  return {
    theme: 'INFERNO',
    cover: {
      artistName: 'ARTIST NAME',
      tourTitle: 'TOUR TITLE',
      subtitle: 'LIVE TOUR 2026',
      shows: [show1],
    },
    story: { ja: '', en: '' },
    chapters: [chapter1],
    rows: [sampleRow],
    updatedAt: Date.now(),
  }
}

export function defaultThemeIs(id: ThemeId): ThemeId {
  return id
}
