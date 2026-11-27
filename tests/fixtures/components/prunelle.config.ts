import { icons } from '@prunellejs/icons/plugin'
import { defineConfig } from 'prunelle/config'

export default defineConfig({ lang: 'en', compliance: { legalNotice: false }, plugins: [icons()] })
