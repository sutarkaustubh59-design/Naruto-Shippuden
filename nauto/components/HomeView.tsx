import React from 'react';
import {
  ArrowRight,
  ChevronDown,
  Heart,
  Image as ImageIcon,
  Layers,
  Palette,
  Sparkles,
  Type,
} from 'lucide-react';
import type { StudioPage } from '../types/studio';
import { STUDIO_ARTWORK } from '../data/assets';
import { TEMPLATES } from '../data/templates';
import { CHARACTERS } from '../data/characters';
import { COMMUNITY_CREATIONS, FEATURED_CREATORS } from '../data/community';
import { DesignPreview } from './DesignPreview';
import { ShinobiLogo } from './ShinobiLogo';
import { ShapeMotif } from './ShapeMotif';

interface HomeViewProps {
  onNavigate: (page: StudioPage) => void;
  onOpenTemplate: (templateId: string) => void;
  onOpenCharacter: (characterId: string) => void;
  favTemplateIds: string[];
  onToggleFavTemplate: (id: string) => void;
}

const EMBERS = [
  { left: '12%', bottom: '8%', delay: '0s', duration: '7s', drift: '28px', size: 3 },
  { left: '26%', bottom: '12%', delay: '1.8s', duration: '8.2s', drift: '-18px', size: 2 },
  { left: '41%', bottom: '4%', delay: '0.6s', duration: '6.5s', drift: '22px', size: 3 },
  { left: '58%', bottom: '15%', delay: '2.5s', duration: '9s', drift: '36px', size: 2.5 },
  { left: '72%', bottom: '6%', delay: '1.1s', duration: '7.4s', drift: '-24px', size: 3 },
  { left: '84%', bottom: '10%', delay: '3.1s', duration: '8.6s', drift: '18px', size: 2 },
  { left: '91%', bottom: '18%', delay: '0.3s', duration: '7.8s', drift: '-14px', size: 3 },
];

const CATEGORIES = [
  { title: 'Posters & Key Visuals', count: '14 layouts', Icon: ImageIcon, target: 'templates' as StudioPage },
  { title: 'Wallpaper Studio', count: 'Mobile · Desktop · 21:9', Icon: Layers, target: 'wallpapers' as StudioPage },
  { title: 'Character Palettes', count: '30 original themes', Icon: Palette, target: 'characters' as StudioPage },
  { title: 'Typography FX', count: 'Neon · Fire · 3D · Ink', Icon: Type, target: 'editor' as StudioPage },
];

export const HomeView: React.FC<HomeViewProps> = ({
  onNavigate,
  onOpenTemplate,
  onOpenCharacter,
  favTemplateIds,
  onToggleFavTemplate,
}) => {
  const scrollToShowcase = () => {
    document.getElementById('featured-showcase')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="bg-canvas text-ink">
      {/* FULL-SCREEN CINEMATIC HERO */}
      <section className="relative min-h-[100svh] flex items-center overflow-hidden bg-[#08090F]">
        <img
          src={STUDIO_ARTWORK.heroVista}
          alt="Masked ninja silhouette overlooking a dramatic twilight mountain citadel"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center scale-[1.02]"
        />
        {/* Measured scrim for AAA text contrast */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#08090F]/92 via-[#08090F]/68 to-[#08090F]/25" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#08090F] via-transparent to-[#08090F]/45" />

        {/* Subtle drifting chakra embers */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
          {EMBERS.map((e, idx) => (
            <span
              key={idx}
              className="absolute rounded-full bg-[#FF7A18] animate-float-ember"
              style={
                {
                  left: e.left,
                  bottom: e.bottom,
                  width: e.size,
                  height: e.size,
                  boxShadow: '0 0 8px rgba(255,122,24,0.85)',
                  '--delay': e.delay,
                  '--duration': e.duration,
                  '--drift-x': e.drift,
                } as React.CSSProperties
              }
            />
          ))}
        </div>

        <div className="relative z-10 w-full max-w-[1380px] mx-auto px-5 lg:px-8 pt-24 pb-16">
          <div className="max-w-2xl animate-fade-up">
            <p className="font-mono-num text-xs tracking-[0.24em] text-[#FFB347] uppercase mb-5">
              Unleash Your Inner Shinobi
            </p>
            <h1 className="font-display text-[clamp(2.6rem,5.4vw,4.6rem)] font-extrabold leading-[0.98] tracking-[-0.03em] text-[#F8FAFC] [text-wrap:balance]">
              Your imagination.
              <br />
              Your universe.
              <br />
              <span className="text-[#FF7A18]">Your legacy.</span>
            </h1>
            <p className="mt-6 text-[15px] sm:text-[17px] leading-[1.65] text-[#CBD5E1] max-w-[540px]">
              Enter an anime-inspired creative design studio. Build posters, lockscreens, thumbnails, and expressive typography inside a live canvas editor.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onNavigate('editor')}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#FF7A18] hover:bg-[#ff8d3b] text-[#08090F] font-semibold text-sm transition-colors cursor-pointer"
              >
                Start Creating
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('templates')}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white/10 hover:bg-white/16 border border-white/15 text-[#F8FAFC] font-medium text-sm backdrop-blur-md transition-colors cursor-pointer"
              >
                Explore Universe
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={scrollToShowcase}
            aria-label="Scroll to featured creations"
            className="mt-16 inline-flex items-center gap-2 text-xs text-[#9295A5] hover:text-[#F8FAFC] transition-colors cursor-pointer"
          >
            <ChevronDown className="w-4 h-4" />
            <span>Scroll to explore</span>
          </button>
        </div>
      </section>

      {/* EDITORIAL MARQUEE STRIP */}
      <div className="border-y border-line bg-surface overflow-hidden py-3.5" aria-hidden="true">
        <div className="flex w-max animate-marquee text-xs font-medium tracking-[0.22em] text-muted uppercase">
          {[0, 1].map((loop) => (
            <div key={loop} className="flex items-center gap-8 pr-8">
              <span>Key Visual Posters</span>
              <span className="text-[#FF7A18]">·</span>
              <span>Wallpaper Studio</span>
              <span className="text-[#FF7A18]">·</span>
              <span>Character Palettes</span>
              <span className="text-[#FF7A18]">·</span>
              <span>Live Layer Editor</span>
              <span className="text-[#FF7A18]">·</span>
              <span>Manga Halftones</span>
              <span className="text-[#FF7A18]">·</span>
              <span>Typography Effects</span>
              <span className="text-[#FF7A18]">·</span>
              <span>AI Creative Lab</span>
              <span className="text-[#FF7A18]">·</span>
            </div>
          ))}
        </div>
      </div>

      {/* CREATIVE CATEGORIES ROW */}
      <section className="max-w-[1380px] mx-auto px-5 lg:px-8 pt-16 pb-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {CATEGORIES.map(({ title, count, Icon, target }) => (
            <button
              key={title}
              type="button"
              onClick={() => onNavigate(target)}
              className="group p-5 rounded-2xl bg-surface border border-line hover:border-[#FF7A18]/50 text-left transition-all cursor-pointer flex items-start justify-between gap-4"
            >
              <div>
                <h2 className="font-display text-[15px] font-semibold text-ink group-hover:text-[#FF7A18] transition-colors">
                  {title}
                </h2>
                <p className="text-xs text-muted mt-1">{count}</p>
              </div>
              <Icon className="w-5 h-5 text-muted group-hover:text-[#FF7A18] transition-colors shrink-0" />
            </button>
          ))}
        </div>
      </section>

      {/* FEATURED CREATIONS BENTO GRID */}
      <section id="featured-showcase" className="max-w-[1380px] mx-auto px-5 lg:px-8 py-14">
        <div className="flex items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-medium text-[#FF7A18] mb-2">Featured Creations</p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-ink">
              Original artwork built for remixing
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('community')}
            className="text-sm font-medium text-muted hover:text-ink inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
          >
            View gallery
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          <div
            onClick={() => onOpenTemplate('tpl-sage-youtube')}
            className="md:col-span-7 relative h-[320px] md:h-[420px] rounded-2xl overflow-hidden cursor-pointer group border border-line"
          >
            <img
              src={STUDIO_ARTWORK.sageTemple}
              alt="Vermilion torii gate and mountain pagoda at golden dusk"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#08090F]/90 via-[#08090F]/20 to-transparent" />
            <div className="absolute bottom-6 left-6 right-6">
              <p className="text-xs text-[#FFB347]">Desktop Wallpaper · Environment Study</p>
              <h3 className="font-display text-2xl font-bold text-white mt-1">
                Autumn Torii Sanctuary
              </h3>
            </div>
          </div>

          <div
            onClick={() => onOpenTemplate('tpl-uchiha-crimson')}
            className="md:col-span-5 relative h-[320px] md:h-[420px] rounded-2xl overflow-hidden cursor-pointer group border border-line"
          >
            <img
              src={STUDIO_ARTWORK.crimsonMoon}
              alt="Cloaked wanderer under a crimson full moon"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#08090F]/90 via-[#08090F]/15 to-transparent" />
            <div className="absolute bottom-6 left-6 right-6">
              <p className="text-xs text-[#FCA5A5]">Poster · Blood Moon Series</p>
              <h3 className="font-display text-2xl font-bold text-white mt-1">Crimson Eclipse</h3>
            </div>
          </div>

          <div
            onClick={() => onOpenTemplate('tpl-storm-banner')}
            className="md:col-span-4 relative h-[260px] rounded-2xl overflow-hidden cursor-pointer group border border-line"
          >
            <img
              src={STUDIO_ARTWORK.lightningStriker}
              alt="Cyber shinobi channeling neon blue lightning on rooftops"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#08090F]/90 via-[#08090F]/20 to-transparent" />
            <div className="absolute bottom-5 left-5 right-5">
              <p className="text-xs text-[#7DD3FC]">Channel Banner</p>
              <h3 className="font-display text-lg font-bold text-white mt-0.5">
                Neo-Kyoto Lightning
              </h3>
            </div>
          </div>

          <div
            onClick={() => onOpenTemplate('tpl-void-poster')}
            className="md:col-span-4 relative h-[260px] rounded-2xl overflow-hidden cursor-pointer group border border-line"
          >
            <img
              src={STUDIO_ARTWORK.voidEmperor}
              alt="Armored sage framed by electric purple geometric rings"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#08090F]/90 via-[#08090F]/20 to-transparent" />
            <div className="absolute bottom-5 left-5 right-5">
              <p className="text-xs text-[#C4B5FD]">Dark Fantasy Monograph</p>
              <h3 className="font-display text-lg font-bold text-white mt-0.5">Void Sanctum</h3>
            </div>
          </div>

          <div
            onClick={() => onOpenTemplate('tpl-akatsuki-poster')}
            className="md:col-span-4 relative h-[260px] rounded-2xl overflow-hidden cursor-pointer group border border-line"
          >
            <img
              src={STUDIO_ARTWORK.akatsukiClouds}
              alt="Minimalist crimson cloud sumi-e ink artwork"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#08090F]/90 via-[#08090F]/20 to-transparent" />
            <div className="absolute bottom-5 left-5 right-5">
              <p className="text-xs text-[#FCA5A5]">Print Graphic</p>
              <h3 className="font-display text-lg font-bold text-white mt-0.5">Red Cloud Ink</h3>
            </div>
          </div>
        </div>
      </section>

      {/* TRENDING TEMPLATES */}
      <section className="max-w-[1380px] mx-auto px-5 lg:px-8 py-14 border-t border-line">
        <div className="flex items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-medium text-[#FF7A18] mb-2">Template Library</p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-ink">
              Trending editable layouts
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('templates')}
            className="text-sm font-medium text-muted hover:text-ink inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
          >
            All templates ({TEMPLATES.length})
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {TEMPLATES.slice(0, 4).map((tpl) => {
            const isFav = favTemplateIds.includes(tpl.id);
            return (
              <div
                key={tpl.id}
                className="group bg-surface border border-line rounded-2xl overflow-hidden flex flex-col"
              >
                <button
                  type="button"
                  onClick={() => onOpenTemplate(tpl.id)}
                  className="p-4 bg-elevated/45 flex items-center justify-center cursor-pointer h-[250px]"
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
                <div className="p-4 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <button
                      type="button"
                      onClick={() => onOpenTemplate(tpl.id)}
                      className="font-display text-[15px] font-semibold text-ink hover:text-[#FF7A18] transition-colors truncate block text-left cursor-pointer"
                    >
                      {tpl.title}
                    </button>
                    <p className="text-xs text-muted mt-1 truncate">
                      {tpl.collection} · {tpl.tier}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onToggleFavTemplate(tpl.id)}
                    aria-label={isFav ? 'Remove favorite' : 'Add favorite'}
                    className="p-1.5 rounded-lg hover:bg-elevated text-muted cursor-pointer shrink-0"
                  >
                    <Heart
                      className={`w-4 h-4 ${isFav ? 'fill-[#D72638] text-[#D72638]' : ''}`}
                    />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* CHARACTER UNIVERSE STRIP */}
      <section className="max-w-[1380px] mx-auto px-5 lg:px-8 py-14 border-t border-line">
        <div className="flex items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-medium text-[#FF7A18] mb-2">Character Universe</p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-ink">
              Curated palettes & signature motifs
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('characters')}
            className="text-sm font-medium text-muted hover:text-ink inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Browse all {CHARACTERS.length}
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[CHARACTERS[0], CHARACTERS[1], CHARACTERS[5], CHARACTERS[6]].map((char) => (
            <button
              key={char.id}
              type="button"
              onClick={() => onOpenCharacter(char.id)}
              className="group p-5 rounded-2xl bg-surface border border-line hover:border-[#FF7A18]/50 text-left transition-all cursor-pointer"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="w-10 h-10 p-1.5 rounded-xl bg-elevated">
                  <ShapeMotif
                    variant={char.motif}
                    fill={char.motif === 'crimson-cloud' ? char.palette[0] : 'none'}
                    stroke={char.palette[0]}
                    strokeWidth={3}
                  />
                </div>
                <div className="flex gap-1">
                  {char.palette.map((hex) => (
                    <span
                      key={hex}
                      className="w-3.5 h-3.5 rounded-full border border-white/10"
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </div>
              </div>
              <h3 className="font-display text-base font-bold text-ink group-hover:text-[#FF7A18] transition-colors">
                {char.name}
              </h3>
              <p className="text-xs text-muted mt-1">{char.group} · {char.village}</p>
            </button>
          ))}
        </div>
      </section>

      {/* AI CREATIVE LAB CALLOUT */}
      <section className="max-w-[1380px] mx-auto px-5 lg:px-8 py-14 border-t border-line">
        <div className="relative rounded-3xl overflow-hidden border border-line bg-surface p-8 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <p className="text-xs font-medium text-[#8B5CF6] inline-flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              AI Creative Lab
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-ink">
              Imagination has no limits.
            </h2>
            <p className="text-muted text-[15px] leading-relaxed max-w-xl">
              Craft original anime scenes with AI prompt enhancement and server-side image generation. Send any generated artwork straight into the Design Editor for typography, motifs, and export.
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => onNavigate('ai-lab')}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#8B5CF6] hover:bg-[#9f75ff] text-white font-semibold text-sm transition-colors cursor-pointer"
              >
                Open AI Creative Lab
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
          <div className="lg:col-span-5 grid grid-cols-2 gap-3">
            <div className="rounded-xl overflow-hidden h-40 border border-line">
              <img
                src={STUDIO_ARTWORK.voidEmperor}
                alt="Purple aura anime artwork"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-top"
              />
            </div>
            <div className="rounded-xl overflow-hidden h-40 border border-line mt-6">
              <img
                src={STUDIO_ARTWORK.lightningStriker}
                alt="Blue lightning anime rooftop"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* FEATURED CREATORS & COMMUNITY */}
      <section className="max-w-[1380px] mx-auto px-5 lg:px-8 py-14 border-t border-line">
        <div className="flex items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-medium text-[#FF7A18] mb-2">Community Showcase</p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-ink">
              Featured creators this week
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('community')}
            className="text-sm font-medium text-muted hover:text-ink inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Explore community
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {FEATURED_CREATORS.map((creator) => (
            <div
              key={creator.handle}
              className="p-5 rounded-2xl bg-surface border border-line flex items-center gap-3.5"
            >
              <div
                className="w-11 h-11 rounded-full flex items-center justify-center font-display font-bold text-sm text-white shrink-0"
                style={{ backgroundColor: creator.accent }}
              >
                {creator.name
                  .split(' ')
                  .map((n) => n[0])
                  .join('')}
              </div>
              <div className="min-w-0">
                <p className="font-display text-sm font-semibold text-ink truncate">
                  {creator.name}
                </p>
                <p className="text-xs text-muted truncate">
                  {creator.specialty} · {creator.works} works
                </p>
              </div>
            </div>
          ))}
        </div>
        <p className="text-xs text-muted mt-5">
          Showing {COMMUNITY_CREATIONS.length} curated showcase works. All artwork in this studio uses original fan-inspired themes distinct from official franchise assets.
        </p>
      </section>

      {/* MEMBERSHIP TIERS (Honest Preview — No Fake Checkout) */}
      <section className="max-w-[1380px] mx-auto px-5 lg:px-8 py-14 border-t border-line">
        <div className="max-w-xl mb-10">
          <p className="text-xs font-medium text-[#FF7A18] mb-2">Studio Access</p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-ink">
            Everything built right here, ready to create
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-7 rounded-2xl bg-surface border border-line flex flex-col justify-between gap-6">
            <div>
              <h3 className="font-display text-xl font-bold text-ink">Shinobi Free</h3>
              <p className="text-sm text-muted mt-1">Available now · No account required</p>
              <ul className="mt-5 space-y-2.5 text-sm text-ink/90">
                <li>• Full interactive Design Editor with undo/redo & layers</li>
                <li>• All curated templates, character palettes & original motifs</li>
                <li>• Wallpaper Studio with PNG, JPG & PDF export</li>
                <li>• Local browser storage for projects & uploads</li>
              </ul>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('editor')}
              className="w-full py-3 rounded-xl bg-elevated hover:bg-line text-ink font-semibold text-sm cursor-pointer transition-colors"
            >
              Launch Editor
            </button>
          </div>

          <div className="p-7 rounded-2xl bg-surface border border-[#FF7A18]/40 flex flex-col justify-between gap-6">
            <div>
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-xl font-bold text-ink">Shinobi Pro</h3>
                <span className="text-xs font-medium text-[#FF7A18]">Planned Roadmap</span>
              </div>
              <p className="text-sm text-muted mt-1">Future cloud sync & team membership</p>
              <ul className="mt-5 space-y-2.5 text-sm text-ink/90">
                <li>• Cross-device cloud saves & version history (planned)</li>
                <li>• High-volume AI generation credits (requires connected key)</li>
                <li>• Shared team collections & public creator profiles (planned)</li>
                <li>• Extended print-ready CMYK packs (planned)</li>
              </ul>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('studio')}
              className="w-full py-3 rounded-xl border border-line text-muted hover:text-ink font-medium text-sm cursor-pointer transition-colors"
            >
              View My Studio Workspace
            </button>
          </div>
        </div>
      </section>

      {/* MULTI-COLUMN FOOTER */}
      <footer className="border-t border-line bg-surface mt-8">
        <div className="max-w-[1380px] mx-auto px-5 lg:px-8 pt-14 pb-24 lg:pb-12">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-line">
            <div className="md:col-span-4 space-y-4">
              <ShinobiLogo size={32} />
              <p className="text-sm text-muted max-w-xs leading-relaxed">
                Every legend begins with a creation. A contemporary anime-inspired design studio built for visual storytellers.
              </p>
              <p className="font-display text-xs tracking-[0.2em] text-[#FF7A18] uppercase pt-1">
                Create Your Legend.
              </p>
            </div>
            <div className="md:col-span-2 space-y-2.5 text-sm">
              <p className="font-semibold text-ink mb-3">Discover</p>
              <button type="button" onClick={() => onNavigate('templates')} className="block text-muted hover:text-ink cursor-pointer">Templates</button>
              <button type="button" onClick={() => onNavigate('characters')} className="block text-muted hover:text-ink cursor-pointer">Characters</button>
              <button type="button" onClick={() => onNavigate('community')} className="block text-muted hover:text-ink cursor-pointer">Community</button>
            </div>
            <div className="md:col-span-3 space-y-2.5 text-sm">
              <p className="font-semibold text-ink mb-3">Creative Tools</p>
              <button type="button" onClick={() => onNavigate('editor')} className="block text-muted hover:text-ink cursor-pointer">Design Editor</button>
              <button type="button" onClick={() => onNavigate('wallpapers')} className="block text-muted hover:text-ink cursor-pointer">Wallpaper Studio</button>
              <button type="button" onClick={() => onNavigate('ai-lab')} className="block text-muted hover:text-ink cursor-pointer">AI Creative Lab</button>
            </div>
            <div className="md:col-span-3 space-y-2.5 text-sm">
              <p className="font-semibold text-ink mb-3">Workspace</p>
              <button type="button" onClick={() => onNavigate('studio')} className="block text-muted hover:text-ink cursor-pointer">My Studio</button>
              <button type="button" onClick={() => onNavigate('discover')} className="block text-muted hover:text-ink cursor-pointer">Search & Explore</button>
              <p className="text-xs text-muted pt-2">
                Fan-inspired original visual platform. Independent of official franchise publishers.
              </p>
            </div>
          </div>
          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-muted">
            <span>© 2026 SHINOBI STUDIO. Original fan-creative design workspace.</span>
            <span>Your art. Your power. Your legacy.</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
