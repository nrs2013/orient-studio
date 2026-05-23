import PptxGenJS from 'pptxgenjs'
import type { OrientSheet, Row, Chapter } from '../types'
import { THEMES } from '../themes'
import { getImageDataURL } from '../store'

const SLIDE_W = 13.333
const SLIDE_H = 7.5

const KIND_LABEL: Record<Row['kind'], string> = {
  song: '',
  mc: 'MC',
  vcr: 'VCR',
  dance: 'DANCE TRACK',
  new: 'NEW SONG',
  encore: 'ENCORE',
}

async function assemblePres(sheet: OrientSheet): Promise<PptxGenJS> {
  const pres = new PptxGenJS()
  pres.layout = 'LAYOUT_WIDE'
  pres.title = `${sheet.cover.artistName} ${sheet.cover.tourTitle} オリエン`

  addCoverSlide(pres, sheet)
  if (sheet.story.ja || sheet.story.en) addStorySlide(pres, sheet)

  const chaptersById = new Map(sheet.chapters.map((c) => [c.id, c]))
  let lastChapterId: string | null = null

  let songCount = 0
  for (const row of sheet.rows) {
    if (row.chapterId && row.chapterId !== lastChapterId) {
      const ch = chaptersById.get(row.chapterId)
      if (ch) addChapterSlide(pres, sheet, ch)
      lastChapterId = row.chapterId
    }
    if (row.kind === 'song') songCount++
    await addRowSlide(pres, sheet, row, chaptersById.get(row.chapterId ?? ''))
  }

  addEndSlide(pres, sheet, songCount)
  return pres
}

export async function buildPptx(sheet: OrientSheet): Promise<void> {
  const pres = await assemblePres(sheet)
  const fname = `${sheet.cover.artistName}_${sheet.cover.tourTitle}_オリエンシート.pptx`
    .replace(/[\\/:*?"<>|]/g, '_')
  await pres.writeFile({ fileName: fname })
}

export async function buildPptxBase64(sheet: OrientSheet): Promise<string> {
  const pres = await assemblePres(sheet)
  return pres.write({ outputType: 'base64' }) as Promise<string>
}

function bg(slide: PptxGenJS.Slide, color: string) {
  slide.background = { color }
}

function addCoverSlide(pres: PptxGenJS, sheet: OrientSheet) {
  const t = THEMES[sheet.theme]
  const slide = pres.addSlide()
  bg(slide, t.bg)

  // 左端 太い縦帯
  slide.addShape('rect', {
    x: 0, y: 0, w: 0.55, h: SLIDE_H,
    fill: { color: t.primary }, line: { type: 'none' },
  })
  // クロスバー
  slide.addShape('rect', {
    x: 0.55, y: 0.55, w: SLIDE_W - 1.1, h: 0.02,
    fill: { color: t.primary }, line: { type: 'none' },
  })
  slide.addShape('rect', {
    x: 0.55, y: SLIDE_H - 0.6, w: SLIDE_W - 1.1, h: 0.02,
    fill: { color: t.primary }, line: { type: 'none' },
  })

  // 左上ステンシル
  slide.addText('— ORIENTATION SHEET', {
    x: 1.0, y: 0.7, w: 8, h: 0.4,
    fontFace: 'JetBrains Mono', fontSize: 12, color: t.muted, charSpacing: 4,
  })

  // サブタイトル
  slide.addText(sheet.cover.subtitle || '', {
    x: 1.0, y: 1.2, w: SLIDE_W - 2.0, h: 0.5,
    fontFace: 'JetBrains Mono', fontSize: 16, color: t.accent, bold: true, charSpacing: 8,
  })

  // アーティスト名
  slide.addText(sheet.cover.artistName, {
    x: 1.0, y: 1.75, w: SLIDE_W - 2.0, h: 1.4,
    fontFace: 'Bebas Neue', fontSize: 88, color: t.fg, bold: true, charSpacing: 4,
  })

  // ツアータイトル（超巨大）
  slide.addText(sheet.cover.tourTitle, {
    x: 1.0, y: 3.05, w: SLIDE_W - 2.0, h: 2.2,
    fontFace: 'Bebas Neue', fontSize: 168, color: t.primary, bold: true, charSpacing: 2,
  })

  // 公演情報
  const showLines: PptxGenJS.TextProps[] = []
  sheet.cover.shows.forEach((s) => {
    showLines.push({
      text: `▸ ${s.city}  /  ${s.venue}\n`,
      options: { fontFace: 'Noto Sans JP', fontSize: 14, color: t.accent, bold: true },
    })
    s.dates.forEach((d) => {
      showLines.push({
        text: `    ${d.date}    OPEN ${d.open}  ·  START ${d.start}\n`,
        options: { fontFace: 'JetBrains Mono', fontSize: 11, color: t.fg },
      })
    })
    showLines.push({ text: '\n', options: { fontSize: 4 } })
  })
  slide.addText(showLines, {
    x: 1.0, y: 5.5, w: SLIDE_W - 2.0, h: 1.6, valign: 'top',
  })
}

function addStorySlide(pres: PptxGenJS, sheet: OrientSheet) {
  const t = THEMES[sheet.theme]
  const slide = pres.addSlide()
  bg(slide, t.bg)

  // タイトル
  slide.addText('STORY', {
    x: 0.8, y: 0.5, w: 4, h: 0.8,
    fontFace: 'Bebas Neue', fontSize: 56, color: t.primary, bold: true, charSpacing: 6,
  })
  slide.addText('— THE WORLD WE LIVE IN', {
    x: 0.8, y: 1.3, w: 8, h: 0.35,
    fontFace: 'JetBrains Mono', fontSize: 10, color: t.muted, charSpacing: 4,
  })
  // 区切り線
  slide.addShape('rect', {
    x: 0.8, y: 1.85, w: 1.2, h: 0.03,
    fill: { color: t.primary }, line: { type: 'none' },
  })

  // 縦線（カラム区切り）
  slide.addShape('rect', {
    x: SLIDE_W / 2, y: 2.2, w: 0.01, h: 4.8,
    fill: { color: t.muted }, line: { type: 'none' },
  })

  // 日本語ストーリー
  slide.addText('JP', {
    x: 0.8, y: 2.2, w: 1, h: 0.3,
    fontFace: 'JetBrains Mono', fontSize: 10, color: t.muted, charSpacing: 4,
  })
  slide.addText(sheet.story.ja || '', {
    x: 0.8, y: 2.55, w: (SLIDE_W / 2) - 1.0, h: 4.5,
    fontFace: 'Noto Sans JP', fontSize: 14, color: t.fg, valign: 'top', paraSpaceAfter: 6,
  })

  // 英語ストーリー
  slide.addText('EN', {
    x: SLIDE_W / 2 + 0.4, y: 2.2, w: 1, h: 0.3,
    fontFace: 'JetBrains Mono', fontSize: 10, color: t.muted, charSpacing: 4,
  })
  slide.addText(sheet.story.en || '', {
    x: SLIDE_W / 2 + 0.4, y: 2.55, w: (SLIDE_W / 2) - 1.0, h: 4.5,
    fontFace: 'Noto Sans JP', fontSize: 13, color: t.accent, valign: 'top', italic: true, paraSpaceAfter: 6,
  })
}

function addChapterSlide(pres: PptxGenJS, sheet: OrientSheet, ch: Chapter) {
  const t = THEMES[sheet.theme]
  const slide = pres.addSlide()
  bg(slide, t.bg)

  // 上下ライン
  slide.addShape('rect', {
    x: 0.8, y: 2.6, w: SLIDE_W - 1.6, h: 0.03,
    fill: { color: t.chapter }, line: { type: 'none' },
  })
  slide.addShape('rect', {
    x: 0.8, y: 5.4, w: SLIDE_W - 1.6, h: 0.03,
    fill: { color: t.chapter }, line: { type: 'none' },
  })

  // 章番号
  slide.addText(ch.number, {
    x: 0.8, y: 2.8, w: SLIDE_W - 1.6, h: 0.5,
    fontFace: 'JetBrains Mono', fontSize: 16, color: t.chapter, bold: true, charSpacing: 12,
  })
  // 章タイトル（超巨大）
  slide.addText(ch.title, {
    x: 0.8, y: 3.35, w: SLIDE_W - 1.6, h: 1.8,
    fontFace: 'Bebas Neue', fontSize: 140, color: t.fg, bold: true, charSpacing: 4,
  })
  if (ch.subtitle) {
    slide.addText(ch.subtitle, {
      x: 0.8, y: 5.55, w: SLIDE_W - 1.6, h: 0.5,
      fontFace: 'Noto Sans JP', fontSize: 14, color: t.muted, italic: true,
    })
  }

  // 装飾コーナーマーク
  slide.addText('//', {
    x: 0.8, y: 0.5, w: 1, h: 0.4,
    fontFace: 'JetBrains Mono', fontSize: 16, color: t.primary, bold: true,
  })
  slide.addText('CHAPTER', {
    x: 1.2, y: 0.5, w: 4, h: 0.4,
    fontFace: 'JetBrains Mono', fontSize: 10, color: t.muted, charSpacing: 8,
  })
}

async function addRowSlide(
  pres: PptxGenJS,
  sheet: OrientSheet,
  row: Row,
  chapter?: Chapter,
) {
  const t = THEMES[sheet.theme]
  const slide = pres.addSlide()
  bg(slide, t.bg)

  // 左カラム背景の細い縦帯（アクセント）
  slide.addShape('rect', {
    x: 0, y: 0, w: 0.18, h: SLIDE_H,
    fill: { color: t.primary }, line: { type: 'none' },
  })

  // 上部 章とタイプ
  if (chapter) {
    slide.addText(`// ${chapter.number}  ${chapter.title}`, {
      x: 0.55, y: 0.35, w: 8, h: 0.35,
      fontFace: 'JetBrains Mono', fontSize: 10, color: t.chapter, bold: true, charSpacing: 6,
    })
  }
  const kindLabel = KIND_LABEL[row.kind]
  if (kindLabel) {
    slide.addText(`▸ ${kindLabel}`, {
      x: SLIDE_W - 2.5, y: 0.35, w: 2, h: 0.35,
      fontFace: 'JetBrains Mono', fontSize: 11, color: t.accent, bold: true, charSpacing: 4, align: 'right',
    })
  }

  // M番号（超巨大）
  slide.addText(row.index, {
    x: 0.55, y: 0.7, w: 3.5, h: 1.6,
    fontFace: 'Bebas Neue', fontSize: 120, color: t.primary, bold: true,
  })

  // 曲タイトル
  slide.addText(row.title, {
    x: 0.55, y: 2.3, w: 6.2, h: 0.95,
    fontFace: 'Bebas Neue', fontSize: 44, color: t.fg, bold: true, charSpacing: 2,
  })

  // e.t.c
  if (row.etc) {
    slide.addText(row.etc, {
      x: 0.55, y: 3.25, w: 6.2, h: 0.4,
      fontFace: 'Noto Sans JP', fontSize: 12, color: t.muted, italic: true,
    })
  }

  // CONTENTS ヘッダ
  slide.addText('CONTENTS', {
    x: 0.55, y: 3.85, w: 4, h: 0.3,
    fontFace: 'JetBrains Mono', fontSize: 10, color: t.accent, bold: true, charSpacing: 6,
  })
  slide.addShape('rect', {
    x: 0.55, y: 4.18, w: 0.6, h: 0.02,
    fill: { color: t.accent }, line: { type: 'none' },
  })
  slide.addText(row.contents || '', {
    x: 0.55, y: 4.3, w: 6.2, h: 1.5,
    fontFace: 'Noto Sans JP', fontSize: 11, color: t.fg, valign: 'top', paraSpaceAfter: 3,
  })

  // STAGING ヘッダ
  slide.addText('STAGING', {
    x: 0.55, y: 5.95, w: 4, h: 0.3,
    fontFace: 'JetBrains Mono', fontSize: 10, color: t.accent, bold: true, charSpacing: 6,
  })
  slide.addShape('rect', {
    x: 0.55, y: 6.28, w: 0.6, h: 0.02,
    fill: { color: t.accent }, line: { type: 'none' },
  })
  slide.addText(row.staging || '', {
    x: 0.55, y: 6.4, w: 6.2, h: 0.9,
    fontFace: 'Noto Sans JP', fontSize: 11, color: t.fg, valign: 'top',
  })

  // 右カラム VJ画像グリッド
  const slotX = 7.0, slotY = 0.7, slotW = SLIDE_W - 7.5, slotH = SLIDE_H - 1.0
  const gap = 0.15
  const cellW = (slotW - gap) / 2
  const cellH = (slotH - gap) / 2

  slide.addText('REFERENCE', {
    x: slotX, y: 0.35, w: 4, h: 0.3,
    fontFace: 'JetBrains Mono', fontSize: 10, color: t.muted, charSpacing: 6,
  })

  const cells = [
    { x: slotX, y: slotY },
    { x: slotX + cellW + gap, y: slotY },
    { x: slotX, y: slotY + cellH + gap },
    { x: slotX + cellW + gap, y: slotY + cellH + gap },
  ]
  for (let i = 0; i < 4; i++) {
    const cell = cells[i]
    const imageId = row.imageIds[i]
    if (imageId) {
      const dataUrl = await getImageDataURL(imageId)
      if (dataUrl) {
        slide.addImage({
          data: dataUrl, x: cell.x, y: cell.y, w: cellW, h: cellH,
          sizing: { type: 'cover', w: cellW, h: cellH },
        })
        continue
      }
    }
    slide.addShape('rect', {
      x: cell.x, y: cell.y, w: cellW, h: cellH,
      fill: { color: t.bg }, line: { color: t.muted, width: 0.5, dashType: 'dash' },
    })
    slide.addText(`VJ ${i + 1}`, {
      x: cell.x, y: cell.y + cellH / 2 - 0.2, w: cellW, h: 0.4,
      fontFace: 'JetBrains Mono', fontSize: 10, color: t.muted, align: 'center', charSpacing: 4,
    })
  }
}

function addEndSlide(pres: PptxGenJS, sheet: OrientSheet, songCount: number) {
  const t = THEMES[sheet.theme]
  const slide = pres.addSlide()
  bg(slide, t.bg)

  // 上下ライン
  slide.addShape('rect', {
    x: 0, y: SLIDE_H / 2 - 1.3, w: SLIDE_W, h: 0.04,
    fill: { color: t.primary }, line: { type: 'none' },
  })
  slide.addShape('rect', {
    x: 0, y: SLIDE_H / 2 + 1.4, w: SLIDE_W, h: 0.04,
    fill: { color: t.primary }, line: { type: 'none' },
  })

  slide.addText('THE END', {
    x: 0, y: SLIDE_H / 2 - 1.1, w: SLIDE_W, h: 1.8,
    fontFace: 'Bebas Neue', fontSize: 200, color: t.fg, bold: true, align: 'center', charSpacing: 12,
  })
  slide.addText(`${sheet.cover.artistName}   ◆   ${sheet.cover.tourTitle}`, {
    x: 0, y: SLIDE_H / 2 + 0.7, w: SLIDE_W, h: 0.5,
    fontFace: 'JetBrains Mono', fontSize: 12, color: t.muted, align: 'center', charSpacing: 8,
  })

  // 統計
  slide.addText(`${songCount} SONGS  /  ${sheet.chapters.length} CHAPTERS  /  ${sheet.cover.shows.length} VENUES`, {
    x: 0, y: SLIDE_H - 0.8, w: SLIDE_W, h: 0.4,
    fontFace: 'JetBrains Mono', fontSize: 10, color: t.accent, align: 'center', charSpacing: 8,
  })
}
