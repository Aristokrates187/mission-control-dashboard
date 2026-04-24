import { BookOpen, Layers, MessageSquare, Zap } from 'lucide-react';
import type { Depth } from '../types';

interface DepthOption {
  id: Depth;
  label: string;
  tagline: string;
  Icon: typeof Zap;
}

const DEPTHS: DepthOption[] = [
  { id: 'short', label: 'Short', tagline: 'Max 1 min · 150 ord', Icon: Zap },
  { id: 'resume', label: 'Resume', tagline: 'Max 2 min · 300 ord', Icon: BookOpen },
  { id: 'discussion', label: 'Diskussion', tagline: 'Fordele / ulemper', Icon: MessageSquare },
  { id: 'deepdive', label: 'Deepdive', tagline: 'Grundig analyse', Icon: Layers },
];

interface DepthSelectorProps {
  value: Depth;
  onChange: (depth: Depth) => void;
  disabled?: boolean;
}

export function DepthSelector({ value, onChange, disabled }: DepthSelectorProps) {
  return (
    <div>
      <p className="mb-3 text-sm text-ink/60">Dybde</p>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {DEPTHS.map(({ id, label, tagline, Icon }) => {
          const active = id === value;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onChange(id)}
              disabled={disabled}
              className={`group flex flex-col items-start gap-2 rounded-organic border p-4 text-left transition disabled:opacity-60 ${
                active
                  ? 'border-olive bg-olive text-canvas shadow-card'
                  : 'border-ink/10 bg-white/80 hover:border-olive/40 hover:bg-white'
              }`}
            >
              <span
                className={`grid h-9 w-9 place-items-center rounded-full ${
                  active ? 'bg-canvas/15 text-canvas' : 'bg-olive/10 text-olive'
                }`}
              >
                <Icon className="h-4 w-4" strokeWidth={2.25} />
              </span>
              <span className="font-display text-base">{label}</span>
              <span className={`text-xs ${active ? 'text-canvas/70' : 'text-ink/50'}`}>{tagline}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
