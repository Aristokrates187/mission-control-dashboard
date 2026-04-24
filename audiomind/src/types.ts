export type Language = 'da' | 'en' | 'de' | 'fr' | 'es';

export type Depth = 'short' | 'resume' | 'discussion' | 'deepdive';

export interface Source {
  title: string;
  uri: string;
}

export interface PodcastResult {
  title: string;
  manuscript: string;
  sources: Source[];
  wavUrl: string;
}

export interface LanguageOption {
  code: Language;
  label: string;
}

export interface DepthOption {
  id: Depth;
  label: string;
  description: string;
  wordTarget: number;
}
