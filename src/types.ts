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
}

export interface OrientSheet {
  theme: ThemeId
  cover: Cover
  story: Story
  chapters: Chapter[]
  rows: Row[]
  updatedAt: number
}
