# my_web

个人站点：博客 + 笔记。纯静态，内容全部是 Markdown，放进 Git 就是全部家当。

## 技术栈

- [Astro](https://astro.build) —— 静态生成，页面默认零 JS
- 内容用 Content Collections 管理，frontmatter 有类型校验（见 `src/content.config.ts`）
- `[[双链]]` 由本地 remark 插件在构建时转成链接（`src/lib/remark-wiki-link.mjs`）
- 代码高亮 Shiki，跟随深浅色主题
- 搜索用 [Pagefind](https://pagefind.app)，构建时生成索引，只有 `/search/` 一个页面加载 JS
- RSS 走 `@astrojs/rss`

## 目录结构

```
src/
  content/
    posts/      # 博客，按时间排，进 RSS
    notes/      # 笔记，按主题分子目录，不进 RSS
  layouts/Base.astro        # 全站外壳：头部、导航、页脚、主题切换
  lib/
    content.ts              # 取内容、排序、取标签、格式化日期的公共函数
    remark-wiki-link.mjs    # [[双链]] 插件
  pages/                    # 路由：/ /blog /notes /search /tags /tags/[tag] /about /rss.xml
  styles/global.css         # 所有样式，含深色模式
  site.ts                   # 站点标题、简介、导航
astro.config.mjs            # 站点地址、markdown 插件、代码高亮主题
```

## 视觉

主题是「水墨丹青」：宣纸底、墨色字、朱红印；楷体作题，宋体行文。

- 颜色、字体、间距全部收在 `src/styles/global.css` 开头的 `:root` 里。改配色只动这一段；深色（夜墨）是同一文件里三处 `--paper / --ink / --seal` 覆盖块，别漏。
- 背景墨团在 `src/layouts/Base.astro` 的 `.ink-field`，用 SVG 的 `feTurbulence + feDisplacementMap` 做出洇开的边缘，纯装饰、不走 JS；文章页不渲染，窄屏隐藏。
- 字体用系统字体，不发外部请求：题头楷体（Windows `KaiTi` / macOS `Kaiti SC`），正文拉丁走 `Georgia`、中文落到宋体（`Songti SC` / `SimSun`）。
- 代码高亮用 Shiki 的 `min-light` / `min-dark`，配色贴近纸色；换主题改 `astro.config.mjs` 的 `shikiConfig.themes`。
- 图标（favicon）是朱红「墨」印。

## 本地开发

```bash
npm install
npm run dev       # http://localhost:4321，改文件自动刷新
npm run build     # 生成 dist/ 并自动建搜索索引
npm run preview   # 预览构建结果（搜索只在这里有效）
npm run reindex   # 只重建搜索索引，不重新构建页面
```

> 搜索索引由 Pagefind 在 `npm run build` 之后生成，所以 **`npm run dev` 下搜索页会提示"索引还没生成"**，这是预期行为。想完整看到搜索，用 `npm run build && npm run preview`。

## 写内容

### 博客 `src/content/posts/`

```md
---
title: 文章标题
date: 2026-12-13
summary: 一句话摘要，用于列表和 RSS
tags: [writing, meta]
---

正文……
```

### 笔记 `src/content/notes/`

`notes/` 下面的**子目录名就是分组名**，页面上按文件夹分组展示。

```md
---
title: 笔记标题
updated: 2026-12-13        # 必填，笔记靠它排序
summary: 可选
tags: [git, tooling]
---

正文……
```

两条约定：

- `draft: true` 的内容不会出现在列表和 RSS 里，也不会被生成页面。
- **URL 跟着文件名（slug）走，不跟标题走**。改标题不影响链接；想改链接就改文件名，旧链接会失效。

## 双链

在任意文章里写 `[[git-workflow]]` 或 `[[git-workflow|显示的文字]]`，构建时会解析成站内链接。

解析顺序：文件名 slug → 文件名 → 标题（大小写不敏感）。找不到就原样保留文字，并在构建日志里打一条警告。所以写错了不会让构建失败，但记得看一眼日志。

## 插图

图片放在 `src/assets/`（或者跟文章放同一个目录），用**相对路径**引用：

```md
![截图](../../assets/screenshot.png)
```

构建时 Astro 会把它转成 `/_astro/xxx.webp`、补上宽高、加 `loading="lazy"`，原图不用手动压缩。路径写错会在构建时报错，比运行时才发现要好。

## 搜索

站内搜索用 [Pagefind](https://pagefind.app)，全部在构建时完成，没有后端、没有第三方服务。

- 索引范围由 `data-pagefind-body` 决定：只有博客和笔记的正文会被索引，列表页、关于页不进索引。
- 结果里的标题来自文章 `<h1 data-pagefind-meta="title">`。
- 中文能搜：Pagefind 的扩展版对 `zh-cn` 页面做分词，`静态站`、`双链` 这种不带空格的词也能命中。
- 索引产物在 `dist/pagefind/`，部署时跟着 `dist` 一起上传，不需要额外配置。

写完后想单独重建索引：`npm run reindex`（前提是 `dist` 已经存在）。

## 部署

站点是纯静态产物，任何静态托管都能放。以 Cloudflare Pages 为例：

1. 把仓库推到 GitHub（`git init` → 提交 → 推到你的仓库）。
2. Cloudflare Pages → Create project → 连接仓库。
3. 构建设置：Framework `Astro`，Build command `npm run build`，Output directory `dist`。
4. 之后每次 `git push` 自动重新构建上线。

**域名已经配好**：`site` 是 `https://hongfei.ccwu.cc`，RSS、canonical、OG 的绝对地址都依赖它；换域名只需改 `astro.config.mjs` 一处。

在 Cloudflare Pages 里绑定自定义域名：项目 → Custom domains → 填 `hongfei.ccwu.cc`，按提示在 DNS 里加一条 CNAME 指向 `<项目名>.pages.dev`，HTTPS 证书会自动签发。

再顺手改一下 `src/site.ts` 里的标题、简介和导航。

## 现在没做、以后可能要的

- 相关推荐、阅读时长、归档页
- 评论、邮件订阅（需要一个第三方服务）
- OG 分享图（按文章标题自动生成）
- 图片的响应式 `srcset`（目前只做了格式转换和尺寸标注）

加之前先问一句：它会不会让"写一篇"这件事变麻烦？会，就先不加。
