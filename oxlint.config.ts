import { defineConfig } from '@trigen/oxlint'
import baseConfig from '@trigen/oxlint-config'
import bundlerConfig from '@trigen/oxlint-config/bundler'
import tsTypeCheckedConfig from '@trigen/oxlint-config/typescript-type-checked'

export default defineConfig({
  ignorePatterns: ['**/dist/', '**/.astro/'],
  options: {
    typeAware: true,
    typeCheck: true
  },
  env: {
    browser: true,
    node: true
  },
  extends: [
    baseConfig,
    bundlerConfig,
    tsTypeCheckedConfig
  ],
  overrides: [
    {
      // A component's frontmatter and scripts sit in its markup: the script's first line is
      // indented as the markup is, and a part needs no import to be a module
      files: ['**/*.astro'],
      globals: {
        Astro: 'readonly'
      },
      rules: {
        'import/unambiguous': 'off',
        'stylistic-js/indent': 'off',
        'stylistic-js/eol-last': 'off',
        'stylistic-js/no-trailing-spaces': 'off'
      }
    }
  ]
})
