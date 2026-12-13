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
    // 代码块跟随站点主题：浅色用 github-light，深色用 github-dark
    shikiConfig: {
      themes: { light: 'github-light', dark: 'github-dark' },
      defaultColor: false,
    },
  },
});
