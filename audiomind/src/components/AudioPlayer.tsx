import { Download, Pause, Play } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';

interface AudioPlayerProps {
  title: string;
  wavUrl: string;
}

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const total = Math.floor(seconds);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

function slugify(text: string): string {
  return (
    text
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 60) || 'podcast'
  );
}

export function AudioPlayer({ title, wavUrl }: AudioPlayerProps) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [duration, setDuration] = useState(0);
  const [current, setCurrent] = useState(0);

  const downloadName = useMemo(() => `${slugify(title)}.wav`, [title]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const onLoaded = () => setDuration(audio.duration);
    const onTime = () => setCurrent(audio.currentTime);
    const onEnded = () => setPlaying(false);
    audio.addEventListener('loadedmetadata', onLoaded);
    audio.addEventListener('timeupdate', onTime);
    audio.addEventListener('ended', onEnded);
    return () => {
      audio.removeEventListener('loadedmetadata', onLoaded);
      audio.removeEventListener('timeupdate', onTime);
      audio.removeEventListener('ended', onEnded);
    };
  }, [wavUrl]);

  const toggle = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      void audio.play();
      setPlaying(true);
    } else {
      audio.pause();
      setPlaying(false);
    }
  };

  const seek = (value: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = value;
    setCurrent(value);
  };

  return (
    <section className="relative overflow-hidden rounded-organic bg-ink text-canvas shadow-card">
      <div
        aria-hidden
        className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-olive/40 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-32 -left-16 h-72 w-72 rounded-full bg-olive/25 blur-3xl"
      />

      <div className="relative p-8 sm:p-12">
        <p className="text-xs uppercase tracking-[0.2em] text-canvas/60">AudioMind podcast</p>
        <h2 className="mt-2 font-display text-3xl sm:text-4xl">{title}</h2>

        <div className="mt-10 flex items-center gap-5">
          <button
            type="button"
            onClick={toggle}
            className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-canvas text-ink transition hover:scale-[1.03] hover:bg-white"
            aria-label={playing ? 'Pause' : 'Afspil'}
          >
            {playing ? <Pause className="h-6 w-6" /> : <Play className="ml-1 h-6 w-6" />}
          </button>

          <div className="flex-1">
            <input
              type="range"
              min={0}
              max={duration || 0}
              step={0.1}
              value={current}
              onChange={(event) => seek(Number.parseFloat(event.target.value))}
              className="audio-progress w-full"
              aria-label="Afspilningsposition"
            />
            <div className="mt-2 flex justify-between text-xs text-canvas/60 tabular-nums">
              <span>{formatTime(current)}</span>
              <span>{formatTime(duration)}</span>
            </div>
          </div>

          <a
            href={wavUrl}
            download={downloadName}
            className="hidden items-center gap-2 rounded-full border border-canvas/20 bg-canvas/10 px-4 py-2 text-sm text-canvas transition hover:bg-canvas/20 sm:inline-flex"
          >
            <Download className="h-4 w-4" />
            .wav
          </a>
        </div>

        <a
          href={wavUrl}
          download={downloadName}
          className="mt-6 inline-flex items-center gap-2 rounded-full border border-canvas/20 bg-canvas/10 px-4 py-2 text-sm text-canvas transition hover:bg-canvas/20 sm:hidden"
        >
          <Download className="h-4 w-4" />
          Download .wav
        </a>

        <audio ref={audioRef} src={wavUrl} preload="metadata" className="hidden" />
      </div>
    </section>
  );
}
