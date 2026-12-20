import React, { useState } from 'react';
import {
  Download,
  Heart,
  Image as ImageIcon,
  Plus,
  Settings,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import type {
  DesignProject,
  DownloadHistoryItem,
  GeneratedArtItem,
  StudioProfile,
} from '../types/studio';
import type { UploadedAsset } from '../utils/storage';
import { TEMPLATES } from '../data/templates';
import { DesignPreview } from './DesignPreview';

interface MyStudioDashboardProps {
  profile: StudioProfile;
  onUpdateProfile: (profile: StudioProfile) => void;
  projects: DesignProject[];
  onOpenProject: (project: DesignProject) => void;
  onDeleteProject: (id: string) => void;
  onCreateNew: () => void;
  favTemplateIds: string[];
  onOpenTemplate: (id: string) => void;
  onToggleFavTemplate: (id: string) => void;
  uploads: UploadedAsset[];
  aiHistory: GeneratedArtItem[];
  onOpenAIInEditor: (imageUrl: string, title: string, aspectRatio: string) => void;
  downloads: DownloadHistoryItem[];
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  onClearAll: () => void;
}

type StudioTab = 'projects' | 'favorites' | 'uploads' | 'ai' | 'downloads' | 'settings';

export const MyStudioDashboard: React.FC<MyStudioDashboardProps> = ({
  profile,
  onUpdateProfile,
  projects,
  onOpenProject,
  onDeleteProject,
  onCreateNew,
  favTemplateIds,
  onOpenTemplate,
  onToggleFavTemplate,
  uploads,
  aiHistory,
  onOpenAIInEditor,
  downloads,
  theme,
  onToggleTheme,
  onClearAll,
}) => {
  const [tab, setTab] = useState<StudioTab>('projects');
  const [confirmClear, setConfirmClear] = useState(false);

  const favTemplates = TEMPLATES.filter((t) => favTemplateIds.includes(t.id));

  return (
    <div className="pt-24 pb-24 lg:pb-16 px-5 lg:px-8 max-w-[1380px] mx-auto">
      <div className="pb-8 border-b border-line flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#FF7A18] mb-2">My Studio</p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-ink">
            Welcome back, {profile.displayName}
          </h1>
          <p className="text-muted text-sm mt-1.5">
            {projects.length} saved designs · {favTemplates.length} favorite templates ·{' '}
            {aiHistory.length} AI artworks
          </p>
        </div>
        <button
          type="button"
          onClick={onCreateNew}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#FF7A18] hover:bg-[#ff8d3b] text-[#08090F] text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          Create New Design
        </button>
      </div>

      {/* Dashboard Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-5">
        {[
          { id: 'projects' as StudioTab, label: `My Designs (${projects.length})`, Icon: ImageIcon },
          { id: 'favorites' as StudioTab, label: `Favorites (${favTemplates.length})`, Icon: Heart },
          { id: 'uploads' as StudioTab, label: `Uploads (${uploads.length})`, Icon: Upload },
          { id: 'ai' as StudioTab, label: `AI History (${aiHistory.length})`, Icon: Sparkles },
          { id: 'downloads' as StudioTab, label: `Exports (${downloads.length})`, Icon: Download },
          { id: 'settings' as StudioTab, label: 'Settings', Icon: Settings },
        ].map(({ id, label, Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              tab === id
                ? 'bg-ink text-canvas'
                : 'bg-surface border border-line text-muted hover:text-ink'
            }`}
          >
            <Icon className="w-3.5 h-3.5" />
            {label}
          </button>
        ))}
      </div>

      {tab === 'projects' &&
        (projects.length === 0 ? (
          <div className="bg-surface border border-line rounded-2xl p-14 text-center space-y-3">
            <p className="font-display text-lg font-semibold text-ink">No saved designs yet</p>
            <p className="text-sm text-muted max-w-md mx-auto">
              Start a blank canvas or customize any template and click Save to keep your work in this browser.
            </p>
            <button
              type="button"
              onClick={onCreateNew}
              className="mt-2 px-5 py-2.5 rounded-xl bg-[#FF7A18] text-[#08090F] text-sm font-semibold cursor-pointer"
            >
              Create First Design
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {projects.map((p) => (
              <div
                key={p.id}
                className="bg-surface border border-line rounded-2xl overflow-hidden flex flex-col"
              >
                <button
                  type="button"
                  onClick={() => onOpenProject(p)}
                  className="h-52 p-4 bg-elevated/45 flex items-center justify-center cursor-pointer"
                >
                  <DesignPreview
                    width={p.width}
                    height={p.height}
                    background={p.background}
                    effects={p.effects}
                    layers={p.layers}
                    className="max-h-full max-w-full rounded-lg shadow-md"
                  />
                </button>
                <div className="p-4 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <button
                      type="button"
                      onClick={() => onOpenProject(p)}
                      className="font-display text-sm font-semibold text-ink hover:text-[#FF7A18] truncate block cursor-pointer"
                    >
                      {p.title}
                    </button>
                    <p className="text-[11px] text-muted font-mono-num mt-0.5">
                      {p.width} × {p.height}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteProject(p.id)}
                    className="p-1.5 rounded-lg text-muted hover:text-[#D72638] hover:bg-[#D72638]/12 cursor-pointer"
                    title="Delete project"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ))}

      {tab === 'favorites' &&
        (favTemplates.length === 0 ? (
          <div className="bg-surface border border-line rounded-2xl p-12 text-center">
            <p className="text-sm text-muted">No favorite templates yet. Tap the heart icon on any template.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {favTemplates.map((tpl) => (
              <div key={tpl.id} className="bg-surface border border-line rounded-2xl overflow-hidden">
                <button
                  type="button"
                  onClick={() => onOpenTemplate(tpl.id)}
                  className="h-52 w-full p-4 bg-elevated/45 flex items-center justify-center cursor-pointer"
                >
                  <DesignPreview
                    width={tpl.width}
                    height={tpl.height}
                    background={tpl.background}
                    effects={tpl.effects}
                    layers={tpl.layers}
                    className="max-h-full max-w-full rounded-lg shadow-md"
                  />
                </button>
                <div className="p-4 flex items-center justify-between">
                  <span className="font-display text-sm font-semibold text-ink truncate">{tpl.title}</span>
                  <button
                    type="button"
                    onClick={() => onToggleFavTemplate(tpl.id)}
                    className="p-1 text-[#D72638] cursor-pointer"
                  >
                    <Heart className="w-4 h-4 fill-[#D72638]" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ))}

      {tab === 'uploads' &&
        (uploads.length === 0 ? (
          <div className="bg-surface border border-line rounded-2xl p-12 text-center">
            <p className="text-sm text-muted">Upload artwork inside the Design Editor to see your local assets here.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-4">
            {uploads.map((asset) => (
              <div key={asset.id} className="bg-surface border border-line rounded-xl overflow-hidden">
                <img src={asset.dataUrl} alt={asset.name} className="w-full h-32 object-cover" />
                <p className="p-2 text-[11px] text-muted truncate">{asset.name}</p>
              </div>
            ))}
          </div>
        ))}

      {tab === 'ai' &&
        (aiHistory.length === 0 ? (
          <div className="bg-surface border border-line rounded-2xl p-12 text-center">
            <p className="text-sm text-muted">No AI artworks generated yet. Visit the AI Creative Lab to create one.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {aiHistory.map((item) => (
              <div key={item.id} className="bg-surface border border-line rounded-2xl overflow-hidden">
                <img src={item.imageUrl} alt={item.prompt} className="w-full h-44 object-cover" />
                <div className="p-3.5 space-y-2">
                  <p className="text-xs text-ink line-clamp-2">{item.prompt}</p>
                  <button
                    type="button"
                    onClick={() => onOpenAIInEditor(item.imageUrl, item.prompt.slice(0, 26), item.aspectRatio)}
                    className="w-full py-1.5 rounded-lg bg-[#FF7A18] text-[#08090F] text-xs font-semibold cursor-pointer"
                  >
                    Open in Editor
                  </button>
                </div>
              </div>
            ))}
          </div>
        ))}

      {tab === 'downloads' &&
        (downloads.length === 0 ? (
          <div className="bg-surface border border-line rounded-2xl p-12 text-center">
            <p className="text-sm text-muted">Your exported PNG, JPG, and PDF downloads will appear here.</p>
          </div>
        ) : (
          <div className="bg-surface border border-line rounded-2xl overflow-hidden">
            <table className="w-full text-sm">
              <thead className="border-b border-line text-left text-xs text-muted">
                <tr>
                  <th className="py-3 px-4 font-medium">Title</th>
                  <th className="py-3 px-4 font-medium">Format</th>
                  <th className="py-3 px-4 font-medium">Dimensions</th>
                  <th className="py-3 px-4 font-medium">Exported</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {downloads.map((d) => (
                  <tr key={d.id}>
                    <td className="py-3 px-4 font-medium text-ink">{d.title}</td>
                    <td className="py-3 px-4 font-mono-num text-xs text-muted">{d.format}</td>
                    <td className="py-3 px-4 font-mono-num text-xs text-muted">{d.dimensions}</td>
                    <td className="py-3 px-4 font-mono-num text-xs text-muted">
                      {new Date(d.timestamp).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}

      {tab === 'settings' && (
        <div className="max-w-xl bg-surface border border-line rounded-2xl p-6 space-y-5">
          <label className="block">
            <span className="text-xs font-medium text-muted">Display Name</span>
            <input
              type="text"
              value={profile.displayName}
              onChange={(e) => onUpdateProfile({ ...profile, displayName: e.target.value })}
              className="w-full mt-1 px-3 py-2 rounded-lg bg-elevated border border-line text-sm text-ink focus:outline-none focus:border-[#FF7A18]"
            />
          </label>
          <label className="block">
            <span className="text-xs font-medium text-muted">Creator Handle</span>
            <input
              type="text"
              value={profile.handle}
              onChange={(e) => onUpdateProfile({ ...profile, handle: e.target.value })}
              className="w-full mt-1 px-3 py-2 rounded-lg bg-elevated border border-line text-sm text-ink focus:outline-none focus:border-[#FF7A18]"
            />
          </label>
          <div className="flex items-center justify-between pt-3 border-t border-line">
            <div>
              <p className="text-sm font-medium text-ink">Appearance Theme</p>
              <p className="text-xs text-muted">Current: {theme === 'dark' ? 'Midnight Dark' : 'Gallery Light'}</p>
            </div>
            <button
              type="button"
              onClick={onToggleTheme}
              className="px-4 py-2 rounded-lg bg-elevated hover:bg-line text-xs font-semibold text-ink cursor-pointer"
            >
              Switch to {theme === 'dark' ? 'Light' : 'Dark'}
            </button>
          </div>

          <div className="pt-4 border-t border-line flex items-center justify-between">
            <p className="text-xs text-muted">Clear all locally saved designs and favorites.</p>
            {confirmClear ? (
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="px-3 py-1.5 rounded-lg bg-elevated text-xs text-ink cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClearAll();
                    setConfirmClear(false);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-[#D72638] text-white text-xs font-semibold cursor-pointer"
                >
                  Confirm Reset
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="px-3 py-1.5 rounded-lg text-xs text-[#D72638] hover:bg-[#D72638]/12 cursor-pointer"
              >
                Reset Local Data
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
