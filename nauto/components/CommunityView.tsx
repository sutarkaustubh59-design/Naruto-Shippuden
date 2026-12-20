import React, { useMemo, useState } from 'react';
import { Heart, Wand2, X } from 'lucide-react';
import { COMMUNITY_CREATIONS, FEATURED_CREATORS, WEEKLY_CHALLENGE } from '../data/community';
import type { CommunityCreation } from '../types/studio';

interface CommunityViewProps {
  likedIds: string[];
  onToggleLike: (id: string) => void;
  onRemixTemplate: (templateId: string) => void;
}

export const CommunityView: React.FC<CommunityViewProps> = ({
  likedIds,
  onToggleLike,
  onRemixTemplate,
}) => {
  const [sort, setSort] = useState<'popular' | 'recent'>('popular');
  const [lightbox, setLightbox] = useState<CommunityCreation | null>(null);

  const items = useMemo(() => {
    const arr = [...COMMUNITY_CREATIONS];
    if (sort === 'popular') {
      arr.sort((a, b) => b.likes - a.likes);
    }
    return arr;
  }, [sort]);

  return (
    <div className="pt-24 pb-24 lg:pb-16 px-5 lg:px-8 max-w-[1380px] mx-auto space-y-12">
      <div className="pb-8 border-b border-line flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#FF7A18] mb-2">Creative Community</p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-ink">
            Explore curated studio artwork
          </h1>
          <p className="text-muted text-sm sm:text-[15px] mt-2 max-w-2xl">
            Browse featured compositions, enter the weekly design challenge, and remix any layout directly inside the Design Editor.
          </p>
        </div>
        <div className="flex items-center gap-1 p-1 bg-surface border border-line rounded-lg shrink-0">
          {(['popular', 'recent'] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setSort(mode)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium capitalize cursor-pointer ${
                sort === mode ? 'bg-ink text-canvas' : 'text-muted hover:text-ink'
              }`}
            >
              {mode}
            </button>
          ))}
        </div>
      </div>

      {/* Weekly Challenge Banner */}
      <div className="p-7 sm:p-8 rounded-2xl bg-surface border border-[#D72638]/35 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-[#D72638]">{WEEKLY_CHALLENGE.subtitle}</p>
          <h2 className="font-display text-2xl font-bold text-ink mt-1">
            {WEEKLY_CHALLENGE.title}
          </h2>
          <p className="text-sm text-muted mt-2 leading-relaxed">{WEEKLY_CHALLENGE.prompt}</p>
          <p className="text-xs font-mono-num text-muted mt-2">{WEEKLY_CHALLENGE.deadline}</p>
        </div>
        <button
          type="button"
          onClick={() => onRemixTemplate(WEEKLY_CHALLENGE.templateId)}
          className="px-5 py-3 rounded-xl bg-[#FF7A18] hover:bg-[#ff8d3b] text-[#08090F] text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer"
        >
          Start Challenge Entry
        </button>
      </div>

      {/* Editorial Showcase Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {items.map((post) => {
          const liked = likedIds.includes(post.id);
          return (
            <article
              key={post.id}
              className="group bg-surface border border-line rounded-2xl overflow-hidden flex flex-col"
            >
              <button
                type="button"
                onClick={() => setLightbox(post)}
                className="relative h-64 overflow-hidden cursor-pointer"
              >
                <img
                  src={post.image}
                  alt={post.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                <span className="absolute bottom-3 left-4 text-xs font-medium text-white/90">
                  {post.category}
                </span>
              </button>
              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div>
                  <h3 className="font-display text-base font-bold text-ink">{post.title}</h3>
                  <p className="text-xs text-muted mt-1">
                    {post.creatorName} · {post.createdAt}
                  </p>
                </div>
                <div className="flex items-center justify-between pt-3 border-t border-line">
                  <button
                    type="button"
                    onClick={() => onToggleLike(post.id)}
                    className="inline-flex items-center gap-1.5 text-xs font-mono-num text-muted hover:text-[#D72638] cursor-pointer"
                  >
                    <Heart className={`w-4 h-4 ${liked ? 'fill-[#D72638] text-[#D72638]' : ''}`} />
                    {post.likes + (liked ? 1 : 0)}
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemixTemplate(post.templateId)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#FF7A18] hover:text-[#ff9445] cursor-pointer"
                  >
                    <Wand2 className="w-3.5 h-3.5" />
                    Remix
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Featured Creators */}
      <div className="pt-4 border-t border-line">
        <h2 className="font-display text-xl font-bold text-ink mb-5">Featured Artists</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {FEATURED_CREATORS.map((c) => (
            <div key={c.handle} className="p-5 rounded-2xl bg-surface border border-line flex items-center gap-3.5">
              <div
                className="w-11 h-11 rounded-full flex items-center justify-center text-white font-display font-bold text-sm shrink-0"
                style={{ backgroundColor: c.accent }}
              >
                {c.name
                  .split(' ')
                  .map((p) => p[0])
                  .join('')}
              </div>
              <div className="min-w-0">
                <p className="font-display text-sm font-semibold text-ink truncate">{c.name}</p>
                <p className="text-xs text-muted truncate">{c.specialty}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Lightbox Modal */}
      {lightbox && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#08090F]/88 backdrop-blur-sm"
          onClick={() => setLightbox(null)}
        >
          <div
            className="w-full max-w-4xl bg-surface border border-line rounded-2xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative bg-[#08090F]">
              <img
                src={lightbox.image}
                alt={lightbox.title}
                referrerPolicy="no-referrer"
                className="w-full max-h-[65vh] object-contain"
              />
              <button
                type="button"
                onClick={() => setLightbox(null)}
                className="absolute top-4 right-4 p-2 rounded-full bg-black/55 text-white hover:bg-black/80 cursor-pointer"
                aria-label="Close lightbox"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="font-display text-xl font-bold text-ink">{lightbox.title}</h3>
                <p className="text-xs text-muted mt-1">
                  {lightbox.creatorName} ({lightbox.creatorHandle}) · {lightbox.category}
                </p>
                <p className="text-sm text-ink/85 mt-2">{lightbox.description}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  const tid = lightbox.templateId;
                  setLightbox(null);
                  onRemixTemplate(tid);
                }}
                className="px-5 py-2.5 rounded-xl bg-[#FF7A18] hover:bg-[#ff8d3b] text-[#08090F] text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer"
              >
                Remix in Editor
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
