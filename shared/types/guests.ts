export type AlbumRole = 'owner' | 'recipient' | 'guest'

/** Who is looking at the album. Only the role and a display name reach the browser. */
export interface Viewer {
  role: AlbumRole
  name: string
}

export const guestDurations = [24, 48, 168] as const
export type GuestDuration = typeof guestDurations[number]

export interface GuestEntry {
  email: string
  name: string
  expiresAt: string
  addedAt: string
  addedBy: 'owner' | 'recipient'
}

export interface Wish {
  id: string
  name: string
  message: string
  createdAt: string
  mine: boolean
}

export interface WishReceipt {
  wish: Wish
  /** `email`: Daisy will also get an email shortly; `wall`: email is not set up, the wish is on the wall only. */
  delivery: 'email' | 'wall'
}

export interface GalleryPhoto {
  id: string
  name: string
  width: number
  height: number
  src: string
  srcset: string
  thumb: string
  full: string
  createdAt: string
  mine: boolean
}

export interface GalleryList {
  photos: GalleryPhoto[]
  canModerate: boolean
  canDownload: boolean
  remaining: number | null
}

export const wishLimits = { name: 60, message: 280, perGuest: 5 } as const
export const galleryLimits = {
  /** Longest edge the browser shrinks photos to before sending. */
  longEdge: 2048,
  /** What the server accepts in one request: a shrunken JPEG, or an original the browser could not read. */
  bytes: 40 * 1024 * 1024,
  perGuest: 30,
} as const

/** Stephen's little numbers page: counts only, no messages or photos. */
export interface AlbumStats {
  generatedAt: string
  people: {
    visitors: number
    guestsInvited: number
    guestsActive: number
    guestsVisited: number
    invitedByDaisy: number
  }
  daisy: { firstOpened: string | null, lastSeen: string | null, visits: number }
  wishes: { total: number, people: number, latest: string | null }
  emails: { configured: boolean, sent: number, waiting: number, notSent: number, lastDay: number, dailyLimit: number }
  photos: { total: number, people: number, latest: string | null }
  graduates: { portraitPublished: boolean, daisyPrints: number }
  kisses: number
  visitors: { name: string, role: AlbumRole, firstSeen: string, lastSeen: string, visits: number }[]
}

/** The most kisses one request may report (they are batched in the browser). */
export const kissBatchLimit = 40
