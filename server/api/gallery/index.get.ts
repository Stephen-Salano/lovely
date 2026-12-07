import type { GalleryList } from '#shared/types/guests'
import { galleryLimits } from '#shared/types/guests'

export default defineEventHandler(async (event): Promise<GalleryList> => {
  const viewer = await requireAlbumViewer(event)
  const photos = await listPhotos()
  const member = viewer.role !== 'guest'
  return {
    photos: photos.map(photo => toGalleryPhoto(photo, viewer.email)).reverse(),
    canModerate: member,
    canDownload: member,
    remaining: member ? null : Math.max(0, galleryLimits.perGuest - photos.filter(photo => photo.email === viewer.email).length),
  }
})
