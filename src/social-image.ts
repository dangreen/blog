import type { ImageMetadata } from 'astro'
import { getImage } from 'astro:assets'
import defaultCover from '~/assets/cover.jpg'

const WIDTH = 1200
const HEIGHT = 630

/**
 * Get the image of a page for link previews.
 * @param cover - Cover of the page, the one of the blog by default.
 * @returns Cover cropped to the proportions of a large card, in its size unless the cover is smaller.
 */
export function getSocialImage(cover: ImageMetadata = defaultCover) {
  // Images are never enlarged, so a small cover needs a smaller crop to get the proportions
  const scale = Math.min(1, cover.width / WIDTH, cover.height / HEIGHT)

  return getImage({
    src: cover,
    format: 'jpg',
    quality: 'high',
    width: Math.round(WIDTH * scale),
    height: Math.round(HEIGHT * scale),
    fit: 'cover',
    position: 'center'
  })
}
