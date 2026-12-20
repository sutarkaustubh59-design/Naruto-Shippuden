import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import {
  DEFAULT_EFFECTS,
  type CharacterProfile,
  type DesignProject,
  type DownloadHistoryItem,
  type GeneratedArtItem,
  type StudioPage,
  type StudioProfile,
} from './types/studio';
import { TEMPLATES } from './data/templates';
import { StudioStorage, type UploadedAsset } from './utils/storage';
import { Navigation } from './components/Navigation';
import { HomeView } from './components/HomeView';
import { TemplatesGallery } from './components/TemplatesGallery';
import { CharactersView } from './components/CharactersView';
import { WallpaperStudio } from './components/WallpaperStudio';
import { DesignEditor } from './components/DesignEditor';
import { AILabView } from './components/AILabView';
import { CommunityView } from './components/CommunityView';
import { MyStudioDashboard } from './components/MyStudioDashboard';

function makeProjectFromTemplate(templateId: string): DesignProject {
  const tpl = TEMPLATES.find((t) => t.id === templateId) || TEMPLATES[0];
  return {
    id: `proj-${Date.now()}`,
    title: tpl.title,
    category: tpl.collection,
    width: tpl.width,
    height: tpl.height,
    updatedAt: new Date().toISOString(),
    accentColor: tpl.accentColor,
    background: JSON.parse(JSON.stringify(tpl.background)),
    effects: JSON.parse(JSON.stringify(tpl.effects)),
    layers: JSON.parse(JSON.stringify(tpl.layers)),
  };
}

function makeProjectFromCharacter(char: CharacterProfile): DesignProject {
  return {
    id: `proj-${char.id}-${Date.now()}`,
    title: `${char.name} Concept Poster`,
    category: char.group,
    width: 900,
    height: 1200,
    updatedAt: new Date().toISOString(),
    accentColor: char.palette[0],
    background: char.artwork
      ? {
          type: 'image',
          color: char.palette[2],
          imageSrc: char.artwork,
          overlayOpacity: 0.35,
        }
      : {
          type: 'gradient',
          color: char.palette[2],
          gradientFrom: char.palette[2],
          gradientTo: char.palette[0],
          gradientAngle: 145,
        },
    effects: {
      ...DEFAULT_EFFECTS,
      auraColor: char.palette[0],
      auraIntensity: 0.45,
      vignette: 0.45,
    },
    layers: [
      {
        id: 'ch-motif',
        name: 'Signature Motif',
        type: 'shape',
        shape: char.motif,
        x: 310,
        y: 160,
        width: 280,
        height: char.motif === 'crimson-cloud' ? 180 : 280,
        rotation: 0,
        opacity: 0.85,
        fill: char.motif === 'crimson-cloud' ? char.palette[0] : 'none',
        stroke: char.palette[0],
        strokeWidth: 4,
      },
      {
        id: 'ch-title',
        name: 'Character Name',
        type: 'text',
        text: char.name.toUpperCase(),
        x: 60,
        y: 800,
        width: 780,
        height: 160,
        rotation: 0,
        opacity: 1,
        fontFamily: '"Archivo", sans-serif',
        fontSize: 78,
        fontWeight: 800,
        color: char.palette[3],
        textAlign: 'center',
        letterSpacing: 3,
        lineHeight: 1.02,
        textEffect: 'neon',
        shadowColor: char.palette[0],
        shadowBlur: 24,
      },
      {
        id: 'ch-sub',
        name: 'Epithet',
        type: 'text',
        text: char.epithet.toUpperCase(),
        x: 90,
        y: 980,
        width: 720,
        height: 50,
        rotation: 0,
        opacity: 0.85,
        fontFamily: '"IBM Plex Mono", monospace',
        fontSize: 22,
        fontWeight: 500,
        color: char.palette[1],
        textAlign: 'center',
        letterSpacing: 5,
        lineHeight: 1.2,
        textEffect: 'none',
      },
    ],
  };
}

export default function App() {
  const [page, setPage] = useState<StudioPage>('home');
  const [previousPage, setPreviousPage] = useState<StudioPage>('home');
  const [theme, setTheme] = useState<'dark' | 'light'>(() => StudioStorage.getTheme());
  const [projects, setProjects] = useState<DesignProject[]>(() => StudioStorage.getProjects());
  const [favTemplateIds, setFavTemplateIds] = useState<string[]>(() =>
    StudioStorage.getFavTemplates()
  );
  const [favCharacterIds, setFavCharacterIds] = useState<string[]>(() =>
    StudioStorage.getFavCharacters()
  );
  const [likedPostIds, setLikedPostIds] = useState<string[]>(() => StudioStorage.getLikedPosts());
  const [uploads, setUploads] = useState<UploadedAsset[]>(() => StudioStorage.getUploads());
  const [aiHistory, setAIHistory] = useState<GeneratedArtItem[]>(() => StudioStorage.getAIHistory());
  const [downloads, setDownloads] = useState<DownloadHistoryItem[]>(() =>
    StudioStorage.getDownloads()
  );
  const [profile, setProfile] = useState<StudioProfile>(() => StudioStorage.getProfile());
  const [editorProject, setEditorProject] = useState<DesignProject>(() =>
    makeProjectFromTemplate(TEMPLATES[0].id)
  );
  const [selectedCharacterId, setSelectedCharacterId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    StudioStorage.saveTheme(theme);
  }, [theme]);

  const notify = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(t);
  }, [toast]);

  const navigate = useCallback(
    (next: StudioPage) => {
      if (next === 'editor' && page !== 'editor') {
        setPreviousPage(page);
      }
      setPage(next);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [page]
  );

  const openEditorWithProject = (proj: DesignProject) => {
    if (page !== 'editor') setPreviousPage(page);
    setEditorProject(proj);
    setPage('editor');
  };

  const openTemplateInEditor = (templateId: string) => {
    openEditorWithProject(makeProjectFromTemplate(templateId));
  };

  const handleDuplicateTemplate = (templateId: string) => {
    const copy = makeProjectFromTemplate(templateId);
    copy.title = `${copy.title} (Copy)`;
    setProjects((prev) => {
      const next = [copy, ...prev];
      StudioStorage.saveProjects(next);
      return next;
    });
    notify(`Duplicated "${copy.title}" to My Studio.`);
  };

  const handleSaveProject = (proj: DesignProject) => {
    setProjects((prev) => {
      const exists = prev.some((item) => item.id === proj.id);
      const next = exists ? prev.map((item) => (item.id === proj.id ? proj : item)) : [proj, ...prev];
      StudioStorage.saveProjects(next);
      return next;
    });
  };

  const handleDeleteProject = (id: string) => {
    setProjects((prev) => {
      const next = prev.filter((p) => p.id !== id);
      StudioStorage.saveProjects(next);
      return next;
    });
    notify('Deleted project.');
  };

  const handleToggleFavTemplate = (id: string) => {
    setFavTemplateIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      StudioStorage.saveFavTemplates(next);
      return next;
    });
  };

  const handleToggleFavCharacter = (id: string) => {
    setFavCharacterIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      StudioStorage.saveFavCharacters(next);
      return next;
    });
  };

  const handleToggleLikePost = (id: string) => {
    setLikedPostIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      StudioStorage.saveLikedPosts(next);
      return next;
    });
  };

  const handleAddUpload = (asset: UploadedAsset) => {
    setUploads((prev) => {
      const next = [asset, ...prev].slice(0, 20);
      StudioStorage.saveUploads(next);
      return next;
    });
  };

  const handleAddGeneration = (item: GeneratedArtItem) => {
    setAIHistory((prev) => {
      const next = [item, ...prev].slice(0, 20);
      StudioStorage.saveAIHistory(next);
      return next;
    });
  };

  const handleToggleSaveAI = (id: string) => {
    setAIHistory((prev) => {
      const next = prev.map((item) => (item.id === id ? { ...item, saved: !item.saved } : item));
      StudioStorage.saveAIHistory(next);
      return next;
    });
  };

  const handleOpenAIInEditor = (imageUrl: string, title: string, aspectRatio: string) => {
    const dimMap: Record<string, [number, number]> = {
      '16:9': [1280, 720],
      '9:16': [540, 960],
      '1:1': [1080, 1080],
      '3:4': [900, 1200],
      '4:3': [1200, 900],
    };
    const [w, h] = dimMap[aspectRatio] || [1280, 720];
    openEditorWithProject({
      id: `ai-proj-${Date.now()}`,
      title: title || 'AI Concept',
      category: 'AI Lab',
      width: w,
      height: h,
      updatedAt: new Date().toISOString(),
      background: {
        type: 'image',
        color: '#08090F',
        imageSrc: imageUrl,
        overlayOpacity: 0.1,
      },
      effects: { ...DEFAULT_EFFECTS, auraIntensity: 0.15, vignette: 0.3 },
      layers: [],
    });
  };

  const handleRecordDownload = (
    title: string,
    format: 'PNG' | 'JPG' | 'PDF',
    dimensions: string
  ) => {
    const entry: DownloadHistoryItem = {
      id: `dl-${Date.now()}`,
      title,
      format,
      dimensions,
      timestamp: new Date().toISOString(),
    };
    setDownloads((prev) => {
      const next = [entry, ...prev].slice(0, 30);
      StudioStorage.saveDownloads(next);
      return next;
    });
  };

  const handleUpdateProfile = (next: StudioProfile) => {
    setProfile(next);
    StudioStorage.saveProfile(next);
  };

  const handleClearAll = () => {
    StudioStorage.clearAll();
    setProjects([]);
    setFavTemplateIds([]);
    setFavCharacterIds([]);
    setLikedPostIds([]);
    setUploads([]);
    setAIHistory([]);
    setDownloads([]);
    notify('Cleared local studio storage.');
  };

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <Navigation
        currentPage={page}
        onNavigate={navigate}
        onOpenTemplate={openTemplateInEditor}
        onOpenCharacter={(cid) => {
          setSelectedCharacterId(cid);
          navigate('characters');
        }}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
        favoritesCount={favTemplateIds.length + projects.length}
      />

      {page === 'home' && (
        <HomeView
          onNavigate={navigate}
          onOpenTemplate={openTemplateInEditor}
          onOpenCharacter={(cid) => {
            setSelectedCharacterId(cid);
            navigate('characters');
          }}
          favTemplateIds={favTemplateIds}
          onToggleFavTemplate={handleToggleFavTemplate}
        />
      )}

      {(page === 'templates' || page === 'discover') && (
        <TemplatesGallery
          title={page === 'discover' ? 'Discover & Search Universe' : 'Anime Template Library'}
          subtitle={
            page === 'discover'
              ? 'Search templates, posters, wallpapers, and social layouts inspired by legendary anime worlds.'
              : undefined
          }
          favTemplateIds={favTemplateIds}
          onToggleFavTemplate={handleToggleFavTemplate}
          onOpenTemplate={openTemplateInEditor}
          onDuplicateTemplate={handleDuplicateTemplate}
        />
      )}

      {page === 'characters' && (
        <CharactersView
          selectedCharacterId={selectedCharacterId}
          onSelectCharacter={setSelectedCharacterId}
          favCharacterIds={favCharacterIds}
          onToggleFavCharacter={handleToggleFavCharacter}
          onOpenTemplate={openTemplateInEditor}
          onCreateWithCharacter={(char) => openEditorWithProject(makeProjectFromCharacter(char))}
          onNotify={notify}
        />
      )}

      {page === 'wallpapers' && (
        <WallpaperStudio
          onOpenInEditor={openEditorWithProject}
          onSaveProject={handleSaveProject}
          onRecordDownload={handleRecordDownload}
          onNotify={notify}
        />
      )}

      {page === 'ai-lab' && (
        <AILabView
          history={aiHistory}
          onAddGeneration={handleAddGeneration}
          onToggleSave={handleToggleSaveAI}
          onOpenInEditor={handleOpenAIInEditor}
          onNotify={notify}
        />
      )}

      {page === 'community' && (
        <CommunityView
          likedIds={likedPostIds}
          onToggleLike={handleToggleLikePost}
          onRemixTemplate={openTemplateInEditor}
        />
      )}

      {page === 'studio' && (
        <MyStudioDashboard
          profile={profile}
          onUpdateProfile={handleUpdateProfile}
          projects={projects}
          onOpenProject={openEditorWithProject}
          onDeleteProject={handleDeleteProject}
          onCreateNew={() => openTemplateInEditor(TEMPLATES[0].id)}
          favTemplateIds={favTemplateIds}
          onOpenTemplate={openTemplateInEditor}
          onToggleFavTemplate={handleToggleFavTemplate}
          uploads={uploads}
          aiHistory={aiHistory}
          onOpenAIInEditor={handleOpenAIInEditor}
          downloads={downloads}
          theme={theme}
          onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
          onClearAll={handleClearAll}
        />
      )}

      {page === 'editor' && (
        <DesignEditor
          initialProject={editorProject}
          uploads={uploads}
          onAddUpload={handleAddUpload}
          onSaveProject={handleSaveProject}
          onRecordDownload={handleRecordDownload}
          onExit={() => setPage(previousPage === 'editor' ? 'home' : previousPage)}
          onNotify={notify}
        />
      )}

      {toast && (
        <div
          role="status"
          className="fixed bottom-20 lg:bottom-6 left-1/2 -translate-x-1/2 z-[60] px-4 py-2.5 rounded-xl bg-surface border border-line shadow-2xl flex items-center gap-2 text-xs font-medium text-ink animate-fade-up"
        >
          <CheckCircle2 className="w-4 h-4 text-[#10B981] shrink-0" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
