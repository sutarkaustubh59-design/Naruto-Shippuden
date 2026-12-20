import type {
  DesignProject,
  DownloadHistoryItem,
  GeneratedArtItem,
  StudioProfile,
} from '../types/studio';

const KEYS = {
  projects: 'shinobi_studio_projects_v1',
  favTemplates: 'shinobi_studio_fav_templates_v1',
  favCharacters: 'shinobi_studio_fav_characters_v1',
  likedPosts: 'shinobi_studio_liked_posts_v1',
  uploads: 'shinobi_studio_uploads_v1',
  aiHistory: 'shinobi_studio_ai_history_v1',
  downloads: 'shinobi_studio_downloads_v1',
  profile: 'shinobi_studio_profile_v1',
  theme: 'shinobi_studio_theme_v1',
};

export interface UploadedAsset {
  id: string;
  name: string;
  dataUrl: string;
  addedAt: string;
}

export function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeStorage<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export const StudioStorage = {
  getProjects: () => readStorage<DesignProject[]>(KEYS.projects, []),
  saveProjects: (items: DesignProject[]) => writeStorage(KEYS.projects, items),

  getFavTemplates: () => readStorage<string[]>(KEYS.favTemplates, ['tpl-hokage-poster', 'tpl-uchiha-crimson']),
  saveFavTemplates: (ids: string[]) => writeStorage(KEYS.favTemplates, ids),

  getFavCharacters: () => readStorage<string[]>(KEYS.favCharacters, ['naruto', 'itachi']),
  saveFavCharacters: (ids: string[]) => writeStorage(KEYS.favCharacters, ids),

  getLikedPosts: () => readStorage<string[]>(KEYS.likedPosts, []),
  saveLikedPosts: (ids: string[]) => writeStorage(KEYS.likedPosts, ids),

  getUploads: () => readStorage<UploadedAsset[]>(KEYS.uploads, []),
  saveUploads: (items: UploadedAsset[]) => writeStorage(KEYS.uploads, items),

  getAIHistory: () => readStorage<GeneratedArtItem[]>(KEYS.aiHistory, []),
  saveAIHistory: (items: GeneratedArtItem[]) => writeStorage(KEYS.aiHistory, items),

  getDownloads: () => readStorage<DownloadHistoryItem[]>(KEYS.downloads, []),
  saveDownloads: (items: DownloadHistoryItem[]) => writeStorage(KEYS.downloads, items),

  getProfile: () =>
    readStorage<StudioProfile>(KEYS.profile, {
      displayName: 'Shinobi Creator',
      handle: '@creator',
      bio: 'Designing anime-inspired posters, wallpapers, and editorial visuals.',
    }),
  saveProfile: (profile: StudioProfile) => writeStorage(KEYS.profile, profile),

  getTheme: () => readStorage<'dark' | 'light'>(KEYS.theme, 'dark'),
  saveTheme: (theme: 'dark' | 'light') => writeStorage(KEYS.theme, theme),

  clearAll: () => {
    Object.values(KEYS).forEach((k) => {
      try {
        window.localStorage.removeItem(k);
      } catch {
        // ignore
      }
    });
  },
};
