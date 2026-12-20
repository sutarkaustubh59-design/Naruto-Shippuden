import React, { useMemo, useState } from 'react';
import { Copy, Heart, Search, SlidersHorizontal } from 'lucide-react';
import { TEMPLATES, TEMPLATE_COLLECTIONS } from '../data/templates';
import type { TemplateCollection } from '../types/studio';
import { DesignPreview } from './DesignPreview';

interface TemplatesGalleryProps {
  title?: string;
  subtitle?: string;
  favTemplateIds: string[];
  onToggleFavTemplate: (id: string) => void;
  onOpenTemplate: (id: string) => void;
  onDuplicateTemplate: (id: string) => void;
}

export const TemplatesGallery: React.FC<TemplatesGalleryProps> = ({
  title = 'Anime Template Library',
  subtitle = 'Start with a crafted poster, wallpaper, thumbnail, banner, or manga layout. Every layer is editable inside the studio canvas.',
  favTemplateIds,
  onToggleFavTemplate,
  onOpenTemplate,
  onDuplicateTemplate,
}) => {
  const [collection, setCollection] = useState<TemplateCollection>('All');
  const [search, setSearch] = useState('');
  const [tierFilter, setTierFilter] = useState<'All' | 'Free' | 'Pro'>('All');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return TEMPLATES.filter((t) => {
      const matchCol = collection === 'All' || t.collection === collection;
      const matchTier = tierFilter === 'All' || t.tier === tierFilter;
      const matchQ =
        !q ||
        t.title.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.collection.toLowerCase().includes(q) ||
        t.tags.some((tag) => tag.toLowerCase().includes(q));
      return matchCol && matchTier && matchQ;
    });
  }, [collection, search, tierFilter]);

  return (
    <div className="pt-24 pb-24 lg:pb-16 px-5 lg:px-8 max-w-[1380px] mx-auto">
      <div className="pb-8 border-b border-line flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div>
          <p className="text-xs font-medium text-[#FF7A18] mb-2">Template Gallery</p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-ink">
            {title}
          </h1>
          <p className="text-muted text-sm sm:text-[15px] mt-2 max-w-2xl">{subtitle}</p>
        </div>

        <div className="flex items-center gap-2 w-full lg:w-auto">
          <div className="relative flex-1 lg:w-72">
            <Search className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search Naruto, Uchiha, manga..."
              className="w-full pl-9 pr-3 py-2 rounded-lg bg-surface border border-line text-sm text-ink placeholder:text-muted focus:outline-none focus:border-[#FF7A18]"
            />
          </div>
          <div className="flex items-center gap-1 bg-surface border border-line p-1 rounded-lg shrink-0">
            {(['All', 'Free', 'Pro'] as const).map((tier) => (
              <button
                key={tier}
                type="button"
                onClick={() => setTierFilter(tier)}
                className={`px-2.5 py-1 rounded-md text-xs font-medium cursor-pointer transition-colors ${
                  tierFilter === tier ? 'bg-ink text-canvas' : 'text-muted hover:text-ink'
                }`}
              >
                {tier}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Collection Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-5">
        {TEMPLATE_COLLECTIONS.map((col) => {
          const active = collection === col;
          return (
            <button
              key={col}
              type="button"
              onClick={() => setCollection(col)}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                active
                  ? 'bg-[#FF7A18] text-[#08090F]'
                  : 'bg-surface border border-line text-muted hover:text-ink'
              }`}
            >
              {col}
            </button>
          );
        })}
      </div>

      <div className="flex items-center justify-between text-xs text-muted mb-5">
        <span className="font-mono-num">
          {filtered.length} template{filtered.length === 1 ? '' : 's'}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <SlidersHorizontal className="w-3.5 h-3.5" />
          Click any card to open in Editor
        </span>
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-20 bg-surface border border-line rounded-2xl">
          <p className="font-display text-lg font-semibold text-ink">No matching templates</p>
          <p className="text-sm text-muted mt-1">Try clearing your search or choosing All collections.</p>
          <button
            type="button"
            onClick={() => {
              setCollection('All');
              setSearch('');
              setTierFilter('All');
            }}
            className="mt-4 px-4 py-2 rounded-lg bg-elevated text-xs font-semibold text-ink cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filtered.map((tpl) => {
            const isFav = favTemplateIds.includes(tpl.id);
            return (
              <article
                key={tpl.id}
                className="group bg-surface border border-line rounded-2xl overflow-hidden flex flex-col hover:border-[#FF7A18]/40 transition-colors"
              >
                <button
                  type="button"
                  onClick={() => onOpenTemplate(tpl.id)}
                  className="h-[260px] p-4 bg-elevated/45 flex items-center justify-center cursor-pointer overflow-hidden"
                >
                  <DesignPreview
                    width={tpl.width}
                    height={tpl.height}
                    background={tpl.background}
                    effects={tpl.effects}
                    layers={tpl.layers}
                    className="max-h-full max-w-full rounded-lg shadow-lg transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </button>
                <div className="p-4 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-display text-[15px] font-semibold text-ink truncate">
                        {tpl.title}
                      </h3>
                      <button
                        type="button"
                        onClick={() => onToggleFavTemplate(tpl.id)}
                        className="p-1 text-muted hover:text-[#D72638] cursor-pointer shrink-0"
                        aria-label={isFav ? 'Remove favorite' : 'Favorite template'}
                      >
                        <Heart className={`w-4 h-4 ${isFav ? 'fill-[#D72638] text-[#D72638]' : ''}`} />
                      </button>
                    </div>
                    <p className="text-xs text-muted mt-1">
                      {tpl.collection} · {tpl.formatLabel}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onOpenTemplate(tpl.id)}
                      className="flex-1 py-2 rounded-lg bg-[#FF7A18] hover:bg-[#ff8d3b] text-[#08090F] text-xs font-semibold cursor-pointer transition-colors"
                    >
                      Edit Design
                    </button>
                    <button
                      type="button"
                      onClick={() => onDuplicateTemplate(tpl.id)}
                      className="p-2 rounded-lg bg-elevated hover:bg-line text-muted hover:text-ink cursor-pointer transition-colors"
                      title="Duplicate to My Studio"
                      aria-label={`Duplicate ${tpl.title}`}
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
