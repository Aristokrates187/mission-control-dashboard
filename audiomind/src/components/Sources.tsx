import { ExternalLink, Link2 } from 'lucide-react';
import type { Source } from '../types';

interface SourcesProps {
  sources: Source[];
}

function prettyHost(uri: string): string {
  try {
    const { hostname } = new URL(uri);
    return hostname.replace(/^www\./, '');
  } catch {
    return uri;
  }
}

export function Sources({ sources }: SourcesProps) {
  return (
    <section className="card p-8 sm:p-10">
      <header className="mb-6 flex items-center gap-3">
        <span className="grid h-10 w-10 place-items-center rounded-full bg-olive/10 text-olive">
          <Link2 className="h-4 w-4" />
        </span>
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-ink/50">Kilder</p>
          <p className="font-display text-lg">Verificerede via Google Search</p>
        </div>
      </header>

      {sources.length === 0 ? (
        <p className="text-sm text-ink/55">
          AudioMind brugte sin eksisterende viden til dette emne — ingen eksterne kilder blev verificeret via Google Search.
        </p>
      ) : (
        <ul className="space-y-3">
          {sources.map((source, index) => (
            <li key={source.uri}>
              <a
                href={source.uri}
                target="_blank"
                rel="noreferrer noopener"
                className="group flex items-start gap-4 rounded-2xl border border-ink/5 bg-white/70 p-4 transition hover:border-olive/40 hover:bg-white"
              >
                <span className="mt-0.5 font-display text-sm text-olive">
                  {(index + 1).toString().padStart(2, '0')}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium text-ink group-hover:text-olive">
                    {source.title}
                  </span>
                  <span className="mt-1 block truncate text-xs text-ink/50">{prettyHost(source.uri)}</span>
                </span>
                <ExternalLink className="mt-1 h-4 w-4 shrink-0 text-ink/40 group-hover:text-olive" />
              </a>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
