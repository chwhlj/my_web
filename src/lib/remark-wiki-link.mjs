import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * 把 Obsidian 风格的双链 `[[笔记]]` / `[[笔记|别名]]`
 * 在构建时转换成站内标准链接。
 *
 * 解析顺序：文件名 slug（含子目录路径）→ 文件名 → 标题，大小写不敏感。
 * 解析不到时保留原样文本，不阻断构建。
 */

const CONTENT_ROOT = fileURLToPath(new URL('../content/', import.meta.url));
const WIKI_RE = /\[\[([^[\]|]+?)(?:\|([^[\]]+?))?\]\]/g;

function listMarkdown(dir) {
  const out = [];
  let entries;
  try {
    entries = readdirSync(dir, { withFileTypes: true });
  } catch {
    return out;
  }
  for (const entry of entries) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...listMarkdown(full));
    else if (entry.isFile() && entry.name.endsWith('.md')) out.push(full);
  }
  return out;
}

function readTitle(file) {
  const text = readFileSync(file, 'utf8');
  const frontmatter = text.match(/^\uFEFF?---\r?\n([\s\S]*?)\r?\n---/);
  if (!frontmatter) return null;
  const line = frontmatter[1].match(/^title:\s*(.+)$/m);
  if (!line) return null;
  return line[1].trim().replace(/^["']|["']$/g, '');
}

function buildIndex() {
  const index = new Map();
  for (const kind of ['posts', 'notes']) {
    const base = join(CONTENT_ROOT, kind);
    for (const file of listMarkdown(base)) {
      const slug = relative(base, file).replace(/\\/g, '/').replace(/\.md$/, '');
      const baseName = slug.split('/').pop();
      const url = kind === 'posts' ? `/blog/${slug}/` : `/notes/${slug}/`;
      const record = { slug, kind, url };
      const keys = [slug.toLowerCase(), baseName.toLowerCase()];
      const title = readTitle(file);
      if (title) keys.push(title.toLowerCase());
      for (const key of keys) {
        if (!index.has(key)) index.set(key, record);
      }
    }
  }
  return index;
}

function textToNodes(value, index, missing) {
  const parts = [];
  let last = 0;
  let match;
  WIKI_RE.lastIndex = 0;

  while ((match = WIKI_RE.exec(value)) !== null) {
    if (match.index > last) {
      parts.push({ type: 'text', value: value.slice(last, match.index) });
    }
    const target = match[1].trim();
    const alias = match[2]?.trim();
    const hit = index.get(target.toLowerCase());
    if (hit) {
      parts.push({
        type: 'link',
        url: hit.url,
        children: [{ type: 'text', value: alias || target }],
      });
    } else {
      missing.add(target);
      parts.push({ type: 'text', value: match[0] });
    }
    last = match.index + match[0].length;
  }

  if (last === 0) return null;
  if (last < value.length) parts.push({ type: 'text', value: value.slice(last) });
  return parts;
}

function walk(node, index, missing) {
  if (!Array.isArray(node.children)) return;
  const next = [];
  for (const child of node.children) {
    if (child.type === 'text') {
      const parts = textToNodes(child.value, index, missing);
      if (parts) next.push(...parts);
      else next.push(child);
      continue;
    }
    // 代码和已有链接内部不做替换
    if (child.type === 'link' || child.type === 'inlineCode' || child.type === 'code') {
      next.push(child);
      continue;
    }
    walk(child, index, missing);
    next.push(child);
  }
  node.children = next;
}

export default function wikiLinks() {
  const index = buildIndex();
  const missing = new Set();

  return (tree) => {
    walk(tree, index, missing);
    if (missing.size > 0) {
      console.warn(
        `[wiki-link] 未解析的双链：${[...missing].map((t) => `[[${t}]]`).join('、')}`,
      );
    }
  };
}
