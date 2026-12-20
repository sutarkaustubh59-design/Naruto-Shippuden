import React, { useEffect, useState } from 'react';
import { AlertCircle, Bookmark, Download, Loader2, Sparkles, Wand2 } from 'lucide-react';
import type { GeneratedArtItem } from '../types/studio';

interface AILabViewProps {
  history: GeneratedArtItem[];
  onAddGeneration: (item: GeneratedArtItem) => void;
  onToggleSave: (id: string) => void;
  onOpenInEditor: (imageUrl: string, title: string, aspectRatio: string) => void;
  onNotify: (msg: string) => void;
}

const STYLES = [
  'Cinematic Anime',
  'Dark Manga Ink',
  'Neo-Tokyo Cyberpunk',
  'Painted Key Visual',
  'Minimalist Poster',
  'Ukiyo-e Fusion',
];

const MOODS = [
  'Chakra Orange',
  'Uchiha Crimson',
  'Lightning Cyan',
  'Void Purple',
  'Jade Emerald',
  'Monochrome Gold',
];

const RATIOS = ['16:9', '9:16', '1:1', '3:4', '4:3'];

const EXAMPLE_PROMPTS = [
  'A mysterious ninja overlooking a futuristic village at sunset',
  'A cinematic warrior surrounded by crackling blue lightning in heavy rain',
  'A legendary shinobi framed by swirling purple atmospheric rings',
  'A crimson moon rising over an ancient mountain shrine with flying crows',
  'A glowing lantern torii gate path disappearing into twilight bamboo mist',
];

export const AILabView: React.FC<AILabViewProps> = ({
  history,
  onAddGeneration,
  onToggleSave,
  onOpenInEditor,
  onNotify,
}) => {
  const [prompt, setPrompt] = useState(EXAMPLE_PROMPTS[0]);
  const [style, setStyle] = useState(STYLES[0]);
  const [mood, setMood] = useState(MOODS[0]);
  const [aspectRatio, setAspectRatio] = useState('16:9');
  const [loading, setLoading] = useState(false);
  const [enhancing, setEnhancing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [latestImage, setLatestImage] = useState<GeneratedArtItem | null>(history[0] ?? null);
  const [serverReady, setServerReady] = useState<boolean | null>(null);

  useEffect(() => {
    fetch('/api/health')
      .then((r) => r.json())
      .then((d: { geminiConfigured?: boolean }) => setServerReady(Boolean(d.geminiConfigured)))
      .catch(() => setServerReady(false));
  }, []);

  const handleEnhance = async () => {
    if (!prompt.trim()) return;
    setEnhancing(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/enhance-prompt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, style, mood }),
      });
      const data = (await res.json()) as { enhancedPrompt?: string; error?: string };
      if (!res.ok || !data.enhancedPrompt) {
        setErrorMsg(data.error || 'Could not enhance prompt.');
        return;
      }
      setPrompt(data.enhancedPrompt);
      onNotify('Prompt enhanced with Gemini art direction.');
    } catch {
      setErrorMsg('Network error reaching the studio server.');
    } finally {
      setEnhancing(false);
    }
  };

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      setErrorMsg('Enter a scene description before generating.');
      return;
    }
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/generate-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, style, aspectRatio, mood }),
      });
      const data = (await res.json()) as { imageUrl?: string; error?: string };
      if (!res.ok || !data.imageUrl) {
        setErrorMsg(
          data.error ||
            'Live image generation failed. Check that a billing-enabled Gemini API key is configured in Settings > Secrets.'
        );
        return;
      }
      const item: GeneratedArtItem = {
        id: `ai-${Date.now()}`,
        prompt: prompt.trim(),
        style,
        mood,
        aspectRatio,
        imageUrl: data.imageUrl,
        createdAt: new Date().toISOString(),
        saved: false,
      };
      onAddGeneration(item);
      setLatestImage(item);
      onNotify('Generated new artwork.');
    } catch {
      setErrorMsg('Unable to connect to the server image generation route.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="pt-24 pb-24 lg:pb-16 px-5 lg:px-8 max-w-[1380px] mx-auto">
      <div className="pb-8 border-b border-line flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#8B5CF6] mb-2">AI Creative Lab</p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-ink">
            Imagination has no limits.
          </h1>
          <p className="text-muted text-sm sm:text-[15px] mt-2 max-w-2xl">
            Powered by server-side Gemini image generation. Live image output requires a connected, billing-enabled Gemini API key; no outputs are simulated.
          </p>
        </div>
        {serverReady === false && (
          <p className="text-xs text-[#FFB347] max-w-xs">
            Server API key not detected. Configure Secrets to activate live generation.
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-8 items-start">
        {/* Prompt Studio Form */}
        <div className="lg:col-span-5 bg-surface border border-line rounded-2xl p-6 space-y-5">
          <div>
            <div className="flex items-center justify-between mb-2">
              <label htmlFor="ai-prompt" className="text-xs font-semibold text-ink">
                Prompt Description
              </label>
              <button
                type="button"
                disabled={enhancing || !prompt.trim()}
                onClick={handleEnhance}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#8B5CF6] hover:text-[#C4B5FD] cursor-pointer disabled:opacity-50"
              >
                {enhancing ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Sparkles className="w-3.5 h-3.5" />
                )}
                Enhance Prompt
              </button>
            </div>
            <textarea
              id="ai-prompt"
              rows={4}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Describe the anime scene, lighting, atmosphere, and composition..."
              className="w-full px-3.5 py-3 rounded-xl bg-elevated border border-line text-sm text-ink placeholder:text-muted focus:outline-none focus:border-[#8B5CF6] resize-none"
            />
          </div>

          <div>
            <p className="text-[11px] font-medium text-muted mb-2">Example prompts</p>
            <div className="flex flex-wrap gap-1.5">
              {EXAMPLE_PROMPTS.map((ex, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setPrompt(ex)}
                  className="text-left px-2.5 py-1.5 rounded-lg bg-elevated hover:bg-line text-[11px] text-muted hover:text-ink cursor-pointer transition-colors line-clamp-1"
                >
                  {ex.slice(0, 38)}…
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold text-ink mb-2">Art Style</p>
            <div className="grid grid-cols-2 gap-2">
              {STYLES.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setStyle(s)}
                  className={`py-2 px-2.5 rounded-lg text-xs font-medium cursor-pointer transition-colors text-left truncate ${
                    style === s ? 'bg-[#8B5CF6] text-white' : 'bg-elevated text-muted hover:text-ink'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold text-ink mb-2">Aspect Ratio</p>
            <div className="grid grid-cols-5 gap-1.5">
              {RATIOS.map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setAspectRatio(r)}
                  className={`py-2 rounded-lg text-xs font-mono-num cursor-pointer transition-colors ${
                    aspectRatio === r
                      ? 'bg-ink text-canvas font-semibold'
                      : 'bg-elevated text-muted hover:text-ink'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold text-ink mb-2">Color Mood</p>
            <div className="grid grid-cols-2 gap-2">
              {MOODS.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMood(m)}
                  className={`py-1.5 px-2.5 rounded-lg text-xs font-medium cursor-pointer transition-colors text-left ${
                    mood === m
                      ? 'bg-[#FF7A18]/20 text-[#FF7A18] ring-1 ring-[#FF7A18]/50'
                      : 'bg-elevated text-muted hover:text-ink'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          {errorMsg && (
            <div className="p-3.5 rounded-xl bg-[#D72638]/12 border border-[#D72638]/30 flex items-start gap-2.5 text-xs text-ink">
              <AlertCircle className="w-4 h-4 text-[#D72638] shrink-0 mt-0.5" />
              <p className="leading-relaxed">{errorMsg}</p>
            </div>
          )}

          <button
            type="button"
            disabled={loading}
            onClick={handleGenerate}
            className="w-full py-3 rounded-xl bg-[#8B5CF6] hover:bg-[#9c73ff] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 transition-colors"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Generating Artwork...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                Generate Artwork
              </>
            )}
          </button>
        </div>

        {/* Result Canvas & History */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-surface border border-line rounded-2xl p-6 min-h-[380px] flex flex-col items-center justify-center">
            {latestImage ? (
              <div className="w-full space-y-4">
                <img
                  src={latestImage.imageUrl}
                  alt={latestImage.prompt}
                  className="w-full max-h-[480px] object-contain rounded-xl bg-[#08090F]"
                />
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-xs text-muted line-clamp-2 max-w-md">{latestImage.prompt}</p>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onToggleSave(latestImage.id)}
                      className="px-3 py-2 rounded-lg bg-elevated hover:bg-line text-xs font-medium text-ink inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Bookmark
                        className={`w-3.5 h-3.5 ${
                          latestImage.saved ? 'fill-[#FF7A18] text-[#FF7A18]' : ''
                        }`}
                      />
                      Save
                    </button>
                    <a
                      href={latestImage.imageUrl}
                      download={`shinobi-ai-${latestImage.id}.png`}
                      className="px-3 py-2 rounded-lg bg-elevated hover:bg-line text-xs font-medium text-ink inline-flex items-center gap-1.5"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Download
                    </a>
                    <button
                      type="button"
                      onClick={() =>
                        onOpenInEditor(
                          latestImage.imageUrl,
                          latestImage.prompt.slice(0, 28),
                          latestImage.aspectRatio
                        )
                      }
                      className="px-3.5 py-2 rounded-lg bg-[#FF7A18] hover:bg-[#ff8d3b] text-[#08090F] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Wand2 className="w-3.5 h-3.5" />
                      Edit in Studio
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center max-w-sm space-y-2 py-12">
                <Sparkles className="w-8 h-8 text-[#8B5CF6] mx-auto opacity-80" />
                <p className="font-display text-lg font-semibold text-ink">
                  Ready when you are
                </p>
                <p className="text-xs text-muted leading-relaxed">
                  Write a prompt on the left and select Generate Artwork. Real generated images will appear here ready to save or open directly in the Design Editor.
                </p>
              </div>
            )}
          </div>

          {history.length > 0 && (
            <div>
              <h2 className="font-display text-sm font-semibold text-ink mb-3">
                Recent Generations ({history.length})
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {history.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setLatestImage(item)}
                    className={`rounded-xl overflow-hidden border transition-all cursor-pointer h-28 ${
                      latestImage?.id === item.id
                        ? 'border-[#8B5CF6] ring-1 ring-[#8B5CF6]'
                        : 'border-line hover:border-[#FF7A18]/50'
                    }`}
                  >
                    <img
                      src={item.imageUrl}
                      alt={item.prompt}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
