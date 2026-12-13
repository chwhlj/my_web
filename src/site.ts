// 站点级配置：改名字、简介、导航都从这里改。
export const SITE = {
  title: 'Hongfei',
  description: '个人站点：记录想法，整理笔记。',
  author: 'Hongfei',
  lang: 'zh-CN',
  // 卷首题跋用的起始年月，只在首页显示，不参与 RSS/SEO
  launched: '2026-12-14',
  // 改域名后记得同步 astro.config.mjs 里的 site
  nav: [
    { href: '/blog/', label: '博客' },
    { href: '/notes/', label: '笔记' },
    { href: '/search/', label: '搜索' },
    { href: '/about/', label: '关于' },
  ],
};
