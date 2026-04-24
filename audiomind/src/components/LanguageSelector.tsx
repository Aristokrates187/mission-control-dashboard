import { Languages } from 'lucide-react';
import type { Language, LanguageOption } from '../types';

const LANGUAGES: LanguageOption[] = [
  { code: 'da', label: 'Dansk' },
  { code: 'en', label: 'Engelsk' },
  { code: 'de', label: 'Tysk' },
  { code: 'fr', label: 'Fransk' },
  { code: 'es', label: 'Spansk' },
];

interface LanguageSelectorProps {
  value: Language;
  onChange: (language: Language) => void;
  disabled?: boolean;
}

export function LanguageSelector({ value, onChange, disabled }: LanguageSelectorProps) {
  return (
    <div className="flex items-center gap-3">
      <span className="inline-flex items-center gap-2 text-sm text-ink/60">
        <Languages className="h-4 w-4" />
        Sprog
      </span>
      <div className="relative">
        <select
          value={value}
          onChange={(event) => onChange(event.target.value as Language)}
          disabled={disabled}
          className="appearance-none rounded-full border border-ink/10 bg-white/80 py-2 pl-4 pr-9 text-sm font-medium text-ink shadow-soft outline-none transition focus:border-olive/60 disabled:opacity-60"
        >
          {LANGUAGES.map((option) => (
            <option key={option.code} value={option.code}>
              {option.label}
            </option>
          ))}
        </select>
        <svg
          aria-hidden
          className="pointer-events-none absolute right-3 top-1/2 h-3 w-3 -translate-y-1/2 text-ink/50"
          viewBox="0 0 12 8"
          fill="none"
        >
          <path d="M1 1.5L6 6.5L11 1.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
    </div>
  );
}
