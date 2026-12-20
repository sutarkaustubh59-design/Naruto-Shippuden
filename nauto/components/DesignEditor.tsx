import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Check,
  Copy,
  Download,
  Eye,
  EyeOff,
  Grid,
  Image as ImageIcon,
  Layers,
  LayoutTemplate,
  Lock,
  Redo2,
  Save,
  Share2,
  Shapes,
  Sparkles,
  Trash2,
  Type,
  Undo2,
  Unlock,
  Upload,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type {
  CanvasEffects,
  CanvasLayer,
  DesignProject,
  ShapeVariant,
  TextEffect,
} from '../types/studio';
import { BACKGROUND_PRESETS, EDITOR_FONTS, STUDIO_ARTWORK } from '../data/assets';
import { TEMPLATES } from '../data/templates';
import { CHARACTERS } from '../data/characters';
import { ShapeMotif } from './ShapeMotif';
import { getTextEffectStyle } from './DesignPreview';
import { exportProjectFile, hexToRgba } from '../utils/exportCanvas';
import type { UploadedAsset } from '../utils/storage';

interface DesignEditorProps {
  initialProject: DesignProject;
  uploads: UploadedAsset[];
  onAddUpload: (asset: UploadedAsset) => void;
  onSaveProject: (project: DesignProject) => void;
  onRecordDownload: (title: string, format: 'PNG' | 'JPG' | 'PDF', dims: string) => void;
  onExit: () => void;
  onNotify: (msg: string) => void;
}

type LeftTab = 'templates' | 'elements' | 'text' | 'backgrounds' | 'uploads' | 'effects';

const CANVAS_PRESETS = [
  { label: 'Poster', width: 900, height: 1200 },
  { label: 'Square Post', width: 1080, height: 1080 },
  { label: 'Thumbnail', width: 1280, height: 720 },
  { label: 'Mobile Wall', width: 540, height: 960 },
  { label: 'Banner', width: 1280, height: 520 },
];

const SHAPE_LIBRARY: Array<{ shape: ShapeVariant; label: string; fill: string; stroke: string }> = [
  { shape: 'chakra-seal', label: 'Chakra Seal', fill: 'none', stroke: '#FF7A18' },
  { shape: 'crimson-cloud', label: 'Red Cloud', fill: '#D72638', stroke: '#F8FAFC' },
  { shape: 'eye-motif', label: 'Clan Eye', fill: '#11131C', stroke: '#D72638' },
  { shape: 'ripple-rings', label: 'Ripple Rings', fill: 'none', stroke: '#8B5CF6' },
  { shape: 'shuriken', label: 'Shuriken', fill: '#08090F', stroke: '#FF7A18' },
  { shape: 'kunai', label: 'Kunai', fill: '#CBD5E1', stroke: '#F8FAFC' },
  { shape: 'scroll-bar', label: 'Scroll', fill: '#F3EFE6', stroke: '#FF7A18' },
  { shape: 'speech-bubble', label: 'Speech Bubble', fill: '#FFFFFF', stroke: '#08090F' },
  { shape: 'rect', label: 'Rectangle', fill: '#FF7A18', stroke: 'none' },
  { shape: 'circle', label: 'Circle', fill: '#8B5CF6', stroke: 'none' },
  { shape: 'ring', label: 'Ring', fill: 'none', stroke: '#38BDF8' },
  { shape: 'triangle', label: 'Triangle', fill: '#D72638', stroke: 'none' },
  { shape: 'line', label: 'Divider', fill: '#F8FAFC', stroke: 'none' },
];

const TEXT_EFFECTS: Array<{ id: TextEffect; label: string }> = [
  { id: 'none', label: 'None' },
  { id: 'neon', label: 'Neon' },
  { id: 'fire', label: 'Fire' },
  { id: 'ice', label: 'Ice' },
  { id: 'lightning', label: 'Lightning' },
  { id: 'metallic', label: 'Metallic' },
  { id: 'gradient', label: 'Gradient' },
  { id: '3d', label: '3D Shadow' },
  { id: 'outline', label: 'Outline' },
];

function cloneProject(p: DesignProject): DesignProject {
  return JSON.parse(JSON.stringify(p)) as DesignProject;
}

export const DesignEditor: React.FC<DesignEditorProps> = ({
  initialProject,
  uploads,
  onAddUpload,
  onSaveProject,
  onRecordDownload,
  onExit,
  onNotify,
}) => {
  const [project, setProject] = useState<DesignProject>(() => cloneProject(initialProject));
  const [history, setHistory] = useState<DesignProject[]>(() => [cloneProject(initialProject)]);
  const [historyIdx, setHistoryIdx] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(initialProject.layers[0]?.id ?? null);
  const [leftTab, setLeftTab] = useState<LeftTab>('elements');
  const [rightTab, setRightTab] = useState<'properties' | 'layers'>('properties');
  const [zoom, setZoom] = useState(0.55);
  const [showGrid, setShowGrid] = useState(true);
  const [previewMode, setPreviewMode] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [exportFormat, setExportFormat] = useState<'PNG' | 'JPG' | 'PDF'>('PNG');
  const [exportQuality, setExportQuality] = useState(0.92);
  const [exportScale, setExportScale] = useState(1);
  const [exporting, setExporting] = useState(false);
  const [savedFlag, setSavedFlag] = useState(false);
  const [guideX, setGuideX] = useState<number | null>(null);
  const [guideY, setGuideY] = useState<number | null>(null);
  const [mobilePanelOpen, setMobilePanelOpen] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{
    mode: 'move' | 'resize';
    layerId: string;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
    origW: number;
    origH: number;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fitZoom = useCallback(() => {
    const el = stageRef.current;
    if (!el) return;
    const pad = 80;
    const rect = el.getBoundingClientRect();
    const scaleX = (rect.width - pad) / project.width;
    const scaleY = (rect.height - pad) / project.height;
    const next = Math.max(0.2, Math.min(1.2, Math.min(scaleX, scaleY)));
    setZoom(Number(next.toFixed(2)));
  }, [project.width, project.height]);

  useEffect(() => {
    fitZoom();
    const onResize = () => fitZoom();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [fitZoom]);

  const commitChange = useCallback(
    (updater: (prev: DesignProject) => DesignProject, pushHistory = true) => {
      setProject((prev) => {
        const next = updater(prev);
        if (pushHistory) {
          setHistory((h) => {
            const trimmed = h.slice(0, historyIdx + 1);
            const merged = [...trimmed, cloneProject(next)].slice(-35);
            setHistoryIdx(merged.length - 1);
            return merged;
          });
        }
        return next;
      });
      setSavedFlag(false);
    },
    [historyIdx]
  );

  const undo = useCallback(() => {
    if (historyIdx <= 0) return;
    const idx = historyIdx - 1;
    setHistoryIdx(idx);
    setProject(cloneProject(history[idx]));
  }, [history, historyIdx]);

  const redo = useCallback(() => {
    if (historyIdx >= history.length - 1) return;
    const idx = historyIdx + 1;
    setHistoryIdx(idx);
    setProject(cloneProject(history[idx]));
  }, [history, historyIdx]);

  const selectedLayer = project.layers.find((l) => l.id === selectedId) || null;

  const updateLayer = (id: string, patch: Partial<CanvasLayer>, push = false) => {
    commitChange(
      (prev) => ({
        ...prev,
        layers: prev.layers.map((l) => (l.id === id ? { ...l, ...patch } : l)),
      }),
      push
    );
  };

  const addLayer = (layer: Omit<CanvasLayer, 'id'>) => {
    const id = `layer-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const nextLayer: CanvasLayer = { ...layer, id };
    commitChange((prev) => ({ ...prev, layers: [...prev.layers, nextLayer] }), true);
    setSelectedId(id);
    setRightTab('properties');
  };

  const deleteLayer = useCallback(
    (id: string) => {
      commitChange(
        (prev) => ({ ...prev, layers: prev.layers.filter((l) => l.id !== id) }),
        true
      );
      if (selectedId === id) setSelectedId(null);
    },
    [commitChange, selectedId]
  );

  const duplicateLayer = useCallback(
    (id: string) => {
      const target = project.layers.find((l) => l.id === id);
      if (!target) return;
      const copy: CanvasLayer = {
        ...JSON.parse(JSON.stringify(target)),
        id: `layer-${Date.now()}`,
        name: `${target.name} Copy`,
        x: target.x + 28,
        y: target.y + 28,
      };
      commitChange((prev) => ({ ...prev, layers: [...prev.layers, copy] }), true);
      setSelectedId(copy.id);
    },
    [project.layers, commitChange]
  );

  const reorderLayer = (id: string, dir: 'up' | 'down') => {
    commitChange((prev) => {
      const arr = [...prev.layers];
      const idx = arr.findIndex((l) => l.id === id);
      if (idx === -1) return prev;
      const targetIdx = dir === 'up' ? idx + 1 : idx - 1;
      if (targetIdx < 0 || targetIdx >= arr.length) return prev;
      const [item] = arr.splice(idx, 1);
      arr.splice(targetIdx, 0, item);
      return { ...prev, layers: arr };
    }, true);
  };

  // Pointer dragging & resizing
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const d = dragRef.current;
      if (!d) return;
      const dx = (e.clientX - d.startX) / zoom;
      const dy = (e.clientY - d.startY) / zoom;

      setProject((prev) => {
        const layers = prev.layers.map((l) => {
          if (l.id !== d.layerId) return l;
          if (d.mode === 'move') {
            let nx = Math.round(d.origX + dx);
            let ny = Math.round(d.origY + dy);
            const cx = nx + l.width / 2;
            const cy = ny + l.height / 2;
            if (Math.abs(cx - prev.width / 2) < 12) {
              nx = Math.round(prev.width / 2 - l.width / 2);
              setGuideX(prev.width / 2);
            } else {
              setGuideX(null);
            }
            if (Math.abs(cy - prev.height / 2) < 12) {
              ny = Math.round(prev.height / 2 - l.height / 2);
              setGuideY(prev.height / 2);
            } else {
              setGuideY(null);
            }
            return { ...l, x: nx, y: ny };
          } else {
            return {
              ...l,
              width: Math.max(24, Math.round(d.origW + dx)),
              height: Math.max(24, Math.round(d.origH + dy)),
            };
          }
        });
        return { ...prev, layers };
      });
    };

    const onUp = () => {
      if (dragRef.current) {
        dragRef.current = null;
        setGuideX(null);
        setGuideY(null);
        setHistory((h) => {
          const trimmed = h.slice(0, historyIdx + 1);
          const merged = [...trimmed, cloneProject(project)].slice(-35);
          setHistoryIdx(merged.length - 1);
          return merged;
        });
      }
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, [zoom, historyIdx, project]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const isInput =
        target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT';
      if (isInput) return;

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'd' && selectedId) {
        e.preventDefault();
        duplicateLayer(selectedId);
      } else if ((e.key === 'Delete' || e.key === 'Backspace') && selectedId) {
        const layer = project.layers.find((l) => l.id === selectedId);
        if (layer && !layer.locked) {
          e.preventDefault();
          deleteLayer(selectedId);
        }
      } else if (selectedId && ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        e.preventDefault();
        const step = e.shiftKey ? 10 : 2;
        const l = project.layers.find((item) => item.id === selectedId);
        if (!l || l.locked) return;
        const dx = e.key === 'ArrowLeft' ? -step : e.key === 'ArrowRight' ? step : 0;
        const dy = e.key === 'ArrowUp' ? -step : e.key === 'ArrowDown' ? step : 0;
        updateLayer(selectedId, { x: l.x + dx, y: l.y + dy }, false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedId, project.layers, undo, redo, deleteLayer, duplicateLayer]);

  const handleSave = () => {
    const updated: DesignProject = {
      ...project,
      updatedAt: new Date().toISOString(),
    };
    onSaveProject(updated);
    setSavedFlag(true);
    onNotify(`Saved "${updated.title}" to My Studio.`);
  };

  const handleExport = async () => {
    setExporting(true);
    try {
      await exportProjectFile(project, exportFormat, exportQuality, exportScale);
      onRecordDownload(
        project.title,
        exportFormat,
        `${Math.round(project.width * exportScale)} × ${Math.round(project.height * exportScale)}`
      );
      setExportOpen(false);
      onNotify(`Exported ${exportFormat} successfully.`);
    } catch {
      onNotify('Export failed. Try lowering export scale.');
    } finally {
      setExporting(false);
    }
  };

  const handleUploadFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result);
      const asset: UploadedAsset = {
        id: `up-${Date.now()}`,
        name: file.name,
        dataUrl,
        addedAt: new Date().toISOString(),
      };
      onAddUpload(asset);
      addLayer({
        name: file.name.slice(0, 22),
        type: 'image',
        src: dataUrl,
        x: Math.round(project.width * 0.2),
        y: Math.round(project.height * 0.2),
        width: Math.round(project.width * 0.5),
        height: Math.round(project.width * 0.5),
        rotation: 0,
        opacity: 1,
        fit: 'cover',
        borderRadius: 12,
      });
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const updateEffects = (patch: Partial<CanvasEffects>) => {
    commitChange((prev) => ({ ...prev, effects: { ...prev.effects, ...patch } }), false);
  };

  const auraOrigin = {
    center: '50% 50%',
    top: '50% 18%',
    bottom: '50% 82%',
    left: '22% 50%',
    right: '78% 50%',
  }[project.effects.auraPosition];

  const bgStyle: React.CSSProperties =
    project.background.type === 'gradient'
      ? {
          backgroundImage: `linear-gradient(${project.background.gradientAngle ?? 135}deg, ${project.background.gradientFrom || project.background.color}, ${project.background.gradientTo || '#FF7A18'})`,
        }
      : { backgroundColor: project.background.color || '#08090F' };

  return (
    <div className="fixed inset-0 z-50 bg-canvas text-ink flex flex-col overflow-hidden">
      {/* Top Editor Toolbar */}
      <header className="h-14 shrink-0 bg-surface border-b border-line px-3 sm:px-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <button
            type="button"
            onClick={onExit}
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg hover:bg-elevated text-muted hover:text-ink transition-colors cursor-pointer shrink-0"
            aria-label="Back to studio"
            title="Exit editor"
          >
            <ArrowLeft className="w-[18px] h-[18px]" />
          </button>
          <input
            type="text"
            value={project.title}
            onChange={(e) => commitChange((prev) => ({ ...prev, title: e.target.value }), false)}
            className="bg-transparent font-display font-semibold text-sm sm:text-[15px] text-ink focus:outline-none focus:bg-elevated px-2 py-1 rounded-md min-w-[100px] max-w-[200px] sm:max-w-[260px] truncate"
            aria-label="Project title"
          />
          <select
            value={`${project.width}x${project.height}`}
            onChange={(e) => {
              const [w, h] = e.target.value.split('x').map(Number);
              if (w && h) commitChange((prev) => ({ ...prev, width: w, height: h }), true);
            }}
            className="hidden md:block bg-elevated text-ink text-xs font-mono-num px-2.5 py-1.5 rounded-lg border border-line focus:outline-none cursor-pointer"
            aria-label="Canvas dimensions"
          >
            {CANVAS_PRESETS.map((p) => (
              <option key={p.label} value={`${p.width}x${p.height}`}>
                {p.label} ({p.width}×{p.height})
              </option>
            ))}
          </select>
        </div>

        <div className="hidden lg:flex items-center gap-1.5">
          <button
            type="button"
            onClick={undo}
            disabled={historyIdx <= 0}
            className="p-2 rounded-lg text-muted hover:text-ink hover:bg-elevated disabled:opacity-35 cursor-pointer"
            title="Undo (Ctrl+Z)"
          >
            <Undo2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={redo}
            disabled={historyIdx >= history.length - 1}
            className="p-2 rounded-lg text-muted hover:text-ink hover:bg-elevated disabled:opacity-35 cursor-pointer"
            title="Redo (Ctrl+Shift+Z)"
          >
            <Redo2 className="w-4 h-4" />
          </button>
          <div className="w-px h-5 bg-line mx-1" />
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.2, Number((z - 0.1).toFixed(2))))}
            className="p-2 rounded-lg text-muted hover:text-ink hover:bg-elevated cursor-pointer"
            title="Zoom out"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={fitZoom}
            className="font-mono-num text-xs px-2 py-1 rounded-md hover:bg-elevated text-ink min-w-[48px] cursor-pointer"
            title="Fit to screen"
          >
            {Math.round(zoom * 100)}%
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(1.5, Number((z + 0.1).toFixed(2))))}
            className="p-2 rounded-lg text-muted hover:text-ink hover:bg-elevated cursor-pointer"
            title="Zoom in"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <div className="w-px h-5 bg-line mx-1" />
          <button
            type="button"
            onClick={() => setShowGrid((g) => !g)}
            className={`p-2 rounded-lg cursor-pointer transition-colors ${
              showGrid ? 'bg-[#FF7A18]/15 text-[#FF7A18]' : 'text-muted hover:text-ink hover:bg-elevated'
            }`}
            title="Toggle grid"
          >
            <Grid className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setPreviewMode((p) => !p)}
            className={`p-2 rounded-lg cursor-pointer transition-colors ${
              previewMode ? 'bg-[#38BDF8]/15 text-[#38BDF8]' : 'text-muted hover:text-ink hover:bg-elevated'
            }`}
            title="Toggle preview mode"
          >
            <Eye className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              navigator.clipboard?.writeText(window.location.href).catch(() => {});
              onNotify('Copied studio link to clipboard.');
            }}
            className="hidden sm:inline-flex p-2 rounded-lg text-muted hover:text-ink hover:bg-elevated cursor-pointer"
            title="Copy share link"
          >
            <Share2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-elevated hover:bg-line text-ink text-xs font-medium whitespace-nowrap cursor-pointer transition-colors"
          >
            {savedFlag ? <Check className="w-3.5 h-3.5 text-[#10B981]" /> : <Save className="w-3.5 h-3.5" />}
            {savedFlag ? 'Saved' : 'Save'}
          </button>
          <button
            type="button"
            onClick={() => setExportOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#FF7A18] hover:bg-[#ff8c38] text-[#08090F] text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors"
          >
            <Download className="w-3.5 h-3.5 stroke-[2.5]" />
            Export
          </button>
        </div>
      </header>

      {/* Main Workspace */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Left Icon Rail */}
        <aside className="hidden md:flex w-[72px] shrink-0 bg-surface border-r border-line flex-col items-center py-3 gap-1.5">
          {[
            { id: 'templates' as LeftTab, label: 'Templates', Icon: LayoutTemplate },
            { id: 'elements' as LeftTab, label: 'Elements', Icon: Shapes },
            { id: 'text' as LeftTab, label: 'Text', Icon: Type },
            { id: 'backgrounds' as LeftTab, label: 'Backdrop', Icon: ImageIcon },
            { id: 'uploads' as LeftTab, label: 'Uploads', Icon: Upload },
            { id: 'effects' as LeftTab, label: 'Effects', Icon: Sparkles },
          ].map(({ id, label, Icon }) => {
            const active = leftTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setLeftTab(id)}
                className={`w-14 h-14 rounded-xl flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
                  active ? 'bg-[#FF7A18]/15 text-[#FF7A18]' : 'text-muted hover:text-ink hover:bg-elevated'
                }`}
              >
                <Icon className="w-[18px] h-[18px]" />
                <span className="text-[10px] font-medium whitespace-nowrap">{label}</span>
              </button>
            );
          })}
        </aside>

        {/* Left Asset Drawer */}
        <aside className="hidden md:flex w-[268px] shrink-0 bg-surface border-r border-line flex-col overflow-hidden">
          <div className="px-4 py-3 border-b border-line flex items-center justify-between">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-muted">{leftTab}</h2>
          </div>
          <div className="flex-1 overflow-y-auto studio-scroll p-3.5 space-y-4">
            {leftTab === 'templates' && (
              <div className="space-y-2.5">
                {TEMPLATES.map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => {
                      commitChange(
                        (prev) => ({
                          ...prev,
                          width: tpl.width,
                          height: tpl.height,
                          background: JSON.parse(JSON.stringify(tpl.background)),
                          effects: JSON.parse(JSON.stringify(tpl.effects)),
                          layers: JSON.parse(JSON.stringify(tpl.layers)),
                        }),
                        true
                      );
                      setSelectedId(tpl.layers[0]?.id ?? null);
                      onNotify(`Loaded template: ${tpl.title}`);
                    }}
                    className="w-full text-left p-2.5 rounded-xl bg-elevated hover:ring-1 hover:ring-[#FF7A18] transition-all cursor-pointer group"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-ink truncate">{tpl.title}</span>
                      <span className="text-[10px] text-muted shrink-0">{tpl.tier}</span>
                    </div>
                    <p className="text-[11px] text-muted mt-0.5 truncate">{tpl.formatLabel}</p>
                  </button>
                ))}
              </div>
            )}

            {leftTab === 'elements' && (
              <>
                <div className="grid grid-cols-2 gap-2.5">
                  {SHAPE_LIBRARY.map((item) => (
                    <button
                      key={item.shape}
                      type="button"
                      onClick={() =>
                        addLayer({
                          name: item.label,
                          type: 'shape',
                          shape: item.shape,
                          x: Math.round(project.width / 2 - 90),
                          y: Math.round(project.height / 2 - 90),
                          width: item.shape === 'line' ? 240 : 180,
                          height: item.shape === 'line' ? 10 : item.shape === 'crimson-cloud' ? 115 : 180,
                          rotation: 0,
                          opacity: 0.95,
                          fill: item.fill,
                          stroke: item.stroke,
                          strokeWidth: item.fill === 'none' ? 4 : 2,
                        })
                      }
                      className="p-3 rounded-xl bg-elevated hover:ring-1 hover:ring-[#FF7A18] flex flex-col items-center gap-2 transition-all cursor-pointer"
                    >
                      <div className="w-11 h-11">
                        <ShapeMotif
                          variant={item.shape}
                          fill={item.fill}
                          stroke={item.stroke}
                          strokeWidth={3}
                        />
                      </div>
                      <span className="text-[11px] font-medium text-ink truncate w-full text-center">
                        {item.label}
                      </span>
                    </button>
                  ))}
                </div>

                <div>
                  <p className="text-[11px] font-medium text-muted mb-2">Character Palettes</p>
                  <div className="space-y-1.5">
                    {CHARACTERS.slice(0, 6).map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => {
                          commitChange(
                            (prev) => ({
                              ...prev,
                              effects: { ...prev.effects, auraColor: c.palette[0], auraIntensity: 0.42 },
                            }),
                            true
                          );
                          onNotify(`Applied ${c.name} aura palette.`);
                        }}
                        className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg bg-elevated hover:bg-line cursor-pointer"
                      >
                        <span className="text-xs font-medium text-ink truncate">{c.name}</span>
                        <span className="flex gap-1 shrink-0">
                          {c.palette.slice(0, 3).map((hex) => (
                            <span
                              key={hex}
                              className="w-3 h-3 rounded-full"
                              style={{ backgroundColor: hex }}
                            />
                          ))}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}

            {leftTab === 'text' && (
              <div className="space-y-2.5">
                {[
                  {
                    label: 'Add Display Headline',
                    sample: 'UNLEASH POWER',
                    size: 76,
                    font: '"Archivo", sans-serif',
                    weight: 800,
                    effect: 'fire' as TextEffect,
                  },
                  {
                    label: 'Add Manga Title',
                    sample: 'CHAPTER I',
                    size: 58,
                    font: '"Oswald", sans-serif',
                    weight: 700,
                    effect: '3d' as TextEffect,
                  },
                  {
                    label: 'Add Neon Subhead',
                    sample: 'MIDNIGHT STRIKE',
                    size: 46,
                    font: '"Bricolage Grotesque", sans-serif',
                    weight: 700,
                    effect: 'neon' as TextEffect,
                  },
                  {
                    label: 'Add Japanese Kanji',
                    sample: '忍びの道',
                    size: 64,
                    font: '"Noto Serif JP", serif',
                    weight: 700,
                    effect: 'none' as TextEffect,
                  },
                  {
                    label: 'Add Quote / Body',
                    sample: 'Every legend begins with a creation.',
                    size: 28,
                    font: '"Plus Jakarta Sans", sans-serif',
                    weight: 500,
                    effect: 'none' as TextEffect,
                  },
                ].map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() =>
                      addLayer({
                        name: preset.label.replace('Add ', ''),
                        type: 'text',
                        text: preset.sample,
                        x: Math.round(project.width * 0.12),
                        y: Math.round(project.height * 0.42),
                        width: Math.round(project.width * 0.76),
                        height: Math.round(preset.size * 1.6),
                        rotation: 0,
                        opacity: 1,
                        fontFamily: preset.font,
                        fontSize: preset.size,
                        fontWeight: preset.weight,
                        color: preset.effect === 'neon' ? '#38BDF8' : '#F8FAFC',
                        textAlign: 'center',
                        letterSpacing: 1,
                        lineHeight: 1.1,
                        textEffect: preset.effect,
                      })
                    }
                    className="w-full p-3.5 rounded-xl bg-elevated hover:ring-1 hover:ring-[#FF7A18] text-left transition-all cursor-pointer"
                  >
                    <span className="block text-[11px] text-muted mb-1">{preset.label}</span>
                    <span
                      className="block text-base font-bold text-ink truncate"
                      style={{ fontFamily: preset.font }}
                    >
                      {preset.sample}
                    </span>
                  </button>
                ))}
              </div>
            )}

            {leftTab === 'backgrounds' && (
              <div className="space-y-2.5">
                <div className="grid grid-cols-2 gap-2.5">
                  {BACKGROUND_PRESETS.map((bg) => (
                    <button
                      key={bg.id}
                      type="button"
                      onClick={() => commitChange((prev) => ({ ...prev, background: { ...bg } }), true)}
                      className="group relative h-20 rounded-xl overflow-hidden border border-line hover:border-[#FF7A18] transition-colors cursor-pointer"
                      style={
                        bg.type === 'gradient'
                          ? {
                              backgroundImage: `linear-gradient(${bg.gradientAngle ?? 135}deg, ${bg.gradientFrom}, ${bg.gradientTo})`,
                            }
                          : { backgroundColor: bg.color }
                      }
                    >
                      {bg.type === 'image' && bg.imageSrc && (
                        <img
                          src={bg.imageSrc}
                          alt={bg.name}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      )}
                      <span className="absolute inset-x-0 bottom-0 px-2 py-1 text-[10px] font-medium text-white bg-gradient-to-t from-black/80 to-transparent text-left truncate">
                        {bg.name}
                      </span>
                    </button>
                  ))}
                </div>
                <label className="block pt-2">
                  <span className="text-[11px] text-muted">Overlay Darken</span>
                  <input
                    type="range"
                    min={0}
                    max={0.85}
                    step={0.05}
                    value={project.background.overlayOpacity ?? 0.2}
                    onChange={(e) =>
                      commitChange(
                        (prev) => ({
                          ...prev,
                          background: { ...prev.background, overlayOpacity: Number(e.target.value) },
                        }),
                        false
                      )
                    }
                    className="w-full accent-[#FF7A18] mt-1"
                  />
                </label>
              </div>
            )}

            {leftTab === 'uploads' && (
              <div className="space-y-3">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleUploadFile}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full py-6 px-4 rounded-xl border border-dashed border-line hover:border-[#FF7A18] bg-elevated/60 text-center transition-colors cursor-pointer"
                >
                  <Upload className="w-6 h-6 mx-auto text-[#FF7A18] mb-2" />
                  <p className="text-xs font-semibold text-ink">Upload Local Artwork</p>
                  <p className="text-[11px] text-muted mt-0.5">PNG, JPG, WebP</p>
                </button>

                <div>
                  <p className="text-[11px] font-medium text-muted mb-2">Studio Artwork Library</p>
                  <div className="grid grid-cols-2 gap-2">
                    {Object.entries(STUDIO_ARTWORK).map(([key, src]) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() =>
                          addLayer({
                            name: key,
                            type: 'image',
                            src,
                            x: Math.round(project.width * 0.15),
                            y: Math.round(project.height * 0.2),
                            width: Math.round(project.width * 0.7),
                            height: Math.round(project.width * 0.45),
                            rotation: 0,
                            opacity: 1,
                            fit: 'cover',
                            borderRadius: 12,
                          })
                        }
                        className="h-16 rounded-lg overflow-hidden border border-line hover:border-[#FF7A18] cursor-pointer"
                      >
                        <img
                          src={src}
                          alt={key}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                </div>

                {uploads.length > 0 && (
                  <div>
                    <p className="text-[11px] font-medium text-muted mb-2">Your Uploads</p>
                    <div className="grid grid-cols-2 gap-2">
                      {uploads.map((asset) => (
                        <button
                          key={asset.id}
                          type="button"
                          onClick={() =>
                            addLayer({
                              name: asset.name,
                              type: 'image',
                              src: asset.dataUrl,
                              x: 80,
                              y: 80,
                              width: Math.round(project.width * 0.5),
                              height: Math.round(project.width * 0.5),
                              rotation: 0,
                              opacity: 1,
                              fit: 'cover',
                              borderRadius: 8,
                            })
                          }
                          className="h-16 rounded-lg overflow-hidden border border-line hover:border-[#FF7A18] cursor-pointer"
                        >
                          <img
                            src={asset.dataUrl}
                            alt={asset.name}
                            className="w-full h-full object-cover"
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {leftTab === 'effects' && (
              <div className="space-y-4">
                <div>
                  <label className="text-[11px] font-medium text-muted block mb-1.5">
                    Chakra Aura Color
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {['#FF7A18', '#38BDF8', '#8B5CF6', '#D72638', '#10B981', '#FACC15'].map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => updateEffects({ auraColor: c })}
                        className={`w-7 h-7 rounded-full cursor-pointer transition-transform ${
                          project.effects.auraColor === c ? 'ring-2 ring-white scale-110' : ''
                        }`}
                        style={{ backgroundColor: c }}
                        aria-label={`Aura ${c}`}
                      />
                    ))}
                  </div>
                </div>

                {[
                  { key: 'auraIntensity' as const, label: 'Aura Glow' },
                  { key: 'speedLines' as const, label: 'Speed Lines' },
                  { key: 'halftone' as const, label: 'Manga Halftone' },
                  { key: 'lightLeak' as const, label: 'Light Leak' },
                  { key: 'vignette' as const, label: 'Vignette' },
                  { key: 'filmGrain' as const, label: 'Film Grain' },
                  { key: 'glitch' as const, label: 'RGB Split Edge' },
                ].map(({ key, label }) => (
                  <label key={key} className="block">
                    <div className="flex items-center justify-between text-[11px] mb-1">
                      <span className="text-muted">{label}</span>
                      <span className="font-mono-num text-ink">
                        {Math.round(project.effects[key] * 100)}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.05}
                      value={project.effects[key]}
                      onChange={(e) => updateEffects({ [key]: Number(e.target.value) })}
                      className="w-full accent-[#FF7A18]"
                    />
                  </label>
                ))}
              </div>
            )}
          </div>
        </aside>

        {/* Center Editable Canvas Stage */}
        <main
          ref={stageRef}
          onClick={() => setSelectedId(null)}
          className={`flex-1 relative flex items-center justify-center overflow-auto studio-scroll p-6 sm:p-10 ${
            showGrid && !previewMode ? 'editor-grid-bg' : ''
          }`}
        >
          <div
            className="relative shadow-2xl shrink-0 transition-transform duration-100"
            style={{
              width: project.width * zoom,
              height: project.height * zoom,
            }}
          >
            <div
              className="origin-top-left relative overflow-hidden"
              style={{
                width: project.width,
                height: project.height,
                transform: `scale(${zoom})`,
                ...bgStyle,
              }}
            >
              {project.background.type === 'image' && project.background.imageSrc && (
                <>
                  <img
                    src={project.background.imageSrc}
                    alt=""
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 w-full h-full object-cover pointer-events-none select-none"
                  />
                  {project.background.overlayOpacity ? (
                    <div
                      className="absolute inset-0 pointer-events-none"
                      style={{
                        backgroundColor: `rgba(8,9,15,${project.background.overlayOpacity})`,
                      }}
                    />
                  ) : null}
                </>
              )}

              {/* Aura Effect */}
              {project.effects.auraIntensity > 0 && (
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    background: `radial-gradient(circle at ${auraOrigin}, ${hexToRgba(
                      project.effects.auraColor,
                      project.effects.auraIntensity * 0.62
                    )} 0%, transparent 65%)`,
                  }}
                />
              )}

              {/* Speed Lines */}
              {project.effects.speedLines > 0 && (
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    opacity: project.effects.speedLines * 0.6,
                    backgroundImage:
                      'repeating-conic-gradient(from 0deg at 50% 50%, rgba(255,255,255,0.45) 0deg 0.8deg, transparent 0.8deg 6deg)',
                    WebkitMaskImage:
                      'radial-gradient(circle at 50% 50%, transparent 32%, black 70%)',
                    maskImage: 'radial-gradient(circle at 50% 50%, transparent 32%, black 70%)',
                  }}
                />
              )}

              {/* Halftone */}
              {project.effects.halftone > 0 && (
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    opacity: project.effects.halftone * 0.45,
                    backgroundImage:
                      'radial-gradient(rgba(255,255,255,0.45) 1.5px, transparent 1.5px)',
                    backgroundSize: '14px 14px',
                  }}
                />
              )}

              {/* Layers */}
              {project.layers
                .filter((l) => !l.hidden)
                .map((layer) => {
                  const isSelected = !previewMode && layer.id === selectedId;
                  return (
                    <div
                      key={layer.id}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (!previewMode) setSelectedId(layer.id);
                      }}
                      onPointerDown={(e) => {
                        if (previewMode || layer.locked) return;
                        e.stopPropagation();
                        setSelectedId(layer.id);
                        dragRef.current = {
                          mode: 'move',
                          layerId: layer.id,
                          startX: e.clientX,
                          startY: e.clientY,
                          origX: layer.x,
                          origY: layer.y,
                          origW: layer.width,
                          origH: layer.height,
                        };
                      }}
                      className={`absolute select-none ${
                        previewMode
                          ? ''
                          : layer.locked
                            ? 'cursor-not-allowed'
                            : 'cursor-move'
                      }`}
                      style={{
                        left: layer.x,
                        top: layer.y,
                        width: layer.width,
                        height: layer.height,
                        opacity: layer.opacity,
                        transform: `rotate(${layer.rotation}deg)`,
                        transformOrigin: 'center center',
                        outline: isSelected ? `${Math.max(2, 2 / zoom)}px solid #FF7A18` : 'none',
                        outlineOffset: 2,
                      }}
                    >
                      {layer.type === 'text' && (
                        <div
                          className="w-full h-full whitespace-pre-wrap break-words"
                          style={{
                            fontFamily: layer.fontFamily || '"Archivo", sans-serif',
                            fontSize: layer.fontSize || 48,
                            fontWeight: layer.fontWeight || 700,
                            textAlign: layer.textAlign || 'left',
                            letterSpacing: `${layer.letterSpacing || 0}px`,
                            lineHeight: layer.lineHeight || 1.15,
                            textTransform: layer.textTransform || 'none',
                            ...getTextEffectStyle(layer),
                          }}
                        >
                          {layer.text}
                        </div>
                      )}
                      {layer.type === 'image' && layer.src && (
                        <img
                          src={layer.src}
                          alt={layer.name}
                          referrerPolicy="no-referrer"
                          draggable={false}
                          className="w-full h-full pointer-events-none"
                          style={{
                            objectFit: layer.fit || 'cover',
                            borderRadius: layer.borderRadius || 0,
                            filter: layer.filter
                              ? `brightness(${layer.filter.brightness}) contrast(${layer.filter.contrast}) saturate(${layer.filter.saturate}) blur(${layer.filter.blur}px) grayscale(${layer.filter.grayscale})`
                              : undefined,
                          }}
                        />
                      )}
                      {(layer.type === 'shape' || layer.type === 'sticker') && layer.shape && (
                        <ShapeMotif
                          variant={layer.shape}
                          fill={layer.fill}
                          stroke={layer.stroke}
                          strokeWidth={layer.strokeWidth}
                          borderRadius={layer.borderRadius}
                        />
                      )}

                      {isSelected && !layer.locked && (
                        <div
                          onPointerDown={(e) => {
                            e.stopPropagation();
                            dragRef.current = {
                              mode: 'resize',
                              layerId: layer.id,
                              startX: e.clientX,
                              startY: e.clientY,
                              origX: layer.x,
                              origY: layer.y,
                              origW: layer.width,
                              origH: layer.height,
                            };
                          }}
                          className="absolute -bottom-2 -right-2 bg-[#FF7A18] border-2 border-white rounded-sm cursor-nwse-resize"
                          style={{ width: Math.max(12, 12 / zoom), height: Math.max(12, 12 / zoom) }}
                        />
                      )}
                    </div>
                  );
                })}

              {/* Alignment Guides */}
              {guideX !== null && (
                <div
                  className="absolute top-0 bottom-0 w-px bg-[#38BDF8] pointer-events-none"
                  style={{ left: guideX }}
                />
              )}
              {guideY !== null && (
                <div
                  className="absolute left-0 right-0 h-px bg-[#38BDF8] pointer-events-none"
                  style={{ top: guideY }}
                />
              )}

              {/* Light Leak */}
              {project.effects.lightLeak > 0 && (
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    background: `linear-gradient(135deg, rgba(255,122,24,${project.effects.lightLeak * 0.35}) 0%, transparent 45%, rgba(56,189,248,${project.effects.lightLeak * 0.25}) 100%)`,
                  }}
                />
              )}

              {/* RGB Split edge glitch overlay */}
              {project.effects.glitch > 0 && (
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    boxShadow: `inset ${project.effects.glitch * 18}px 0 0 rgba(215,38,56,0.28), inset ${-project.effects.glitch * 18}px 0 0 rgba(56,189,248,0.28)`,
                  }}
                />
              )}

              {/* Vignette */}
              {project.effects.vignette > 0 && (
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    background: `radial-gradient(circle at 50% 50%, transparent 45%, rgba(4,5,10,${project.effects.vignette * 0.85}) 100%)`,
                  }}
                />
              )}

              {/* Film Grain */}
              {project.effects.filmGrain > 0 && (
                <div
                  className="absolute inset-0 pointer-events-none mix-blend-overlay"
                  style={{
                    opacity: project.effects.filmGrain * 0.45,
                    backgroundImage:
                      'radial-gradient(rgba(255,255,255,0.6) 0.7px, transparent 0.7px)',
                    backgroundSize: '4px 4px',
                  }}
                />
              )}
            </div>
          </div>

          {/* Mobile Drawer Trigger */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setMobilePanelOpen(true);
            }}
            className="md:hidden fixed bottom-5 right-5 z-20 inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-surface border border-line shadow-xl text-xs font-semibold text-ink cursor-pointer"
          >
            <Layers className="w-4 h-4 text-[#FF7A18]" />
            Edit Tools
          </button>
        </main>

        {/* Right Properties & Layers Panel */}
        <aside className="hidden lg:flex w-[280px] shrink-0 bg-surface border-l border-line flex-col overflow-hidden">
          <div className="grid grid-cols-2 border-b border-line">
            <button
              type="button"
              onClick={() => setRightTab('properties')}
              className={`py-3 text-xs font-semibold transition-colors cursor-pointer ${
                rightTab === 'properties'
                  ? 'text-[#FF7A18] border-b-2 border-[#FF7A18]'
                  : 'text-muted hover:text-ink'
              }`}
            >
              Properties
            </button>
            <button
              type="button"
              onClick={() => setRightTab('layers')}
              className={`py-3 text-xs font-semibold transition-colors cursor-pointer ${
                rightTab === 'layers'
                  ? 'text-[#FF7A18] border-b-2 border-[#FF7A18]'
                  : 'text-muted hover:text-ink'
              }`}
            >
              Layers ({project.layers.length})
            </button>
          </div>

          <div className="flex-1 overflow-y-auto studio-scroll p-4 space-y-4">
            {rightTab === 'properties' ? (
              !selectedLayer ? (
                <div className="text-center py-10 space-y-2">
                  <p className="text-sm font-medium text-ink">No layer selected</p>
                  <p className="text-xs text-muted">
                    Click an element on the canvas or add one from the left sidebar.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-ink truncate">
                      {selectedLayer.name}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => duplicateLayer(selectedLayer.id)}
                        className="p-1.5 rounded-md hover:bg-elevated text-muted hover:text-ink cursor-pointer"
                        title="Duplicate (Ctrl+D)"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateLayer(selectedLayer.id, { locked: !selectedLayer.locked }, true)
                        }
                        className="p-1.5 rounded-md hover:bg-elevated text-muted hover:text-ink cursor-pointer"
                        title="Lock layer"
                      >
                        {selectedLayer.locked ? (
                          <Lock className="w-3.5 h-3.5 text-[#FF7A18]" />
                        ) : (
                          <Unlock className="w-3.5 h-3.5" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteLayer(selectedLayer.id)}
                        className="p-1.5 rounded-md hover:bg-[#D72638]/15 text-muted hover:text-[#D72638] cursor-pointer"
                        title="Delete layer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Position & Size */}
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { label: 'X', value: selectedLayer.x, key: 'x' as const },
                      { label: 'Y', value: selectedLayer.y, key: 'y' as const },
                      { label: 'W', value: selectedLayer.width, key: 'width' as const },
                      { label: 'H', value: selectedLayer.height, key: 'height' as const },
                    ].map((f) => (
                      <label key={f.key} className="block">
                        <span className="text-[10px] text-muted">{f.label}</span>
                        <input
                          type="number"
                          value={Math.round(f.value)}
                          onChange={(e) =>
                            updateLayer(selectedLayer.id, { [f.key]: Number(e.target.value) })
                          }
                          className="w-full mt-0.5 px-2.5 py-1.5 rounded-lg bg-elevated border border-line text-xs font-mono-num text-ink focus:outline-none focus:border-[#FF7A18]"
                        />
                      </label>
                    ))}
                  </div>

                  {/* Rotation & Opacity */}
                  <label className="block">
                    <div className="flex justify-between text-[11px] mb-1">
                      <span className="text-muted">Rotation</span>
                      <span className="font-mono-num text-ink">{selectedLayer.rotation}°</span>
                    </div>
                    <input
                      type="range"
                      min={-180}
                      max={180}
                      value={selectedLayer.rotation}
                      onChange={(e) =>
                        updateLayer(selectedLayer.id, { rotation: Number(e.target.value) })
                      }
                      className="w-full accent-[#FF7A18]"
                    />
                  </label>

                  <label className="block">
                    <div className="flex justify-between text-[11px] mb-1">
                      <span className="text-muted">Opacity</span>
                      <span className="font-mono-num text-ink">
                        {Math.round(selectedLayer.opacity * 100)}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.05}
                      value={selectedLayer.opacity}
                      onChange={(e) =>
                        updateLayer(selectedLayer.id, { opacity: Number(e.target.value) })
                      }
                      className="w-full accent-[#FF7A18]"
                    />
                  </label>

                  {/* Text Inspector */}
                  {selectedLayer.type === 'text' && (
                    <div className="space-y-3 pt-3 border-t border-line">
                      <label className="block">
                        <span className="text-[11px] text-muted">Text Content</span>
                        <textarea
                          rows={2}
                          value={selectedLayer.text || ''}
                          onChange={(e) =>
                            updateLayer(selectedLayer.id, { text: e.target.value })
                          }
                          className="w-full mt-1 px-2.5 py-2 rounded-lg bg-elevated border border-line text-xs text-ink focus:outline-none focus:border-[#FF7A18] resize-none"
                        />
                      </label>

                      <label className="block">
                        <span className="text-[11px] text-muted">Font Family</span>
                        <select
                          value={selectedLayer.fontFamily || EDITOR_FONTS[0].value}
                          onChange={(e) =>
                            updateLayer(selectedLayer.id, { fontFamily: e.target.value }, true)
                          }
                          className="w-full mt-1 px-2.5 py-1.5 rounded-lg bg-elevated border border-line text-xs text-ink focus:outline-none cursor-pointer"
                        >
                          {EDITOR_FONTS.map((f) => (
                            <option key={f.label} value={f.value}>
                              {f.label}
                            </option>
                          ))}
                        </select>
                      </label>

                      <div className="grid grid-cols-2 gap-2">
                        <label className="block">
                          <span className="text-[10px] text-muted">Size (px)</span>
                          <input
                            type="number"
                            value={selectedLayer.fontSize || 48}
                            onChange={(e) =>
                              updateLayer(selectedLayer.id, { fontSize: Number(e.target.value) })
                            }
                            className="w-full mt-0.5 px-2.5 py-1.5 rounded-lg bg-elevated border border-line text-xs font-mono-num text-ink"
                          />
                        </label>
                        <label className="block">
                          <span className="text-[10px] text-muted">Color</span>
                          <input
                            type="color"
                            value={selectedLayer.color || '#F8FAFC'}
                            onChange={(e) =>
                              updateLayer(selectedLayer.id, { color: e.target.value })
                            }
                            className="w-full h-[30px] mt-0.5 rounded-lg bg-elevated border border-line cursor-pointer"
                          />
                        </label>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <label className="block">
                          <span className="text-[10px] text-muted">Tracking</span>
                          <input
                            type="number"
                            value={selectedLayer.letterSpacing || 0}
                            onChange={(e) =>
                              updateLayer(selectedLayer.id, {
                                letterSpacing: Number(e.target.value),
                              })
                            }
                            className="w-full mt-0.5 px-2.5 py-1.5 rounded-lg bg-elevated border border-line text-xs font-mono-num text-ink"
                          />
                        </label>
                        <label className="block">
                          <span className="text-[10px] text-muted">Line Height</span>
                          <input
                            type="number"
                            step={0.05}
                            value={selectedLayer.lineHeight || 1.15}
                            onChange={(e) =>
                              updateLayer(selectedLayer.id, {
                                lineHeight: Number(e.target.value),
                              })
                            }
                            className="w-full mt-0.5 px-2.5 py-1.5 rounded-lg bg-elevated border border-line text-xs font-mono-num text-ink"
                          />
                        </label>
                      </div>

                      <div className="flex items-center gap-1 bg-elevated p-1 rounded-lg">
                        {[
                          { id: 'left' as const, Icon: AlignLeft },
                          { id: 'center' as const, Icon: AlignCenter },
                          { id: 'right' as const, Icon: AlignRight },
                        ].map(({ id, Icon }) => (
                          <button
                            key={id}
                            type="button"
                            onClick={() => updateLayer(selectedLayer.id, { textAlign: id }, true)}
                            className={`flex-1 flex justify-center py-1.5 rounded-md cursor-pointer ${
                              (selectedLayer.textAlign || 'left') === id
                                ? 'bg-surface text-[#FF7A18]'
                                : 'text-muted hover:text-ink'
                            }`}
                          >
                            <Icon className="w-3.5 h-3.5" />
                          </button>
                        ))}
                      </div>

                      <div>
                        <span className="text-[11px] text-muted block mb-1.5">Text Effect</span>
                        <div className="grid grid-cols-3 gap-1.5">
                          {TEXT_EFFECTS.map((fx) => (
                            <button
                              key={fx.id}
                              type="button"
                              onClick={() =>
                                updateLayer(selectedLayer.id, { textEffect: fx.id }, true)
                              }
                              className={`py-1.5 px-1 rounded-lg text-[10.5px] font-medium cursor-pointer transition-colors ${
                                (selectedLayer.textEffect || 'none') === fx.id
                                  ? 'bg-[#FF7A18] text-[#08090F]'
                                  : 'bg-elevated text-muted hover:text-ink'
                              }`}
                            >
                              {fx.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Shape Inspector */}
                  {(selectedLayer.type === 'shape' || selectedLayer.type === 'sticker') && (
                    <div className="space-y-3 pt-3 border-t border-line">
                      <div className="grid grid-cols-2 gap-2">
                        <label className="block">
                          <span className="text-[10px] text-muted">Fill</span>
                          <input
                            type="color"
                            value={
                              selectedLayer.fill && selectedLayer.fill !== 'none'
                                ? selectedLayer.fill
                                : '#FF7A18'
                            }
                            onChange={(e) =>
                              updateLayer(selectedLayer.id, { fill: e.target.value })
                            }
                            className="w-full h-8 mt-0.5 rounded-lg bg-elevated border border-line cursor-pointer"
                          />
                        </label>
                        <label className="block">
                          <span className="text-[10px] text-muted">Stroke</span>
                          <input
                            type="color"
                            value={
                              selectedLayer.stroke && selectedLayer.stroke !== 'none'
                                ? selectedLayer.stroke
                                : '#F8FAFC'
                            }
                            onChange={(e) =>
                              updateLayer(selectedLayer.id, { stroke: e.target.value })
                            }
                            className="w-full h-8 mt-0.5 rounded-lg bg-elevated border border-line cursor-pointer"
                          />
                        </label>
                      </div>
                      <label className="block">
                        <div className="flex justify-between text-[11px] mb-1">
                          <span className="text-muted">Stroke Width</span>
                          <span className="font-mono-num text-ink">
                            {selectedLayer.strokeWidth ?? 2}px
                          </span>
                        </div>
                        <input
                          type="range"
                          min={0}
                          max={16}
                          value={selectedLayer.strokeWidth ?? 2}
                          onChange={(e) =>
                            updateLayer(selectedLayer.id, { strokeWidth: Number(e.target.value) })
                          }
                          className="w-full accent-[#FF7A18]"
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() => updateLayer(selectedLayer.id, { fill: 'none' }, true)}
                        className="w-full py-1.5 rounded-lg bg-elevated hover:bg-line text-xs text-muted hover:text-ink cursor-pointer"
                      >
                        Set Transparent Fill
                      </button>
                    </div>
                  )}

                  {/* Image Filter Inspector */}
                  {selectedLayer.type === 'image' && (
                    <div className="space-y-3 pt-3 border-t border-line">
                      <label className="block">
                        <div className="flex justify-between text-[11px] mb-1">
                          <span className="text-muted">Corner Radius</span>
                          <span className="font-mono-num text-ink">
                            {selectedLayer.borderRadius || 0}px
                          </span>
                        </div>
                        <input
                          type="range"
                          min={0}
                          max={400}
                          value={selectedLayer.borderRadius || 0}
                          onChange={(e) =>
                            updateLayer(selectedLayer.id, { borderRadius: Number(e.target.value) })
                          }
                          className="w-full accent-[#FF7A18]"
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() =>
                          updateLayer(
                            selectedLayer.id,
                            {
                              filter: {
                                brightness: 1,
                                contrast: 1.25,
                                saturate: 1.2,
                                blur: 0,
                                grayscale: 0,
                              },
                            },
                            true
                          )
                        }
                        className="w-full py-1.5 rounded-lg bg-elevated hover:bg-line text-xs text-ink cursor-pointer"
                      >
                        Apply Cinematic Grade
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateLayer(
                            selectedLayer.id,
                            {
                              filter: {
                                brightness: 1.05,
                                contrast: 1.35,
                                saturate: 0,
                                blur: 0,
                                grayscale: 1,
                              },
                            },
                            true
                          )
                        }
                        className="w-full py-1.5 rounded-lg bg-elevated hover:bg-line text-xs text-ink cursor-pointer"
                      >
                        Apply Manga Ink B&W
                      </button>
                    </div>
                  )}
                </div>
              )
            ) : (
              <div className="space-y-1.5">
                {[...project.layers].reverse().map((layer) => {
                  const active = layer.id === selectedId;
                  return (
                    <div
                      key={layer.id}
                      onClick={() => setSelectedId(layer.id)}
                      className={`flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg cursor-pointer transition-colors ${
                        active ? 'bg-[#FF7A18]/15 text-ink' : 'bg-elevated/60 hover:bg-elevated text-ink'
                      }`}
                    >
                      <span className="text-xs font-medium truncate">{layer.name}</span>
                      <div className="flex items-center gap-0.5 shrink-0">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            reorderLayer(layer.id, 'up');
                          }}
                          className="p-1 text-muted hover:text-ink cursor-pointer"
                          title="Bring forward"
                        >
                          <ArrowUp className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            reorderLayer(layer.id, 'down');
                          }}
                          className="p-1 text-muted hover:text-ink cursor-pointer"
                          title="Send backward"
                        >
                          <ArrowDown className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            updateLayer(layer.id, { hidden: !layer.hidden }, true);
                          }}
                          className="p-1 text-muted hover:text-ink cursor-pointer"
                          title="Toggle visibility"
                        >
                          {layer.hidden ? (
                            <EyeOff className="w-3 h-3" />
                          ) : (
                            <Eye className="w-3 h-3" />
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </aside>
      </div>

      {/* Mobile Edit Sheet */}
      {mobilePanelOpen && (
        <div
          className="md:hidden fixed inset-0 z-50 bg-black/60 flex items-end"
          onClick={() => setMobilePanelOpen(false)}
        >
          <div
            className="w-full max-h-[65vh] bg-surface rounded-t-2xl border-t border-line flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-3 border-b border-line flex items-center justify-between">
              <span className="text-sm font-semibold text-ink">Quick Add & Style</span>
              <button
                type="button"
                onClick={() => setMobilePanelOpen(false)}
                className="p-1.5 text-muted cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 overflow-y-auto space-y-4">
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    addLayer({
                      name: 'Headline',
                      type: 'text',
                      text: 'SHINOBI',
                      x: 60,
                      y: Math.round(project.height * 0.4),
                      width: project.width - 120,
                      height: 120,
                      rotation: 0,
                      opacity: 1,
                      fontFamily: '"Archivo", sans-serif',
                      fontSize: 72,
                      fontWeight: 800,
                      color: '#F8FAFC',
                      textAlign: 'center',
                      textEffect: 'fire',
                    });
                    setMobilePanelOpen(false);
                  }}
                  className="py-2.5 rounded-xl bg-elevated text-xs font-medium text-ink"
                >
                  + Add Title
                </button>
                <button
                  type="button"
                  onClick={() => {
                    addLayer({
                      name: 'Chakra Seal',
                      type: 'shape',
                      shape: 'chakra-seal',
                      x: project.width / 2 - 90,
                      y: project.height / 2 - 90,
                      width: 180,
                      height: 180,
                      rotation: 0,
                      opacity: 0.9,
                      fill: 'none',
                      stroke: '#FF7A18',
                      strokeWidth: 3,
                    });
                    setMobilePanelOpen(false);
                  }}
                  className="py-2.5 rounded-xl bg-elevated text-xs font-medium text-ink"
                >
                  + Add Emblem
                </button>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {BACKGROUND_PRESETS.slice(0, 6).map((bg) => (
                  <button
                    key={bg.id}
                    type="button"
                    onClick={() => {
                      commitChange((prev) => ({ ...prev, background: { ...bg } }), true);
                      setMobilePanelOpen(false);
                    }}
                    className="h-14 rounded-lg overflow-hidden border border-line"
                  >
                    <img
                      src={bg.imageSrc}
                      alt={bg.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Export Modal */}
      {exportOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#08090F]/80 backdrop-blur-sm"
          onClick={() => setExportOpen(false)}
        >
          <div
            className="w-full max-w-md bg-surface border border-line rounded-2xl p-6 space-y-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-display text-lg font-bold text-ink">Export Design</h3>
                <p className="text-xs text-muted mt-0.5 font-mono-num">
                  {Math.round(project.width * exportScale)} × {Math.round(project.height * exportScale)} px
                </p>
              </div>
              <button
                type="button"
                onClick={() => setExportOpen(false)}
                className="p-1.5 rounded-lg text-muted hover:text-ink hover:bg-elevated cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <p className="text-xs font-medium text-muted mb-2">File Format</p>
              <div className="grid grid-cols-3 gap-2">
                {(['PNG', 'JPG', 'PDF'] as const).map((fmt) => (
                  <button
                    key={fmt}
                    type="button"
                    onClick={() => setExportFormat(fmt)}
                    className={`py-2.5 rounded-xl text-xs font-semibold cursor-pointer transition-colors ${
                      exportFormat === fmt
                        ? 'bg-[#FF7A18] text-[#08090F]'
                        : 'bg-elevated text-ink hover:bg-line'
                    }`}
                  >
                    {fmt}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs font-medium text-muted mb-2">Resolution Scale</p>
              <div className="grid grid-cols-3 gap-2">
                {[1, 1.5, 2].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setExportScale(s)}
                    className={`py-2 rounded-xl text-xs font-mono-num cursor-pointer transition-colors ${
                      exportScale === s
                        ? 'bg-ink text-canvas font-semibold'
                        : 'bg-elevated text-muted hover:text-ink'
                    }`}
                  >
                    {s}×
                  </button>
                ))}
              </div>
            </div>

            {exportFormat !== 'PNG' && (
              <label className="block">
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-muted">Compression Quality</span>
                  <span className="font-mono-num text-ink">{Math.round(exportQuality * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={0.5}
                  max={1}
                  step={0.05}
                  value={exportQuality}
                  onChange={(e) => setExportQuality(Number(e.target.value))}
                  className="w-full accent-[#FF7A18]"
                />
              </label>
            )}

            <button
              type="button"
              disabled={exporting}
              onClick={handleExport}
              className="w-full py-3 rounded-xl bg-[#FF7A18] hover:bg-[#ff8c38] text-[#08090F] text-sm font-semibold cursor-pointer disabled:opacity-60 transition-colors"
            >
              {exporting ? 'Rendering Canvas...' : `Download ${exportFormat}`}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
