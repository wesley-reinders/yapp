import { snippetKey, type Project } from './api';

const storageKey = 'yapp.snippetFavorites';

export function readFavorites() {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(storageKey) ?? '[]');
    if (Array.isArray(stored)) {
      return new Set(stored.filter((key): key is string => typeof key === 'string'));
    }
  } catch {
    // Favorites can still be used for this session.
  }
  return new Set<string>();
}

export function storeFavorites(favorites: Set<string>) {
  localStorage.setItem(storageKey, JSON.stringify([...favorites]));
}

export function sortSnippets(project: Project, favorites: Set<string>) {
  const starred: string[] = [];
  const remaining: string[] = [];
  for (const file of project.snippets) {
    const group = favorites.has(snippetKey(project.name, file)) ? starred : remaining;
    group.push(file);
  }
  return [...starred, ...remaining];
}

export function snippetName(file: string) {
  return file.replace(/\.php$/, '');
}
