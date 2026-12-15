import { defineConfig } from 'astro/config'
import sitemap from '@astrojs/sitemap'
import mdx from '@astrojs/mdx'
import pagefind from 'astro-pagefind'
import tailwindcss from '@tailwindcss/vite'
import expressiveCode from 'astro-expressive-code'

export default defineConfig({
  site: 'https://dangreen.blog',
  trailingSlash: 'always',
  // Lossless: the default, 'jsx', drops the space at a line break between two tags or a word and a link
  compressHTML: true,
  integrations: [
    expressiveCode({
      useDarkModeMediaQuery: false,
      themeCssSelector: theme => (theme.type === 'dark' ? '.dark' : '.light'),
      themes: ['github-dark-default', 'github-light-default'],
      frames: {
        extractFileNameFromCode: false
      },
      styleOverrides: {
        borderWidth: '1px',
        frames: {
          frameBoxShadowCssValue: 'none'
        }
      }
    }),
    sitemap({
      // Tag pages only repeat the cards of the home page, so they are out of search.
      // The first edition of the guide has the second one as its canonical page.
      filter: page => !page.includes('/tags/')
        && !page.endsWith('/how-to-setup-conventional-commits-in-javascript-project/')
    }),
    mdx(),
    pagefind({
      indexConfig: {
        // One index for all languages: with an index per language, a page finds only the posts in its own
        forceLanguage: 'en'
      }
    })
  ],
  vite: {
    plugins: [tailwindcss()]
  }
})
