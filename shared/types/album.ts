export interface AlbumPhoto {
  src: string
  srcset?: string
  width: number
  height: number
  alt: string
  caption?: string
}

export interface CoverSlide {
  photo: AlbumPhoto
  /** The two of them cut out of the photo, so the title can sit behind them. */
  cutout: AlbumPhoto | null
  /** CSS object-position for phone and wide screens; both faces must stay in frame. */
  focus: { narrow: string, wide: string }
  /** How far down the title sits, so heads overlap its lower edge like the Paper cover. */
  titleTop: { narrow: string, wide: string }
  /**
   * Landscape screens show the whole photo centered: how far it drops, how much it
   * zooms in, and where the title sits, so heads meet the title's lower edge.
   */
  landscape: { drop: string, zoom: number, titleTop: string }
}

export interface AlbumClip {
  src: string
  poster: AlbumPhoto
  label: string
}

/** A run of words with an optional pen mark, or a German phrase with its English gloss. */
export interface InkSegment {
  text: string
  mark?: InkMark
  gloss?: string
}
export type InkMark = 'highlight' | 'lavender' | 'underline' | 'circle'
export type InkParagraph = InkSegment[]

export interface GlanceTile {
  photo: AlbumPhoto
  clip?: AlbumClip
  note?: string
  shape: 'tall' | 'wide' | 'square'
}

export interface AlbumContent {
  canUpload: boolean
  cover: CoverSlide[]
  envelope: AlbumPhoto
  sunset: AlbumPhoto
  reflections: { photo: AlbumPhoto, essay: InkParagraph[] }
  kiss: AlbumPhoto
  world: {
    keepsakes: AlbumPhoto[]
    letter: InkParagraph[]
    filmstrip: AlbumPhoto[]
  }
  tenThings: InkParagraph[]
  glance: GlanceTile[]
  graduates: {
    stephen: AlbumPhoto
    daisy: AlbumPhoto | null
    family: AlbumPhoto[]
    /** Up to two prints Daisy (or Stephen) adds beside hers, e.g. with her family. */
    daisyFamily: DaisyPrint[]
  }
  ending: { clip: AlbumClip, backdrop: AlbumPhoto }
  /** Stephen's note to Daisy, shown before the magazine. Only Daisy and Stephen receive it. */
  greeting?: InkParagraph[]
}

export interface DaisyPrint {
  id: string
  src: string
  srcset: string
  width: number
  height: number
  alt: string
  caption: string
}

export const daisyPrintLimits = { count: 2, caption: 40 } as const

/** Stephen's editable words, as lightly marked-up text (see shared/utils/ink.ts). */
export interface AlbumWords {
  essay: string[]
  letter: string[]
  tenThings: string[]
  greeting: string[]
}

export const wordLimits = {
  paragraph: 900,
  thing: 180,
  essay: 8,
  letter: 10,
  tenThings: 10,
  greeting: 6,
} as const
