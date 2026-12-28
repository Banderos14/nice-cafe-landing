import { fileURLToPath } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';
import { HERO_SIZES } from './src/data/heroSizes';
import photos from './src/data/photos.json' with { type: 'json' };

// Where the site is published. On another host set SITE_URL, for example https://savva.example.com/
const SITE_URL = (process.env.SITE_URL ?? 'https://banderos14.github.io/nice-cafe-landing/').replace(/\/*$/, '/');

/** What the first screen shows: the two headline fonts and the four hero photos. */
const HERO_FONTS = /(jost-latin-wght-normal|fraunces-latin-wght-italic)[^/]*\.woff2$/;
const HERO_PHOTOS = ['flat-white', 'pistachio-croissant', 'iced-matcha', 'room-white'] as const;

const firstScreen: Plugin = {
  name: 'first-screen',
  transformIndexHtml: {
    order: 'post',
    handler(html, { bundle }) {
      const base = new URL(SITE_URL).pathname;
      const preload = (attrs: Record<string, string>) => ({ tag: 'link', attrs: { rel: 'preload', ...attrs }, injectTo: 'head' as const });
      const fonts = Object.keys(bundle ?? {})
        .filter((file) => HERO_FONTS.test(file))
        .map((file) => preload({ as: 'font', type: 'font/woff2', crossorigin: '', href: base + file }));
      const images = HERO_PHOTOS.map((name) =>
        preload({
          as: 'image',
          type: 'image/webp',
          fetchpriority: 'high',
          imagesrcset: photos[name].widths.map((width) => `${base}photos/${name}-${width}.webp ${width}w`).join(', '),
          imagesizes: HERO_SIZES,
        }),
      );
      return {
        // Link previews need absolute addresses.
        html: html.replaceAll('%SITE_URL%', SITE_URL),
        tags: bundle ? [...fonts, ...images] : [],
      };
    },
  },
};

export default defineConfig({
  base: process.env.NODE_ENV === 'production' ? new URL(SITE_URL).pathname : '/',
  plugins: [react(), tailwindcss(), firstScreen],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
});
