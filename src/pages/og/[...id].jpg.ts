import { readFile } from 'node:fs/promises'
import type {
  APIContext,
  InferGetStaticPropsType
} from 'astro'
import { getCollection } from 'astro:content'
import satori from 'satori'
import sharp from 'sharp'
import {
  OgImage,
  Site
} from '~/constants'
import {
  formatDate,
  getTagColor,
  selectPublishedAndTranslations
} from '~/utils'

interface Page {
  title: string
  subtitle?: string | undefined
  tags?: string[] | undefined
  date?: Date | undefined
}

const REGULAR = 400
const MEDIUM = 500
const SEMIBOLD = 600
// Three lines of the larger size and four of the smaller one fit above the tags
const LONG_TITLE_LENGTH = 70
const TITLE_SIZE = 80
const LONG_TITLE_SIZE = 64
const fonts = await Promise.all(
  ['latin', 'cyrillic'].flatMap(subset => ([REGULAR, MEDIUM, SEMIBOLD] as const).map(async weight => ({
    name: `Inter ${subset}`,
    weight,
    data: await readFile(`./node_modules/@fontsource/inter/files/inter-${subset}-${weight}-normal.woff`)
  })))
)
const icon = `data:image/png;base64,${await readFile('./public/favicon.png', 'base64')}`

function box(style: Record<string, string | number>, children: unknown) {
  return {
    type: 'div',
    props: {
      style: {
        display: 'flex',
        ...style
      },
      children
    }
  }
}

function template({
  title,
  subtitle,
  tags,
  date
}: Page) {
  return box({
    boxSizing: 'border-box',
    width: '100%',
    height: '100%',
    flexDirection: 'column',
    padding: '72px 80px',
    fontFamily: 'Inter latin, Inter cyrillic',
    color: '#0a0a0a',
    backgroundColor: '#f5f5f5'
  }, [
    box({
      flexGrow: 1,
      flexDirection: 'column',
      justifyContent: 'center'
    }, [
      box({
        fontSize: title.length > LONG_TITLE_LENGTH ? LONG_TITLE_SIZE : TITLE_SIZE,
        fontWeight: SEMIBOLD,
        lineHeight: 1.1,
        letterSpacing: '-0.03em',
        textWrap: 'balance'
      }, title),
      subtitle && box({
        marginTop: 20,
        fontSize: 34,
        color: '#404040'
      }, subtitle),
      tags && box({
        flexWrap: 'wrap',
        gap: 14,
        marginTop: 32
      }, tags.map(tag => box({
        padding: '8px 20px',
        borderRadius: 99,
        fontSize: 24,
        fontWeight: MEDIUM,
        ...getTagColor(tag).light
      }, tag)))
    ]),
    box({
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingTop: 32,
      borderTop: '2px solid #d4d4d4',
      fontSize: 28,
      color: '#525252'
    }, [
      box({
        alignItems: 'center',
        gap: 14,
        fontWeight: MEDIUM,
        color: '#262626'
      }, [
        {
          type: 'img',
          props: {
            src: icon,
            width: 38,
            height: 38
          }
        },
        Site.Domain
      ]),
      date && formatDate(date)
    ])
  ])
}

export async function getStaticPaths() {
  const posts = await selectPublishedAndTranslations(getCollection('posts'))
  const home: Page = {
    title: Site.Name,
    subtitle: Site.Description
  }

  return [
    {
      params: {
        id: 'index'
      },
      props: home
    },
    ...posts.flat().map(({ id, data }) => ({
      params: {
        id
      },
      props: data
    }))
  ]
}

// The image that social networks and chats show for a link to a page, at /og/<post id>.jpg
export async function GET({ props }: APIContext<InferGetStaticPropsType<typeof getStaticPaths>>) {
  const svg = await satori(template(props), {
    width: OgImage.Width,
    height: OgImage.Height,
    fonts
  })
  const image = await sharp(Buffer.from(svg))
    .jpeg({
      quality: 90,
      // Colored text on colored tags blurs with the default subsampling
      chromaSubsampling: '4:4:4',
      mozjpeg: true
    })
    .toBuffer()

  return new Response(new Uint8Array(image), {
    headers: {
      'Content-Type': 'image/jpeg'
    }
  })
}
