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

  for (const row of sheet.rows) {
    if (row.chapterId && row.chapterId !== lastChapterId) {
      const ch = chaptersById.get(row.chapterId)
      if (ch) addChapterSlide(pres, sheet, ch)
      lastChapterId = row.chapterId
    }
    await addRowSlide(pres, sheet, row, chaptersById.get(row.chapterId ?? ''))
  }

  addEndSlide(pres, sheet)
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

  slide.addShape('rect', {
    x: 0, y: 0, w: 0.25, h: SLIDE_H,
    fill: { color: t.primary }, line: { type: 'none' },
  })
  slide.addText(sheet.cover.subtitle || '', {
    x: 0.8, y: 0.6, w: SLIDE_W - 1.6, h: 0.5,
    fontFace: 'JetBrains Mono', fontSize: 14, color: t.muted, bold: true,
  })
  slide.addText(sheet.cover.artistName, {
    x: 0.8, y: 1.2, w: SLIDE_W - 1.6, h: 1.2,
    fontFace: 'Bebas Neue', fontSize: 80, color: t.fg, bold: true,
  })
  slide.addText(sheet.cover.tourTitle, {
    x: 0.8, y: 2.5, w: SLIDE_W - 1.6, h: 1.6,
    fontFace: 'Bebas Neue', fontSize: 120, color: t.primary, bold: true,
  })

  const showLines: PptxGenJS.TextProps[] = []
  sheet.cover.shows.forEach((s) => {
    showLines.push({
      text: `【${s.city}】 ${s.venue}\n`,
      options: { fontFace: 'Noto Sans JP', fontSize: 18, color: t.accent, bold: true },
    })
    s.dates.forEach((d) => {
      showLines.push({
        text: `  ${d.date}  開場 ${d.open} ／ 開演 ${d.start}\n`,
        options: { fontFace: 'Noto Sans JP', fontSize: 14, color: t.fg },
      })
    })
    showLines.push({ text: '\n', options: { fontSize: 8 } })
  })
  slide.addText(showLines, {
    x: 0.8, y: 4.4, w: SLIDE_W - 1.6, h: 2.8,
    valign: 'top',
  })
}

function addStorySlide(pres: PptxGenJS, sheet: OrientSheet) {
  const t = THEMES[sheet.theme]
  const slide = pres.addSlide()
  bg(slide, t.bg)

  slide.addText('STORY', {
    x: 0.6, y: 0.4, w: 3, h: 0.6,
    fontFace: 'Bebas Neue', fontSize: 36, color: t.primary, bold: true,
  })
  slide.addShape('line', {
    x: 0.6, y: 1.05, w: SLIDE_W - 1.2, h: 0,
    line: { color: t.primary, width: 1 },
  })
  slide.addText(sheet.story.ja || '', {
    x: 0.6, y: 1.4, w: (SLIDE_W - 1.6) / 2, h: 5.6,
    fontFace: 'Noto Sans JP', fontSize: 16, color: t.fg, valign: 'top',
    paraSpaceAfter: 6,
  })
  slide.addText(sheet.story.en || '', {
    x: SLIDE_W / 2 + 0.2, y: 1.4, w: (SLIDE_W - 1.6) / 2, h: 5.6,
    fontFace: 'Noto Sans JP', fontSize: 14, color: t.accent, valign: 'top', italic: true,
    paraSpaceAfter: 6,
  })
}

function addChapterSlide(pres: PptxGenJS, sheet: OrientSheet, ch: Chapter) {
  const t = THEMES[sheet.theme]
  const slide = pres.addSlide()
  bg(slide, t.bg)

  slide.addShape('rect', {
    x: 0, y: SLIDE_H / 2 - 0.04, w: SLIDE_W, h: 0.08,
    fill: { color: t.chapter }, line: { type: 'none' },
  })
  slide.addText(ch.number, {
    x: 0.6, y: 2.5, w: SLIDE_W - 1.2, h: 0.8,
    fontFace: 'JetBrains Mono', fontSize: 24, color: t.chapter, bold: true,
  })
  slide.addText(ch.title, {
    x: 0.6, y: 3.2, w: SLIDE_W - 1.2, h: 1.6,
    fontFace: 'Bebas Neue', fontSize: 110, color: t.fg, bold: true,
  })
  if (ch.subtitle) {
    slide.addText(ch.subtitle, {
      x: 0.6, y: 4.8, w: SLIDE_W - 1.2, h: 0.6,
      fontFace: 'Noto Sans JP', fontSize: 18, color: t.muted, italic: true,
    })
  }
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

  if (chapter) {
    slide.addText(`${chapter.number}  ${chapter.title}`, {
      x: 0.5, y: 0.25, w: 8, h: 0.35,
      fontFace: 'JetBrains Mono', fontSize: 11, color: t.chapter, bold: true,
    })
  }
  slide.addText(`${row.index}${KIND_LABEL[row.kind] ? `  [${KIND_LABEL[row.kind]}]` : ''}`, {
    x: 0.5, y: 0.7, w: 4, h: 0.6,
    fontFace: 'JetBrains Mono', fontSize: 18, color: t.primary, bold: true,
  })
  slide.addText(row.title, {
    x: 0.5, y: 1.2, w: 8, h: 1.0,
    fontFace: 'Bebas Neue', fontSize: 48, color: t.fg, bold: true,
  })
  if (row.etc) {
    slide.addText(row.etc, {
      x: 0.5, y: 2.2, w: 8, h: 0.5,
      fontFace: 'Noto Sans JP', fontSize: 14, color: t.muted, italic: true,
    })
  }

  slide.addText('CONTENTS', {
    x: 0.5, y: 2.85, w: 4, h: 0.35,
    fontFace: 'JetBrains Mono', fontSize: 11, color: t.accent, bold: true,
  })
  slide.addText(row.contents || '', {
    x: 0.5, y: 3.2, w: 6.0, h: 1.9,
    fontFace: 'Noto Sans JP', fontSize: 12, color: t.fg, valign: 'top',
  })

  slide.addText('STAGING', {
    x: 0.5, y: 5.2, w: 4, h: 0.35,
    fontFace: 'JetBrains Mono', fontSize: 11, color: t.accent, bold: true,
  })
  slide.addText(row.staging || '', {
    x: 0.5, y: 5.55, w: 6.0, h: 1.6,
    fontFace: 'Noto Sans JP', fontSize: 12, color: t.fg, valign: 'top',
  })

  const slotX = 6.9, slotY = 0.7, slotW = 6.0, slotH = 6.3
  const cellW = (slotW - 0.2) / 2
  const cellH = (slotH - 0.2) / 2
  const cells = [
    { x: slotX, y: slotY },
    { x: slotX + cellW + 0.2, y: slotY },
    { x: slotX, y: slotY + cellH + 0.2 },
    { x: slotX + cellW + 0.2, y: slotY + cellH + 0.2 },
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
      fontFace: 'JetBrains Mono', fontSize: 10, color: t.muted, align: 'center',
    })
  }
}

function addEndSlide(pres: PptxGenJS, sheet: OrientSheet) {
  const t = THEMES[sheet.theme]
  const slide = pres.addSlide()
  bg(slide, t.bg)
  slide.addText('END', {
    x: 0, y: SLIDE_H / 2 - 1.4, w: SLIDE_W, h: 2.0,
    fontFace: 'Bebas Neue', fontSize: 180, color: t.primary, bold: true, align: 'center',
  })
  slide.addText(`${sheet.cover.artistName}  /  ${sheet.cover.tourTitle}`, {
    x: 0, y: SLIDE_H / 2 + 0.6, w: SLIDE_W, h: 0.6,
    fontFace: 'JetBrains Mono', fontSize: 14, color: t.muted, align: 'center',
  })
}
