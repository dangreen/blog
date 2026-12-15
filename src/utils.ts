/* oxlint-disable eslint/no-magic-numbers */
import {
  type ClassValue,
  clsx
} from 'clsx'
import { twMerge } from 'tailwind-merge'
import { Palette } from './constants'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function getPostPath(id: string) {
  return `/post/${id}/`
}

export function getOgImagePath(id = 'index') {
  return `/og/${id}.jpg`
}

export function getTagPath(tag: string) {
  return `/tags/${tag}/`
}

function stringToHash(string: string) {
  let hash = 0

  for (let i = 0; i < string.length; i++) {
    const char = string.charCodeAt(i)

    hash = (hash << 5) - hash + char
    hash |= 0
  }

  return hash
}

export function getTagColor(tag: string) {
  const hash = stringToHash(tag)
  const index = hash % Palette.length
  const color = Palette.at(index)!

  return {
    light: {
      backgroundColor: color.light.bg,
      color: color.light.text
    },
    dark: {
      backgroundColor: color.dark.bg,
      color: color.dark.text
    }
  }
}

export function formatDate(date: Date) {
  return date.toLocaleDateString('en-US', {
    month: 'long',
    day: '2-digit',
    year: 'numeric'
  })
}

export function readingTime(html: string) {
  const textOnly = html.replace(/<[^>]+>/g, '')
  const wordCount = textOnly.split(/\s+/).length
  const readingTimeMinutes = (wordCount / 200 + 1).toFixed()

  return readingTimeMinutes
}

interface Entity {
  data: {
    draft?: boolean | undefined
    date: Date
    tags?: string[] | undefined
    translation?: string | undefined
  }
}

function filterPublished<T extends Entity>(items: T[], translation = false) {
  return items
    .filter(item => !item.data.draft && (translation || !item.data.translation))
    .sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf())
}

export async function selectPublished<T extends Entity>(items: T[] | Promise<T[]>) {
  return filterPublished(await items)
}

export async function selectPublishedAndTranslations<T extends Entity>(items: T[] | Promise<T[]>) {
  const published = filterPublished(await items, true)

  return published.reduce<[T[], T[]]>((acc, item) => {
    if (item.data.translation) {
      acc[1].push(item)
    } else {
      acc[0].push(item)
    }

    return acc
  }, [[], []])
}

export function selectTags<T extends Entity>(items: T[]) {
  return [...new Set(items.flatMap(item => item.data.tags || []))].sort()
}
