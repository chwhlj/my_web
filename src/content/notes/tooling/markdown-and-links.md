---
title: Markdown 与双链写法
updated: 2026-12-13
summary: 站内两种链接都能用：标准 Markdown 和 Obsidian 双链，构建时统一变成普通链接。
tags: [markdown, tooling]
---

这个站支持两种站内链接，写哪种都行。

## 标准 Markdown

```md
[显示文字](/notes/tooling/git-workflow/)
```

## 双链

和 Obsidian 里一样：

```md
[[git-workflow]]            → 指向 notes/tooling/git-workflow
[[git-workflow|Git 流程]]    → 带别名
[[Markdown 与双链写法]]       → 也可以按标题解析
```

双链在构建时会被替换成普通的 `<a>` 标签，**不会**生成反向链接面板 —— 那是以后想加再加的东西。解析不到的链接会原样保留，不会导致构建失败，终端里会打印一条警告。

## 图片

放在 `public/` 下，用绝对路径引用：

```md
![说明](/images/example.png)
```

## 一点约定

- 文件名就是 URL，改了文件名链接就断了，所以起名的时候想清楚。
- 标签用英文短词，因为它会作为 URL 的一部分出现。
