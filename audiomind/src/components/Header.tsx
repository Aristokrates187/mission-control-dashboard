import { Waves } from 'lucide-react';

export function Header() {
  return (
    <header className="flex items-center justify-between">
      <div className="flex items-center gap-3">
        <span className="grid h-11 w-11 place-items-center rounded-full bg-olive text-canvas shadow-soft">
          <Waves className="h-5 w-5" strokeWidth={2.25} />
        </span>
        <div>
          <p className="font-display text-xl leading-tight">AudioMind</p>
          <p className="text-xs text-ink/50">AI Podcast Generator</p>
        </div>
      </div>
      <span className="hidden rounded-full border border-ink/10 bg-white/60 px-3 py-1 text-xs text-ink/60 sm:inline-block">
        Powered by Gemini
      </span>
    </header>
  );
}
