import React, { useEffect, useState } from 'react';
import {
  Compass,
  FolderKanban,
  Home,
  Image as ImageIcon,
  LayoutGrid,
  Moon,
  Plus,
  Search,
  Sparkles,
  Sun,
  Users,
  X,
} from 'lucide-react';
import type { StudioPage } from '../types/studio';
import { ShinobiLogo } from './ShinobiLogo';
import { TEMPLATES } from '../data/templates';
import { CHARACTERS } from '../data/characters';
import { COMMUNITY_CREATIONS } from '../data/community';

interface NavigationProps {
  currentPage: StudioPage;
  onNavigate: (page: StudioPage) => void;
  onOpenTemplate: (templateId: string) => void;
  onOpenCharacter: (characterId: string) => void;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  favoritesCount: number;
}

const NAV_LINKS: Array<{ page: StudioPage; label: string }> = [
  { page: 'discover', label: 'Discover' },
  { page: 'templates', label: 'Templates' },
  { page: 'characters', label: 'Characters' },
  { page: 'wallpapers', label: 'Wallpapers' },
  { page: 'community', label: 'Community' },
];

export const Navigation: React.FC<NavigationProps> = ({
  currentPage,
  onNavigate,
  onOpenTemplate,
  onOpenCharacter,
  theme,
  onToggleTheme,
  favoritesCount,
}) => {
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setSearchOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const q = query.trim().toLowerCase();
  const matchedTemplates = q
    ? TEMPLATES.filter(
        (t) =>
          t.title.toLowerCase().includes(q) ||
          t.collection.toLowerCase().includes(q) ||
          t.tags.some((tag) => tag.toLowerCase().includes(q))
      ).slice(0, 4)
    : TEMPLATES.slice(0, 3);

  const matchedCharacters = q
    ? CHARACTERS.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.group.toLowerCase().includes(q) ||
          c.village.toLowerCase().includes(q)
      ).slice(0, 4)
    : CHARACTERS.slice(0, 3);

  const matchedCommunity = q
    ? COMMUNITY_CREATIONS.filter(
        (c) =>
          c.title.toLowerCase().includes(q) ||
          c.creatorName.toLowerCase().includes(q)
      ).slice(0, 3)
    : [];

  if (currentPage === 'editor') {
    return null;
  }

  return (
    <>
      <header
        className={`fixed top-0 inset-x-0 z-40 h-16 transition-all duration-200 ${
          scrolled || currentPage !== 'home'
            ? 'glass-panel border-b border-line'
            : 'bg-gradient-to-b from-[#08090F]/85 via-[#08090F]/40 to-transparent'
        }`}
      >
        <div className="max-w-[1380px] mx-auto h-full px-5 lg:px-8 flex items-center justify-between gap-6">
          {/* Zone 1: Brand wordmark */}
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF7A18] rounded-md cursor-pointer"
            aria-label="Go to SHINOBI STUDIO home"
          >
            <ShinobiLogo
              size={28}
              className={currentPage === 'home' && !scrolled ? '[&_span]:text-[#F8FAFC]' : ''}
            />
          </button>

          {/* Zone 2: Clean single-line text nav links */}
          <nav className="hidden lg:flex items-center gap-7" aria-label="Primary navigation">
            {NAV_LINKS.map((item) => {
              const active = currentPage === item.page;
              return (
                <button
                  key={item.page}
                  type="button"
                  onClick={() => onNavigate(item.page)}
                  className={`relative text-[13.5px] font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF7A18] rounded ${
                    active
                      ? currentPage === 'home' && !scrolled
                        ? 'text-white'
                        : 'text-ink'
                      : currentPage === 'home' && !scrolled
                        ? 'text-[#CBD5E1] hover:text-white'
                        : 'text-muted hover:text-ink'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span className="absolute left-0 right-0 -bottom-0.5 h-[2px] bg-[#FF7A18] rounded-full" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Functional utilities + primary Create action */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className={`inline-flex items-center justify-center w-9 h-9 rounded-lg transition-colors cursor-pointer ${
                currentPage === 'home' && !scrolled
                  ? 'text-[#CBD5E1] hover:text-white hover:bg-white/10'
                  : 'text-muted hover:text-ink hover:bg-elevated'
              }`}
              aria-label="Search studio"
              title="Search (⌘K)"
            >
              <Search className="w-[18px] h-[18px]" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('ai-lab')}
              className={`hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                currentPage === 'ai-lab'
                  ? 'bg-[#8B5CF6]/20 text-[#C4B5FD]'
                  : currentPage === 'home' && !scrolled
                    ? 'text-[#CBD5E1] hover:text-white hover:bg-white/10'
                    : 'text-muted hover:text-ink hover:bg-elevated'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-[#8B5CF6]" />
              AI Lab
            </button>
            <button
              type="button"
              onClick={() => onNavigate('studio')}
              className={`hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                currentPage === 'studio'
                  ? 'bg-elevated text-ink'
                  : currentPage === 'home' && !scrolled
                    ? 'text-[#CBD5E1] hover:text-white hover:bg-white/10'
                    : 'text-muted hover:text-ink hover:bg-elevated'
              }`}
              title={`My Studio (${favoritesCount} saved)`}
            >
              <FolderKanban className="w-3.5 h-3.5" />
              My Studio
            </button>
            <button
              type="button"
              onClick={onToggleTheme}
              className={`inline-flex items-center justify-center w-9 h-9 rounded-lg transition-colors cursor-pointer ${
                currentPage === 'home' && !scrolled
                  ? 'text-[#CBD5E1] hover:text-white hover:bg-white/10'
                  : 'text-muted hover:text-ink hover:bg-elevated'
              }`}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
              title="Toggle theme"
            >
              {theme === 'dark' ? <Sun className="w-[17px] h-[17px]" /> : <Moon className="w-[17px] h-[17px]" />}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('editor')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#FF7A18] hover:bg-[#ff8c38] text-[#08090F] font-semibold text-[13px] whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              Create
            </button>
          </div>
        </div>
      </header>

      {/* Mobile bottom navigation bar — compact 60px height */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 h-[60px] glass-panel border-t border-line flex items-center justify-around px-1"
      >
        {[
          { page: 'home' as StudioPage, label: 'Home', Icon: Home },
          { page: 'templates' as StudioPage, label: 'Templates', Icon: LayoutGrid },
          { page: 'editor' as StudioPage, label: 'Create', Icon: Plus },
          { page: 'wallpapers' as StudioPage, label: 'Walls', Icon: ImageIcon },
          { page: 'studio' as StudioPage, label: 'Studio', Icon: FolderKanban },
        ].map(({ page, label, Icon }) => {
          const active = currentPage === page;
          return (
            <button
              key={page}
              type="button"
              onClick={() => onNavigate(page)}
              className={`flex flex-col items-center justify-center gap-0.5 min-w-[56px] h-11 rounded-lg transition-colors cursor-pointer ${
                page === 'editor'
                  ? 'text-[#FF7A18]'
                  : active
                    ? 'text-ink'
                    : 'text-muted'
              }`}
            >
              <Icon className="w-[19px] h-[19px]" />
              <span className="text-[10.5px] font-medium whitespace-nowrap">{label}</span>
            </button>
          );
        })}
      </nav>

      {/* Universal Search Modal */}
      {searchOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center pt-[10vh] px-4 bg-[#08090F]/75 backdrop-blur-sm"
          onClick={() => setSearchOpen(false)}
        >
          <div
            className="w-full max-w-2xl bg-surface border border-line rounded-2xl shadow-2xl overflow-hidden animate-fade-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 px-4 py-3.5 border-b border-line">
              <Search className="w-5 h-5 text-muted shrink-0" />
              <input
                autoFocus
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search templates, characters, wallpapers, community works..."
                className="w-full bg-transparent text-ink placeholder:text-muted text-[15px] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="p-1.5 rounded-lg text-muted hover:text-ink hover:bg-elevated cursor-pointer"
                aria-label="Close search"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="max-h-[60vh] overflow-y-auto studio-scroll p-4 space-y-5">
              {!q && (
                <div>
                  <p className="text-xs font-medium text-muted mb-2.5">Popular searches</p>
                  <div className="flex flex-wrap gap-2">
                    {['Naruto', 'Itachi', 'Akatsuki', 'Wallpaper', 'Thumbnail', 'Lightning', 'Manga'].map((term) => (
                      <button
                        key={term}
                        type="button"
                        onClick={() => setQuery(term)}
                        className="px-3 py-1.5 rounded-lg bg-elevated hover:bg-[#FF7A18]/15 hover:text-[#FF7A18] text-xs font-medium text-ink transition-colors cursor-pointer"
                      >
                        {term}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <p className="text-xs font-medium text-muted mb-2">Templates</p>
                {matchedTemplates.length === 0 ? (
                  <p className="text-sm text-muted py-2">No matching templates.</p>
                ) : (
                  <div className="space-y-1">
                    {matchedTemplates.map((tpl) => (
                      <button
                        key={tpl.id}
                        type="button"
                        onClick={() => {
                          setSearchOpen(false);
                          onOpenTemplate(tpl.id);
                        }}
                        className="w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl hover:bg-elevated text-left transition-colors cursor-pointer"
                      >
                        <div>
                          <p className="text-sm font-medium text-ink">{tpl.title}</p>
                          <p className="text-xs text-muted">
                            {tpl.collection} · {tpl.formatLabel}
                          </p>
                        </div>
                        <span className="text-xs font-medium text-[#FF7A18] shrink-0">Edit</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <p className="text-xs font-medium text-muted mb-2">Characters</p>
                {matchedCharacters.length === 0 ? (
                  <p className="text-sm text-muted py-2">No matching characters.</p>
                ) : (
                  <div className="space-y-1">
                    {matchedCharacters.map((char) => (
                      <button
                        key={char.id}
                        type="button"
                        onClick={() => {
                          setSearchOpen(false);
                          onOpenCharacter(char.id);
                        }}
                        className="w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl hover:bg-elevated text-left transition-colors cursor-pointer"
                      >
                        <div className="flex items-center gap-3">
                          <span
                            className="w-3 h-3 rounded-full shrink-0"
                            style={{ backgroundColor: char.palette[0] }}
                          />
                          <div>
                            <p className="text-sm font-medium text-ink">{char.name}</p>
                            <p className="text-xs text-muted">
                              {char.group} · {char.village}
                            </p>
                          </div>
                        </div>
                        <Users className="w-4 h-4 text-muted shrink-0" />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {matchedCommunity.length > 0 && (
                <div>
                  <p className="text-xs font-medium text-muted mb-2">Community</p>
                  <div className="space-y-1">
                    {matchedCommunity.map((post) => (
                      <button
                        key={post.id}
                        type="button"
                        onClick={() => {
                          setSearchOpen(false);
                          onNavigate('community');
                        }}
                        className="w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl hover:bg-elevated text-left transition-colors cursor-pointer"
                      >
                        <div>
                          <p className="text-sm font-medium text-ink">{post.title}</p>
                          <p className="text-xs text-muted">
                            {post.creatorName} · {post.category}
                          </p>
                        </div>
                        <Compass className="w-4 h-4 text-muted shrink-0" />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
