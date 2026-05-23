export type ThemeId = 'INFERNO' | 'ICE' | 'FOREST' | 'AURORA'

export interface ShowDate {
  date: string
  open: string
  start: string
}

export interface Show {
  id: string
  city: string
  venue: string
  dates: ShowDate[]
}

export interface Cover {
  artistName: string
  tourTitle: string
  subtitle: string
  shows: Show[]
}

export interface Story {
  ja: string
  en: string
}

export interface Chapter {
  id: string
  number: string
  title: string
  subtitle: string
}

export type RowKind = 'song' | 'mc' | 'vcr' | 'dance' | 'new' | 'encore'

export interface Row {
  id: string
  kind: RowKind
  index: string
  title: string
  etc: string
  contents: string
  staging: string
  refs: string[]
  imageIds: string[]
  chapterId: string | null
  sceneId: string | null
  vjAssignments: Record<string, string>
}

export interface Pt {
  x: number
  y: number
}

export interface LedZone {
  id: string
  name: string
  points: [Pt, Pt, Pt, Pt]
}

export type LayerKind = 'prop' | 'light' | 'sfx'

export interface SceneLayer {
  id: string
  kind: LayerKind
  name: string
  imageId: string
  cx: number
  cy: number
  w: number
  h: number
  rotation: number
  opacity: number
}

export interface StageScene {
  id: string
  name: string
  bgImageId: string
  ledZones: LedZone[]
  layers: SceneLayer[]
}

export interface Settings {
  geminiApiKey: string
}

export interface OrientSheet {
  theme: ThemeId
  cover: Cover
  story: Story
  chapters: Chapter[]
  rows: Row[]
  scenes: StageScene[]
  updatedAt: number
}
