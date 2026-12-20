import React, { useMemo, useState } from 'react';
import { Download, Monitor, Save, SlidersHorizontal, Smartphone, Tablet, Wand2 } from 'lucide-react';
import type { DesignProject, ShapeVariant } from '../types/studio';
import { DEFAULT_EFFECTS } from '../types/studio';
import { STUDIO_ARTWORK } from '../data/assets';
import { DesignPreview } from './DesignPreview';
import { exportProjectFile } from '../utils/exportCanvas';

interface WallpaperStudioProps {
  onOpenInEditor: (project: DesignProject) => void;
  onSaveProject: (project: DesignProject) => void;
  onRecordDownload: (title: string, format: 'PNG' | 'JPG' | 'PDF', dims: string) => void;
  onNotify: (msg: string) => void;
}

const PRESETS = [
  { id: 'mobile', label: 'Mobile', width: 1080, height: 1920, Icon: Smartphone },
  { id: 'desktop', label: 'Desktop', width: 1920, height: 1080, Icon: Monitor },
  { id: 'tablet', label: 'Tablet', width: 1668, height: 2224, Icon: Tablet },
  { id: 'ultrawide', label: 'Ultrawide', width: 2560, height: 1080, Icon: SlidersHorizontal },
];

const COLLECTIONS = [
  { id: 'naruto', name: 'Naruto', image: STUDIO_ARTWORK.heroVista, accent: '#FF7A18', motif: 'chakra-seal' as ShapeVariant, subtitle: 'EMBER HORIZON' },
  { id: 'sasuke', name: 'Sasuke', image: STUDIO_ARTWORK.lightningStriker, accent: '#38BDF8', motif: 'eye-motif' as ShapeVariant, subtitle: 'STORM BLADE' },
  { id: 'itachi', name: 'Itachi', image: STUDIO_ARTWORK.crimsonMoon, accent: '#D72638', motif: 'crimson-cloud' as ShapeVariant, subtitle: 'CRIMSON ECLIPSE' },
  { id: 'madara', name: 'Madara', image: STUDIO_ARTWORK.voidEmperor, accent: '#8B5CF6', motif: 'ripple-rings' as ShapeVariant, subtitle: 'SHATTERED SKY' },
  { id: 'kakashi', name: 'Kakashi', image: STUDIO_ARTWORK.lightningStriker, accent: '#94A3B8', motif: 'shuriken' as ShapeVariant, subtitle: 'SILVER MIST' },
  { id: 'minato', name: 'Minato', image: STUDIO_ARTWORK.sageTemple, accent: '#FACC15', motif: 'kunai' as ShapeVariant, subtitle: 'GOLDEN FLASH' },
  { id: 'akatsuki', name: 'Akatsuki', image: STUDIO_ARTWORK.akatsukiClouds, accent: '#D72638', motif: 'crimson-cloud' as ShapeVariant, subtitle: 'RED CLOUD' },
  { id: 'legends', name: 'Legends', image: STUDIO_ARTWORK.sageTemple, accent: '#FF7A18', motif: 'chakra-seal' as ShapeVariant, subtitle: 'TORII SANCTUM' },
];

export const WallpaperStudio: React.FC<WallpaperStudioProps> = ({
  onOpenInEditor,
  onSaveProject,
  onRecordDownload,
  onNotify,
}) => {
  const [presetId, setPresetId] = useState('desktop');
  const [customW, setCustomW] = useState(1920);
  const [customH, setCustomH] = useState(1080);
  const [selectedCol, setSelectedCol] = useState(COLLECTIONS[0]);
  const [headline, setHeadline] = useState('UNLEASH YOUR LEGACY');
  const [showHeadline, setShowHeadline] = useState(true);
  const [showEmblem, setShowEmblem] = useState(true);
  const [showClockPreview, setShowClockPreview] = useState(true);
  const [auraIntensity, setAuraIntensity] = useState(0.35);
  const [vignette, setVignette] = useState(0.4);
  const [speedLines, setSpeedLines] = useState(0);
  const [filmGrain, setFilmGrain] = useState(0.14);
  const [exporting, setExporting] = useState(false);

  const dims = useMemo(() => {
    const p = PRESETS.find((item) => item.id === presetId);
    if (p) return { width: p.width, height: p.height };
    return { width: Math.max(400, customW), height: Math.max(400, customH) };
  }, [presetId, customW, customH]);

  const project: DesignProject = useMemo(() => {
    const isPortrait = dims.height > dims.width;
    const minSide = Math.min(dims.width, dims.height);
    const layers = [];

    if (showEmblem) {
      const s = Math.round(minSide * 0.24);
      layers.push({
        id: 'wp-emblem',
        name: 'Signature Motif',
        type: 'shape' as const,
        shape: selectedCol.motif,
        x: Math.round(dims.width / 2 - s / 2),
        y: isPortrait ? Math.round(dims.height * 0.62) : Math.round(dims.height * 0.14),
        width: s,
        height: selectedCol.motif === 'crimson-cloud' ? Math.round(s * 0.62) : s,
        rotation: 0,
        opacity: 0.55,
        fill: selectedCol.motif === 'crimson-cloud' ? selectedCol.accent : 'none',
        stroke: selectedCol.accent,
        strokeWidth: Math.max(3, Math.round(minSide * 0.004)),
      });
    }

    if (showHeadline && headline.trim()) {
      const fs = Math.round(minSide * (isPortrait ? 0.068 : 0.072));
      layers.push({
        id: 'wp-title',
        name: 'Wallpaper Title',
        type: 'text' as const,
        text: headline,
        x: Math.round(dims.width * 0.08),
        y: isPortrait ? Math.round(dims.height * 0.8) : Math.round(dims.height * 0.72),
        width: Math.round(dims.width * 0.84),
        height: Math.round(fs * 2),
        rotation: 0,
        opacity: 0.96,
        fontFamily: '"Archivo", sans-serif',
        fontSize: fs,
        fontWeight: 800,
        color: '#F8FAFC',
        textAlign: 'center' as const,
        letterSpacing: Math.round(fs * 0.08),
        lineHeight: 1.05,
        textEffect: 'neon' as const,
        shadowColor: selectedCol.accent,
        shadowBlur: 28,
      });
    }

    return {
      id: `wp-${selectedCol.id}-${Date.now()}`,
      title: `${selectedCol.name} ${presetId} Wallpaper`,
      category: 'Wallpaper',
      width: dims.width,
      height: dims.height,
      updatedAt: new Date().toISOString(),
      accentColor: selectedCol.accent,
      background: {
        type: 'image',
        color: '#08090F',
        imageSrc: selectedCol.image,
        overlayOpacity: 0.22,
      },
      effects: {
        ...DEFAULT_EFFECTS,
        auraColor: selectedCol.accent,
        auraIntensity,
        vignette,
        speedLines,
        filmGrain,
      },
      layers,
    };
  }, [dims, selectedCol, headline, showHeadline, showEmblem, auraIntensity, vignette, speedLines, filmGrain, presetId]);

  const handleExport = async (format: 'PNG' | 'JPG' | 'PDF') => {
    setExporting(true);
    try {
      await exportProjectFile(project, format, 0.94, 0.65);
      onRecordDownload(project.title, format, `${dims.width} × ${dims.height}`);
      onNotify(`Downloaded ${format} wallpaper (${dims.width}×${dims.height}).`);
    } catch {
      onNotify('Wallpaper export failed.');
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="pt-24 pb-24 lg:pb-16 px-5 lg:px-8 max-w-[1380px] mx-auto">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b border-line">
        <div>
          <p className="text-xs font-medium text-[#FF7A18] mb-2">Wallpaper Creation Studio</p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-ink">
            Craft crisp lockscreens and widescreens
          </h1>
          <p className="text-muted text-sm sm:text-[15px] mt-2 max-w-2xl">
            Select a device resolution, tune atmosphere and typography, preview with a live lockscreen clock, and export directly to PNG, JPG, or PDF.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              onSaveProject(project);
              onNotify(`Saved "${project.title}" to My Studio.`);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-elevated hover:bg-line text-sm font-medium text-ink cursor-pointer"
          >
            <Save className="w-4 h-4" />
            Save
          </button>
          <button
            type="button"
            onClick={() => onOpenInEditor(project)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#FF7A18] hover:bg-[#ff8c38] text-[#08090F] text-sm font-semibold cursor-pointer"
          >
            <Wand2 className="w-4 h-4" />
            Open in Editor
          </button>
        </div>
      </div>

      {/* Featured Collection Bar */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-5">
        {COLLECTIONS.map((col) => {
          const active = selectedCol.id === col.id;
          return (
            <button
              key={col.id}
              type="button"
              onClick={() => {
                setSelectedCol(col);
                setHeadline(col.subtitle);
              }}
              className={`px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                active
                  ? 'bg-ink text-canvas'
                  : 'bg-surface border border-line text-muted hover:text-ink'
              }`}
            >
              {col.name}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Live Preview Stage */}
        <div className="lg:col-span-8 bg-surface border border-line rounded-2xl p-6 sm:p-8 flex flex-col items-center justify-center min-h-[460px]">
          <div
            className="relative w-full flex items-center justify-center"
            style={{ maxWidth: dims.height > dims.width ? 340 : 780 }}
          >
            <DesignPreview
              width={dims.width}
              height={dims.height}
              background={project.background}
              effects={project.effects}
              layers={project.layers}
              className="w-full rounded-xl shadow-2xl border border-white/10"
            />
            {showClockPreview && (
              <div className="absolute inset-x-0 top-[12%] text-center pointer-events-none select-none drop-shadow-[0_4px_16px_rgba(0,0,0,0.85)]">
                <p className="text-[11px] font-medium tracking-[0.2em] text-white/80">SATURDAY · DEC 19</p>
                <p className="font-display font-bold text-white leading-none mt-1" style={{ fontSize: dims.height > dims.width ? 52 : 42 }}>
                  09:41
                </p>
              </div>
            )}
          </div>
          <p className="text-xs font-mono-num text-muted mt-5">
            {dims.width} × {dims.height} px · {selectedCol.name} Edition
          </p>
        </div>

        {/* Controls Column */}
        <div className="lg:col-span-4 bg-surface border border-line rounded-2xl p-5 space-y-5">
          <div>
            <p className="text-xs font-semibold text-ink mb-2.5">Resolution Preset</p>
            <div className="grid grid-cols-2 gap-2">
              {PRESETS.map(({ id, label, width, height, Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setPresetId(id)}
                  className={`flex items-center gap-2 px-3 py-2.5 rounded-xl text-left transition-colors cursor-pointer ${
                    presetId === id
                      ? 'bg-[#FF7A18]/15 text-[#FF7A18] ring-1 ring-[#FF7A18]/50'
                      : 'bg-elevated text-muted hover:text-ink'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold truncate">{label}</p>
                    <p className="text-[10px] font-mono-num opacity-75">
                      {width}×{height}
                    </p>
                  </div>
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setPresetId('custom')}
              className={`w-full mt-2 py-2 rounded-xl text-xs font-medium cursor-pointer ${
                presetId === 'custom'
                  ? 'bg-[#FF7A18]/15 text-[#FF7A18]'
                  : 'bg-elevated text-muted hover:text-ink'
              }`}
            >
              Custom Dimensions
            </button>
            {presetId === 'custom' && (
              <div className="grid grid-cols-2 gap-2 mt-2">
                <input
                  type="number"
                  value={customW}
                  onChange={(e) => setCustomW(Number(e.target.value))}
                  className="px-2.5 py-1.5 rounded-lg bg-elevated border border-line text-xs font-mono-num text-ink"
                  aria-label="Custom width"
                />
                <input
                  type="number"
                  value={customH}
                  onChange={(e) => setCustomH(Number(e.target.value))}
                  className="px-2.5 py-1.5 rounded-lg bg-elevated border border-line text-xs font-mono-num text-ink"
                  aria-label="Custom height"
                />
              </div>
            )}
          </div>

          <div className="space-y-3 pt-4 border-t border-line">
            <label className="block">
              <span className="text-xs font-medium text-muted">Overlay Title</span>
              <input
                type="text"
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                className="w-full mt-1 px-3 py-2 rounded-lg bg-elevated border border-line text-sm text-ink focus:outline-none focus:border-[#FF7A18]"
              />
            </label>

            <div className="flex flex-wrap gap-2">
              {[
                { label: 'Title', active: showHeadline, toggle: () => setShowHeadline((v) => !v) },
                { label: 'Emblem', active: showEmblem, toggle: () => setShowEmblem((v) => !v) },
                { label: 'Clock Preview', active: showClockPreview, toggle: () => setShowClockPreview((v) => !v) },
              ].map((t) => (
                <button
                  key={t.label}
                  type="button"
                  onClick={t.toggle}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                    t.active ? 'bg-ink text-canvas' : 'bg-elevated text-muted'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3 pt-4 border-t border-line">
            {[
              { label: 'Chakra Aura', value: auraIntensity, set: setAuraIntensity },
              { label: 'Vignette Depth', value: vignette, set: setVignette },
              { label: 'Speed Lines', value: speedLines, set: setSpeedLines },
              { label: 'Film Grain', value: filmGrain, set: setFilmGrain },
            ].map((s) => (
              <label key={s.label} className="block">
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-muted">{s.label}</span>
                  <span className="font-mono-num text-ink">{Math.round(s.value * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={s.value}
                  onChange={(e) => s.set(Number(e.target.value))}
                  className="w-full accent-[#FF7A18]"
                />
              </label>
            ))}
          </div>

          <div className="pt-4 border-t border-line space-y-2">
            <button
              type="button"
              disabled={exporting}
              onClick={() => handleExport('PNG')}
              className="w-full py-2.5 rounded-xl bg-[#FF7A18] hover:bg-[#ff8c38] text-[#08090F] text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              <Download className="w-4 h-4" />
              {exporting ? 'Exporting...' : 'Download PNG'}
            </button>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={exporting}
                onClick={() => handleExport('JPG')}
                className="py-2 rounded-xl bg-elevated hover:bg-line text-xs font-medium text-ink cursor-pointer"
              >
                Export JPG
              </button>
              <button
                type="button"
                disabled={exporting}
                onClick={() => handleExport('PDF')}
                className="py-2 rounded-xl bg-elevated hover:bg-line text-xs font-medium text-ink cursor-pointer"
              >
                Export PDF
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
