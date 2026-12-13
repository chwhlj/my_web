import { defineConfig } from 'astro/config';
import { unified } from '@astrojs/markdown-remark';
import wikiLinks from './src/lib/remark-wiki-link.mjs';

// TODO: 换成你自己的域名，RSS 里的绝对地址依赖它
export default defineConfig({
  site: 'https://example.com',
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
