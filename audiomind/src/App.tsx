import { Mic, RefreshCcw, Sparkles } from 'lucide-react';
import { useEffect, useState } from 'react';
import { AudioPlayer } from './components/AudioPlayer';
import { DepthSelector } from './components/DepthSelector';
import { Header } from './components/Header';
import { LanguageSelector } from './components/LanguageSelector';
import { LoadingScreen } from './components/LoadingScreen';
import { Manuscript } from './components/Manuscript';
import { Sources } from './components/Sources';
import { TopicInput } from './components/TopicInput';
import { generatePodcast } from './services/geminiService';
import type { Depth, Language, PodcastResult } from './types';

type Stage = 'script' | 'audio';

export default function App() {
  const [topic, setTopic] = useState('');
  const [language, setLanguage] = useState<Language>('da');
  const [depth, setDepth] = useState<Depth>('resume');

  const [loading, setLoading] = useState(false);
  const [stage, setStage] = useState<Stage>('script');
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<PodcastResult | null>(null);

  useEffect(() => {
    return () => {
      if (result?.wavUrl) URL.revokeObjectURL(result.wavUrl);
    };
  }, [result?.wavUrl]);

  const canGenerate = topic.trim().length > 4 && !loading;

  const onGenerate = async () => {
    if (!canGenerate) return;
    setError(null);
    setResult(null);
    setLoading(true);
    setStage('script');
    try {
      const podcast = await generatePodcast({
        topic: topic.trim(),
        language,
        depth,
        onProgress: (next) => setStage(next),
      });
      setResult(podcast);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Noget gik galt. Prøv igen.');
    } finally {
      setLoading(false);
    }
  };

  const onReset = () => {
    if (result?.wavUrl) URL.revokeObjectURL(result.wavUrl);
    setResult(null);
    setError(null);
  };

  return (
    <div className="min-h-screen">
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 -z-10 bg-gradient-to-b from-[#FDFCFB] via-[#F6F2EC] to-[#FDFCFB]"
      />

      <div className="mx-auto flex w-full max-w-4xl flex-col gap-12 px-6 py-10 sm:py-16">
        <Header />

        {!result && !loading && (
          <section className="flex flex-col gap-10">
            <div className="card p-8 sm:p-10">
              <TopicInput value={topic} onChange={setTopic} disabled={loading} />

              <div className="mt-8 flex flex-col gap-8">
                <LanguageSelector value={language} onChange={setLanguage} disabled={loading} />
                <DepthSelector value={depth} onChange={setDepth} disabled={loading} />
              </div>

              <div className="mt-10 flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="max-w-md text-sm text-ink/55">
                  AudioMind researcher dit emne via Google Search, skriver et manuskript og indspiller det
                  med en naturlig stemme.
                </p>
                <button
                  type="button"
                  onClick={onGenerate}
                  disabled={!canGenerate}
                  className="inline-flex items-center gap-2 rounded-full bg-olive px-6 py-3 font-medium text-canvas shadow-card transition hover:bg-[#4a4a33] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Sparkles className="h-4 w-4" />
                  Generér podcast
                </button>
              </div>
            </div>

            {error && (
              <div className="card border-red-200/60 bg-red-50/80 p-6 text-sm text-red-900">
                <p className="font-semibold">Hov, der opstod en fejl</p>
                <p className="mt-1 text-red-900/80">{error}</p>
              </div>
            )}

            <FeatureGrid />
          </section>
        )}

        {loading && <LoadingScreen stage={stage} />}

        {result && !loading && (
          <section className="flex flex-col gap-8">
            <AudioPlayer title={result.title} wavUrl={result.wavUrl} />
            <Manuscript title={result.title} manuscript={result.manuscript} />
            <Sources sources={result.sources} />

            <div className="flex justify-center">
              <button
                type="button"
                onClick={onReset}
                className="inline-flex items-center gap-2 rounded-full border border-ink/10 bg-white px-5 py-2.5 text-sm font-medium text-ink transition hover:border-olive/40 hover:text-olive"
              >
                <RefreshCcw className="h-4 w-4" />
                Lav en ny podcast
              </button>
            </div>
          </section>
        )}

        <footer className="pt-8 text-center text-xs text-ink/40">
          AudioMind · stemme: Puck · manuskript: gemini-3.1-pro-preview · lyd: gemini-2.5-flash-preview-tts
        </footer>
      </div>
    </div>
  );
}

function FeatureGrid() {
  const features: Array<{ title: string; body: string; Icon: typeof Mic }> = [
    {
      Icon: Sparkles,
      title: 'Warm & Organic',
      body: 'Rolig æstetik med bløde skygger, luft og oliven-grønne accenter — så fokus bliver på indholdet.',
    },
    {
      Icon: Mic,
      title: 'Naturlig stemme',
      body: 'Gemini TTS-stemmen “Puck” leverer manuskriptet, og vi pakker rå PCM ind i en korrekt WAV-fil.',
    },
    {
      Icon: RefreshCcw,
      title: 'Kun verificerede kilder',
      body: 'Vi viser udelukkende links der er fundet via Google Search under genereringen — ingen fabrikerede kilder.',
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-3">
      {features.map(({ title, body, Icon }) => (
        <div key={title} className="card p-6">
          <span className="mb-4 grid h-10 w-10 place-items-center rounded-full bg-olive/10 text-olive">
            <Icon className="h-4 w-4" />
          </span>
          <p className="font-display text-base">{title}</p>
          <p className="mt-2 text-sm text-ink/60">{body}</p>
        </div>
      ))}
    </div>
  );
}
