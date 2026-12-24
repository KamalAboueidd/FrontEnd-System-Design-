import type { CollectionEntry } from 'astro:content';

export function slugifyTitle(title: string): string {
  return title
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function lessonSlug(lesson: CollectionEntry<'lessons'>): string {
  return slugifyTitle(lesson.data.title);
}
