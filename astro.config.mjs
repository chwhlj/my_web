import { defineConfig } from 'astro/config';
import { unified } from '@astrojs/markdown-remark';
import wikiLinks from './src/lib/remark-wiki-link.mjs';

// RSS / canonical / OG 里的绝对地址都依赖这里
export default defineConfig({
  site: 'https://hongfei.ccwu.cc',
  markdown: {
    processor: unified({
      remarkPlugins: [wikiLinks],
    }),
    // 代码块跟随站点主题：浅色用 min-light（近乎单色，贴水墨），深色用 min-dark
    shikiConfig: {
      themes: { light: 'min-light', dark: 'min-dark' },
      defaultColor: false,
    },
  },
});
