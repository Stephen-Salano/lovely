import { execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { mkdir, rename, writeFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import sharp from 'sharp'

const sourceDirectory = process.argv[2]
if (!sourceDirectory) {
  console.error('Usage: pnpm media:stage <Daisy source directory>')
  process.exit(1)
}

const destination = resolve(process.env.NUXT_PRIVATE_DATA_DIR || '.data', 'media')
const cutoutDirectory = process.env.CUTOUT_DIR
const ffmpeg = process.env.FFMPEG || 'ffmpeg'

/** Photos, by the name the album asks for. Cover slides also get a cutout layer. */
const photos = {
  'cover-1': '932c91b8-1ba5-4223-bc74-638d4a67e521.JPG',
  'cover-2': '2fd2e8c2-6df9-4455-a3d6-4d2d526cb7c4.JPG',
  'cover-3': 'WhatsApp Image 2026-12-07 at 13.27.11.jpeg',
  'sunset': '29ac88f6-155d-4a66-82d9-bbeb28230bdd.JPG',
  'first-date-dinner': '10408eac-76e3-46fd-897b-84e8e2e40781.JPG',
  'first-date-mirror': '7e3ac7dc-ca9f-48f0-b367-f72d56844dc2.JPG',
  'first-date-laugh': '9b46f7a8-cdb1-459e-806e-766e03ea8d6d.JPG',
  'fragrance-bottle': 'Fragrance_daisy_bought_for_me.png',
  'fragrance-box': 'Fragrance_in_box_2.png',
  'fragrance-gift': 'Fragrance_in_box.png',
  'fragrance-hand': 'Fragrance_in_my_hand.png',
  'movie-foyer': 'WhatsApp Image 2026-12-07 at 13.24.54.jpeg',
  'movie-seats': 'WhatsApp Image 2026-12-07 at 13.24.56.jpeg',
  'movie-peace': 'WhatsApp Image 2026-12-07 at 13.24.55 (1).jpeg',
  'movie-screen': 'WhatsApp Image 2026-12-07 at 13.24.56 (1).jpeg',
  'wedding-selfie': 'WhatsApp Image 2026-12-07 at 13.27.10 (6).jpeg',
  'wedding-mirror': 'WhatsApp Image 2026-12-07 at 13.27.10 (4).jpeg',
  'wedding-hallway': 'WhatsApp Image 2026-12-07 at 13.27.10 (3).jpeg',
  'wedding-together': 'WhatsApp Image 2026-12-07 at 13.27.10 (5).jpeg',
  'quiet-lazy': 'db426b9b-3b3c-4101-b622-592836b41e60.JPG',
  'quiet-call': 'e91b1e7f-1b6d-48ce-a6ba-9f573b301dff.JPG',
  'quiet-sleep': 'c84846c0-6948-4ec9-8e1c-a3508eb47587.JPG',
  'quiet-panda': 'd0bb9e94-c67f-4140-ad67-140e5db64342.JPG',
  'cheek-kiss': '321b0ae6-9629-4e02-a1c0-986da9af4e61.JPG',
  'stephen-graduation': 'WhatsApp Image 2026-12-07 at 13.59.04.jpeg',
  'graduation-sister': 'WhatsApp Image 2026-12-07 at 14.02.12.jpeg',
  'graduation-mom': 'WhatsApp Image 2026-12-07 at 14.02.23.jpeg',
}

/** Silent loops in the style of a Live Photo: the poster is the first frame, so the still and the clip line up. */
const clips = {
  together: 'WhatsApp Video 2026-12-07 at 13.27.11 (1).mp4',
  cinema: 'WhatsApp Video 2026-12-07 at 13.27.11.mp4',
  wave: 'c2c8c230-8dfb-4da0-b6bb-96d21b38a943.MP4',
  run: 'WhatsApp Video 2026-12-07 at 14.03.15.mp4',
}

await mkdir(destination, { recursive: true, mode: 0o750 })
const index = {}

async function writeSizes(name, image, widths) {
  let largest
  const variants = []
  for (const width of widths) {
    const temporary = join(destination, `.${name}-${width}.webp`)
    const result = await image.clone().resize({ width, withoutEnlargement: true }).webp({ quality: 80, alphaQuality: 90 })
      .toFile(temporary)
    await rename(temporary, join(destination, `${name}-${result.width}.webp`))
    if (!variants.includes(result.width))
      variants.push(result.width)
    largest = result
  }
  return { width: largest.width, height: largest.height, widths: variants }
}

for (const [name, source] of Object.entries(photos)) {
  const cover = name.startsWith('cover-')
  const widths = cover ? [720, 1200, 1800] : [480, 1080]
  let image = sharp(join(sourceDirectory, source)).autoOrient()
  if (name.startsWith('fragrance-'))
    image = sharp(await image.trim({ threshold: 4 }).toBuffer())
  index[name] = await writeSizes(name, image, widths)

  const cutout = cutoutDirectory && join(cutoutDirectory, `${name}-cut.png`)
  if (cover && cutout && existsSync(cutout))
    index[`${name}-cut`] = await writeSizes(`${name}-cut`, sharp(cutout), widths)
}

for (const [name, source] of Object.entries(clips)) {
  const input = join(sourceDirectory, source)
  execFileSync(ffmpeg, [
    '-hide_banner', '-loglevel', 'error', '-y', '-i', input,
    '-an', '-map_metadata', '-1', '-map_chapters', '-1',
    '-vf', 'fps=30,scale=\'min(720,iw)\':-2', '-c:v', 'libx264', '-preset', 'slow', '-crf', '25',
    // Keeps every clip light enough to play smoothly on mobile data.
    '-maxrate', '900k', '-bufsize', '1800k',
    '-pix_fmt', 'yuv420p', '-movflags', '+faststart',
    join(destination, `${name}.mp4`),
  ], { stdio: 'inherit' })
  const frame = execFileSync(ffmpeg, [
    '-hide_banner', '-loglevel', 'error', '-i', input,
    '-frames:v', '1', '-f', 'image2pipe', '-vcodec', 'png', 'pipe:1',
  ], { maxBuffer: 16 * 1024 * 1024 })
  const poster = await sharp(frame).resize({ width: 720, withoutEnlargement: true }).webp({ quality: 80 })
    .toFile(join(destination, `${name}-poster.webp`))
  index[name] = { width: poster.width, height: poster.height }

  if (name === 'together') {
    const backdrop = await sharp(frame).resize({ width: 900 }).blur(28).modulate({ brightness: 0.82, saturation: 1.15 })
      .webp({ quality: 70 }).toFile(join(destination, 'together-backdrop.webp'))
    index['together-backdrop'] = { width: backdrop.width, height: backdrop.height }
  }
}

await writeFile(join(destination, 'index.json'), JSON.stringify(index))
console.log(`Prepared ${Object.keys(photos).length} photos and ${Object.keys(clips).length} clips in ${destination}.`)
