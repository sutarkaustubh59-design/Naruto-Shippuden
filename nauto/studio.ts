export type StudioPage =
  | 'home'
  | 'discover'
  | 'templates'
  | 'characters'
  | 'wallpapers'
  | 'editor'
  | 'ai-lab'
  | 'community'
  | 'studio';

export type LayerType = 'text' | 'image' | 'shape' | 'sticker';

export type TextEffect =
  | 'none'
  | 'neon'
  | 'fire'
  | 'ice'
  | 'lightning'
  | 'metallic'
  | 'gradient'
  | '3d'
  | 'outline';

export type ShapeVariant =
  | 'rect'
  | 'circle'
  | 'ring'
  | 'line'
  | 'triangle'
  | 'chakra-seal'
  | 'crimson-cloud'
  | 'kunai'
  | 'shuriken'
  | 'scroll-bar'
  | 'eye-motif'
  | 'ripple-rings'
  | 'speech-bubble';

export interface CanvasLayer {
  id: string;
  name: string;
  type: LayerType;
  x: number; // % of canvas width (0-100) or px center-based; we use top-left in canvas px!
  y: number;
  width: number;
  height: number;
  rotation: number; // degrees
  opacity: number; // 0-1
  locked?: boolean;
  hidden?: boolean;
  // Text properties
  text?: string;
  fontFamily?: string;
  fontSize?: number;
  fontWeight?: number;
  color?: string;
  textAlign?: 'left' | 'center' | 'right';
  letterSpacing?: number;
  lineHeight?: number;
  textEffect?: TextEffect;
  textTransform?: 'none' | 'uppercase';
  // Image properties
  src?: string;
  fit?: 'cover' | 'contain';
  filter?: {
    brightness: number; // 0.5-1.5
    contrast: number; // 0.5-1.5
    saturate: number; // 0-2
    blur: number; // 0-20
    grayscale: number; // 0-1
  };
  // Shape / Sticker properties
  shape?: ShapeVariant;
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
  borderRadius?: number;
  // Common FX
  shadowColor?: string;
  shadowBlur?: number;
  shadowOffsetX?: number;
  shadowOffsetY?: number;
}

export interface CanvasEffects {
  auraColor: string;
  auraIntensity: number; // 0-1
  auraPosition: 'center' | 'top' | 'bottom' | 'left' | 'right';
  speedLines: number; // 0-1
  filmGrain: number; // 0-1
  vignette: number; // 0-1
  lightLeak: number; // 0-1
  halftone: number; // 0-1
  glitch: number; // 0-1
  smokeOverlay: number; // 0-1
}

export interface DesignBackground {
  type: 'solid' | 'gradient' | 'image';
  color: string;
  gradientFrom?: string;
  gradientTo?: string;
  gradientAngle?: number;
  imageSrc?: string;
  overlayOpacity?: number;
}

export interface DesignProject {
  id: string;
  title: string;
  category: string;
  width: number;
  height: number;
  updatedAt: string;
  background: DesignBackground;
  effects: CanvasEffects;
  layers: CanvasLayer[];
  thumbnail?: string;
  accentColor?: string;
}

export type TemplateCollection =
  | 'All'
  | 'Naruto Collection'
  | 'Legendary Uchiha'
  | 'Akatsuki Collection'
  | 'Other Anime'
  | 'Social & Posters'
  | 'Wallpapers';

export interface StudioTemplate {
  id: string;
  title: string;
  collection: Exclude<TemplateCollection, 'All'>;
  formatLabel: string;
  width: number;
  height: number;
  tier: 'Free' | 'Pro';
  accentColor: string;
  previewImage?: string;
  description: string;
  tags: string[];
  background: DesignBackground;
  effects: CanvasEffects;
  layers: CanvasLayer[];
}

export type CharacterGroup =
  | 'Team 7'
  | 'Legendary Shinobi'
  | 'Konoha Shinobi'
  | 'Other Legends'
  | 'Boruto Generation';

export interface CharacterProfile {
  id: string;
  name: string;
  epithet: string;
  group: CharacterGroup;
  village: string;
  summary: string;
  theme: string;
  palette: [string, string, string, string];
  motif: ShapeVariant;
  artwork?: string;
  relatedTemplateIds: string[];
}

export interface CommunityCreation {
  id: string;
  title: string;
  creatorName: string;
  creatorHandle: string;
  category: string;
  image: string;
  accentColor: string;
  likes: number;
  remixes: number;
  createdAt: string;
  description: string;
  templateId: string;
}

export interface GeneratedArtItem {
  id: string;
  prompt: string;
  style: string;
  mood: string;
  aspectRatio: string;
  imageUrl: string;
  createdAt: string;
  saved?: boolean;
}

export interface DownloadHistoryItem {
  id: string;
  title: string;
  format: 'PNG' | 'JPG' | 'PDF';
  dimensions: string;
  timestamp: string;
}

export interface StudioProfile {
  displayName: string;
  handle: string;
  bio: string;
}

export const DEFAULT_EFFECTS: CanvasEffects = {
  auraColor: '#FF7A18',
  auraIntensity: 0.25,
  auraPosition: 'center',
  speedLines: 0,
  filmGrain: 0.12,
  vignette: 0.35,
  lightLeak: 0.12,
  halftone: 0,
  glitch: 0,
  smokeOverlay: 0.1,
};
