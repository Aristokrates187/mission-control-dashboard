interface LoadingScreenProps {
  stage: 'script' | 'audio';
}

const STAGE_COPY: Record<LoadingScreenProps['stage'], { title: string; hint: string }> = {
  script: {
    title: 'Skriver manuskriptet…',
    hint: 'AudioMind researcher emnet via Google Search og former podcasten.',
  },
  audio: {
    title: 'Indspiller stemmen…',
    hint: 'Gemini TTS læser manuskriptet op. Vi samler lyden til en WAV-fil.',
  },
};

export function LoadingScreen({ stage }: LoadingScreenProps) {
  const copy = STAGE_COPY[stage];
  return (
    <div className="card flex flex-col items-center gap-4 px-8 py-16 text-center">
      <div className="spinner" aria-hidden />
      <p className="font-display text-xl">{copy.title}</p>
      <p className="max-w-sm text-sm text-ink/60">{copy.hint}</p>
    </div>
  );
}
