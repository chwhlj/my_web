import { getCollection, type CollectionEntry } from 'astro:content';

export type Post = CollectionEntry<'posts'>;
export type Note = CollectionEntry<'notes'>;

export const postUrl = (id: string) => `/blog/${id}/`;
export const noteUrl = (id: string) => `/notes/${id}/`;

/** 已发布的博客，按日期倒序。draft: true 不进列表、不生成路由。 */
export async function getPublishedPosts(): Promise<Post[]> {
  const entries = await getCollection('posts', ({ data }) => !data.draft);
  return entries.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

/** 已发布的笔记，按标题排序。 */
export async function getPublishedNotes(): Promise<Note[]> {
  const entries = await getCollection('notes', ({ data }) => !data.draft);
  return entries.sort((a, b) => a.data.title.localeCompare(b.data.title, 'zh-CN'));
}

export type FeedItem = {
  kind: 'post' | 'note';
  title: string;
  url: string;
  date: Date;
  summary?: string;
};

/** 主页用：博客与笔记合并成一条时间线，按"最后更新"排序。 */
export async function getLatest(limit = 5): Promise<FeedItem[]> {
  const [posts, notes] = await Promise.all([getPublishedPosts(), getPublishedNotes()]);

  const items: FeedItem[] = [
    ...posts.map((p) => ({
      kind: 'post' as const,
      title: p.data.title,
      url: postUrl(p.id),
      date: p.data.date,
      summary: p.data.summary,
    })),
    ...notes.map((n) => ({
      kind: 'note' as const,
      title: n.data.title,
      url: noteUrl(n.id),
      date: n.data.updated,
      summary: n.data.summary,
    })),
  ];

  return items.sort((a, b) => b.date.valueOf() - a.date.valueOf()).slice(0, limit);
}

/** 按顶层目录给笔记分组，例如 notes/tooling/git 的 group 是 "tooling"。 */
export function groupNotesByFolder(notes: Note[]) {
  const groups = new Map<string, Note[]>();
  for (const note of notes) {
    const parts = note.id.split('/');
    const key = parts.length > 1 ? parts[0] : '未分类';
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(note);
  }
  return [...groups.entries()].sort((a, b) => a[0].localeCompare(b[0], 'zh-CN'));
}

export type TagCount = { tag: string; total: number; posts: number; notes: number };

/** 所有标签及使用次数，按次数降序，同次数按名称排。 */
export async function getAllTags(): Promise<TagCount[]> {
  const [posts, notes] = await Promise.all([getPublishedPosts(), getPublishedNotes()]);
  const map = new Map<string, TagCount>();

  const bump = (tag: string, kind: 'posts' | 'notes') => {
    const item = map.get(tag) ?? { tag, total: 0, posts: 0, notes: 0 };
    item.total += 1;
    item[kind] += 1;
    map.set(tag, item);
  };

  for (const post of posts) for (const tag of post.data.tags ?? []) bump(tag, 'posts');
  for (const note of notes) for (const tag of note.data.tags ?? []) bump(tag, 'notes');

  return [...map.values()].sort((a, b) => b.total - a.total || a.tag.localeCompare(b.tag));
}

export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(date);
}
