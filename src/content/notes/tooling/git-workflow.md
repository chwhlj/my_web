---
title: Git 日常流程
updated: 2026-12-12
summary: 一个人用 Git 的最短路径：改、看、提交、推。
tags: [git, tooling]
---

一个人维护站点，Git 其实只需要四个动作。

## 每天的动作

```bash
git status            # 看改了哪些文件
git add -A            # 全部加入暂存区
git commit -m "说明"   # 记一次
git push              # 推到远端，触发自动部署
```

## 两条规则

1. **提交信息写「为什么」，不是「改了什么」**。diff 本身已经说明了改了什么。
2. **一次提交只做一件事**。以后回滚或排查问题时，粒度太粗的提交会让人很难受。

## 出问题时的救命操作

```bash
git log --oneline -10     # 最近十次提交
git diff HEAD~1           # 和上一次比
git restore <file>        # 撤销未提交的修改
git revert <commit>       # 安全地撤销一次已推送的提交
```

不要用 `git reset --hard` 处理已经推送过的历史，那只会制造更多麻烦。

延伸阅读：[[markdown-and-links|Markdown 与双链写法]]
