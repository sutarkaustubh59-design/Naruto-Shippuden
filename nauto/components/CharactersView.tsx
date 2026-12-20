import React, { useMemo, useState } from 'react';
import { Check, Heart, Palette, Search, Wand2, X } from 'lucide-react';
import { CHARACTERS } from '../data/characters';
import { TEMPLATES } from '../data/templates';
import type { CharacterGroup, CharacterProfile } from '../types/studio';
import { ShapeMotif } from './ShapeMotif';

interface CharactersViewProps {
  selectedCharacterId: string | null;
  onSelectCharacter: (id: string | null) => void;
  favCharacterIds: string[];
  onToggleFavCharacter: (id: string) => void;
  onOpenTemplate: (templateId: string) => void;
  onCreateWithCharacter: (char: CharacterProfile) => void;
  onNotify: (msg: string) => void;
}

const GROUPS: Array<'All' | CharacterGroup> = [
  'All',
  'Team 7',
  'Legendary Shinobi',
  'Konoha Shinobi',
  'Other Legends',
  'Boruto Generation',
];

export const CharactersView: React.FC<CharactersViewProps> = ({
  selectedCharacterId,
  onSelectCharacter,
  favCharacterIds,
  onToggleFavCharacter,
  onOpenTemplate,
  onCreateWithCharacter,
  onNotify,
}) => {
  const [group, setGroup] = useState<'All' | CharacterGroup>('All');
  const [query, setQuery] = useState('');
  const [copiedHex, setCopiedHex] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CHARACTERS.filter((c) => {
      const matchG = group === 'All' || c.group === group;
      const matchQ =
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.village.toLowerCase().includes(q) ||
        c.theme.toLowerCase().includes(q);
      return matchG && matchQ;
    });
  }, [group, query]);

  const activeChar = selectedCharacterId
    ? CHARACTERS.find((c) => c.id === selectedCharacterId) || null
    : null;

  const copyHex = (hex: string) => {
    navigator.clipboard?.writeText(hex).catch(() => {});
    setCopiedHex(hex);
    onNotify(`Copied ${hex}`);
    setTimeout(() => setCopiedHex(null), 1500);
  };

  return (
    <div className="pt-24 pb-24 lg:pb-16 px-5 lg:px-8 max-w-[1380px] mx-auto">
      <div className="pb-8 border-b border-line flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div>
          <p className="text-xs font-medium text-[#FF7A18] mb-2">Character Universe</p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-ink">
            Design palettes & motifs by legend
          </h1>
          <p className="text-muted text-sm sm:text-[15px] mt-2 max-w-2xl">
            Explore {CHARACTERS.length} original fan-inspired visual profiles with ready-to-copy hex palettes, signature geometric emblems, and matching editor templates.
          </p>
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search character or village..."
            className="w-full pl-9 pr-3 py-2 rounded-lg bg-surface border border-line text-sm text-ink placeholder:text-muted focus:outline-none focus:border-[#FF7A18]"
          />
        </div>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-5">
        {GROUPS.map((g) => (
          <button
            key={g}
            type="button"
            onClick={() => setGroup(g)}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              group === g
                ? 'bg-[#FF7A18] text-[#08090F]'
                : 'bg-surface border border-line text-muted hover:text-ink'
            }`}
          >
            {g}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filtered.map((char) => {
          const isFav = favCharacterIds.includes(char.id);
          return (
            <div
              key={char.id}
              onClick={() => onSelectCharacter(char.id)}
              className="group bg-surface border border-line hover:border-[#FF7A18]/45 rounded-2xl p-5 cursor-pointer transition-all flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div className="w-12 h-12 rounded-xl bg-elevated p-2 shrink-0">
                    <ShapeMotif
                      variant={char.motif}
                      fill={char.motif === 'crimson-cloud' ? char.palette[0] : 'none'}
                      stroke={char.palette[0]}
                      strokeWidth={3}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleFavCharacter(char.id);
                    }}
                    className="p-1.5 rounded-lg hover:bg-elevated text-muted cursor-pointer"
                    aria-label={isFav ? 'Remove favorite character' : 'Favorite character'}
                  >
                    <Heart className={`w-4 h-4 ${isFav ? 'fill-[#D72638] text-[#D72638]' : ''}`} />
                  </button>
                </div>

                <h3 className="font-display text-base font-bold text-ink group-hover:text-[#FF7A18] transition-colors">
                  {char.name}
                </h3>
                <p className="text-xs text-muted mt-0.5">
                  {char.group} · {char.village}
                </p>
                <p className="text-xs text-ink/80 mt-3 leading-relaxed line-clamp-2">
                  {char.summary}
                </p>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-line">
                <div className="flex gap-1.5">
                  {char.palette.map((hex) => (
                    <span
                      key={hex}
                      className="w-4 h-4 rounded-full border border-white/10"
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </div>
                <span className="text-xs font-medium text-[#FF7A18]">Inspect</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Character Showcase Modal */}
      {activeChar && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#08090F]/80 backdrop-blur-sm"
          onClick={() => onSelectCharacter(null)}
        >
          <div
            className="w-full max-w-2xl bg-surface border border-line rounded-3xl overflow-hidden shadow-2xl max-h-[90vh] flex flex-col animate-fade-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className="relative h-48 sm:h-56 p-6 flex items-end justify-between overflow-hidden"
              style={{
                backgroundImage: `linear-gradient(135deg, ${activeChar.palette[2]}, ${activeChar.palette[0]}88)`,
              }}
            >
              {activeChar.artwork && (
                <img
                  src={activeChar.artwork}
                  alt={activeChar.name}
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 w-full h-full object-cover opacity-55"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-[#08090F]/95 via-[#08090F]/45 to-transparent" />
              <div className="relative z-10">
                <p className="text-xs font-medium text-white/80">
                  {activeChar.group} · {activeChar.village}
                </p>
                <h2 className="font-display text-3xl font-bold text-white mt-1">
                  {activeChar.name}
                </h2>
                <p className="text-xs text-white/75 mt-0.5">{activeChar.epithet}</p>
              </div>
              <button
                type="button"
                onClick={() => onSelectCharacter(null)}
                className="relative z-10 p-2 rounded-full bg-black/40 text-white hover:bg-black/60 cursor-pointer self-start"
                aria-label="Close character modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto studio-scroll space-y-6">
              <div>
                <p className="text-sm text-ink leading-relaxed">{activeChar.summary}</p>
                <p className="text-xs text-muted mt-2">
                  Signature theme: {activeChar.theme} · Fan-inspired creative palette
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold text-ink mb-2.5 flex items-center gap-1.5">
                  <Palette className="w-3.5 h-3.5 text-[#FF7A18]" />
                  Color Palette (click to copy)
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {activeChar.palette.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => copyHex(hex)}
                      className="p-2.5 rounded-xl bg-elevated hover:ring-1 hover:ring-[#FF7A18] text-left cursor-pointer"
                    >
                      <div
                        className="h-10 rounded-lg border border-white/10 mb-2"
                        style={{ backgroundColor: hex }}
                      />
                      <span className="font-mono-num text-xs font-medium text-ink flex items-center justify-between">
                        {hex}
                        {copiedHex === hex && <Check className="w-3 h-3 text-[#10B981]" />}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {activeChar.relatedTemplateIds.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-ink mb-2.5">Related Templates</p>
                  <div className="space-y-2">
                    {activeChar.relatedTemplateIds.map((tid) => {
                      const tpl = TEMPLATES.find((t) => t.id === tid);
                      if (!tpl) return null;
                      return (
                        <button
                          key={tpl.id}
                          type="button"
                          onClick={() => {
                            onSelectCharacter(null);
                            onOpenTemplate(tpl.id);
                          }}
                          className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-elevated hover:bg-line text-left cursor-pointer"
                        >
                          <div>
                            <p className="text-xs font-semibold text-ink">{tpl.title}</p>
                            <p className="text-[11px] text-muted">{tpl.formatLabel}</p>
                          </div>
                          <span className="text-xs font-medium text-[#FF7A18]">Edit</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    onCreateWithCharacter(activeChar);
                    onSelectCharacter(null);
                  }}
                  className="flex-1 py-3 rounded-xl bg-[#FF7A18] hover:bg-[#ff8d3b] text-[#08090F] text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Wand2 className="w-4 h-4" />
                  Create Design with Palette
                </button>
                <button
                  type="button"
                  onClick={() => onToggleFavCharacter(activeChar.id)}
                  className="px-4 py-3 rounded-xl bg-elevated hover:bg-line text-sm font-medium text-ink inline-flex items-center gap-2 cursor-pointer"
                >
                  <Heart
                    className={`w-4 h-4 ${
                      favCharacterIds.includes(activeChar.id)
                        ? 'fill-[#D72638] text-[#D72638]'
                        : ''
                    }`}
                  />
                  {favCharacterIds.includes(activeChar.id) ? 'Saved' : 'Save'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
