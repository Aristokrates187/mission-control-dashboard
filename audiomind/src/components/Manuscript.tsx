import { Download, FileText } from 'lucide-react';
import { useMemo } from 'react';
import ReactMarkdown from 'react-markdown';

interface ManuscriptProps {
  title: string;
  manuscript: string;
}

function slugify(text: string): string {
  return (
    text
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 60) || 'manuskript'
  );
}

export function Manuscript({ title, manuscript }: ManuscriptProps) {
  const downloadUrl = useMemo(() => {
    const blob = new Blob([`${title}\n\n${manuscript}\n`], { type: 'text/plain;charset=utf-8' });
    return URL.createObjectURL(blob);
  }, [title, manuscript]);

  return (
    <section className="card p-8 sm:p-10">
      <header className="mb-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-full bg-olive/10 text-olive">
            <FileText className="h-4 w-4" />
          </span>
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-ink/50">Manuskript</p>
            <p className="font-display text-lg">{title}</p>
          </div>
        </div>
        <a
          href={downloadUrl}
          download={`${slugify(title)}.txt`}
          className="inline-flex items-center gap-2 rounded-full border border-olive/30 bg-white px-4 py-2 text-sm font-medium text-olive transition hover:bg-olive hover:text-canvas"
        >
          <Download className="h-4 w-4" />
          .txt
        </a>
      </header>
      <article className="prose-organic">
        <ReactMarkdown>{manuscript}</ReactMarkdown>
      </article>
    </section>
  );
}
