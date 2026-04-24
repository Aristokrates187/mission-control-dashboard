import { GoogleGenAI } from '@google/genai';
import type { Depth, Language, PodcastResult, Source } from '../types';
import { base64ToUint8Array, parseSampleRateFromMime, pcmToWav } from '../utils/pcmToWav';

const SCRIPT_MODEL = 'gemini-3.1-pro-preview';
const TTS_MODEL = 'gemini-2.5-flash-preview-tts';
const TTS_VOICE = 'Puck';

const LANGUAGE_NAMES: Record<Language, string> = {
  da: 'dansk',
  en: 'engelsk',
  de: 'tysk',
  fr: 'fransk',
  es: 'spansk',
};

const DEPTH_INSTRUCTIONS: Record<Depth, string> = {
  short:
    'Ultrakort resumé på maks 1 minuts taletid (ca. 150 ord). Kom hurtigt til pointen og afslut klart.',
  resume:
    'Kort overblik på maks 2 minutters taletid (ca. 300 ord). Dæk de vigtigste fakta og kontekst.',
  discussion:
    'Belys emnet fra flere sider — nævn både fordele/ulemper, forskellige synspunkter og evt. uenigheder blandt kilderne. 500–700 ord.',
  deepdive:
    'Dybdegående analyse med detaljeret indsigt, kontekst, nuancer og implikationer. 800–1200 ord.',
};

function getClient(): GoogleGenAI {
  const apiKey =
    (typeof process !== 'undefined' && process.env && (process.env.API_KEY || process.env.GEMINI_API_KEY)) ||
    '';
  if (!apiKey) {
    throw new Error(
      'Mangler Gemini API-nøgle. Sæt API_KEY (eller GEMINI_API_KEY) i miljøet før du starter appen.',
    );
  }
  return new GoogleGenAI({ apiKey });
}

interface ScriptResult {
  title: string;
  manuscript: string;
  sources: Source[];
}

function buildScriptPrompt(topic: string, language: Language, depth: Depth): string {
  const langName = LANGUAGE_NAMES[language];
  const depthInstruction = DEPTH_INSTRUCTIONS[depth];
  return `Du er AudioMind — en enkelt, vederhæftig podcast-vært. Skriv et manuskript på ${langName}.

Emne / input:
"""
${topic}
"""

Retningslinjer:
- ${depthInstruction}
- Tal i første person, én enkelt vært (ingen dialog, ingen lydeffekter, ingen scenografi-noter).
- Ingen indledende markører som "[Intro]", "[Outro]" eller "Vært:". Bare selve det talte manuskript.
- Vær faktuelt korrekt. Brug Google Search-værktøjet til at finde dækning og fakta om emnet.
- VIGTIGT: Opfind ALDRIG kilder eller links. Du må KUN referere til sider, du faktisk har fundet via Google Search (dvs. findes i groundingMetadata.groundingChunks). Hvis du ikke fandt en kilde, så lad være med at citere en.
- Start manuskriptet med en kort, fængende titel på sin egen første linje, præfikset med "TITEL: ". Derefter en tom linje. Derefter selve det talte manuskript (uden at gentage titlen).
- Returnér kun ren tekst i markdown (ingen kodeblokke, ingen metakommentarer).`;
}

function extractTitle(raw: string): { title: string; manuscript: string } {
  const trimmed = raw.trim();
  const match = /^\s*(?:#+\s*)?TITEL\s*[:\-–]\s*(.+?)\s*\n([\s\S]*)$/i.exec(trimmed);
  if (match) {
    return { title: match[1].trim(), manuscript: match[2].trim() };
  }
  const firstLineBreak = trimmed.indexOf('\n');
  if (firstLineBreak > 0 && firstLineBreak < 120) {
    return {
      title: trimmed.slice(0, firstLineBreak).replace(/^#+\s*/, '').trim(),
      manuscript: trimmed.slice(firstLineBreak + 1).trim(),
    };
  }
  return { title: 'AudioMind podcast', manuscript: trimmed };
}

function extractSources(candidates: unknown): Source[] {
  const seen = new Map<string, Source>();
  const list = Array.isArray(candidates) ? candidates : [];
  for (const candidate of list) {
    const chunks = (candidate as any)?.groundingMetadata?.groundingChunks;
    if (!Array.isArray(chunks)) continue;
    for (const chunk of chunks) {
      const web = chunk?.web;
      if (!web?.uri) continue;
      const uri: string = String(web.uri);
      if (seen.has(uri)) continue;
      seen.set(uri, {
        uri,
        title: String(web.title || web.uri),
      });
    }
  }
  return Array.from(seen.values());
}

async function generateScript(topic: string, language: Language, depth: Depth): Promise<ScriptResult> {
  const ai = getClient();
  const response = await ai.models.generateContent({
    model: SCRIPT_MODEL,
    contents: buildScriptPrompt(topic, language, depth),
    config: {
      tools: [{ googleSearch: {} }],
      temperature: 0.7,
    },
  });

  const text = (response as any).text ?? '';
  if (!text) {
    throw new Error('AI returnerede et tomt manuskript. Prøv igen med et mere specifikt emne.');
  }
  const { title, manuscript } = extractTitle(text);
  const sources = extractSources((response as any).candidates);
  return { title, manuscript, sources };
}

async function generateAudio(manuscript: string): Promise<string> {
  const ai = getClient();
  const response = await ai.models.generateContent({
    model: TTS_MODEL,
    contents: manuscript,
    config: {
      responseModalities: ['AUDIO'],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: TTS_VOICE },
        },
      },
    },
  });

  const candidates = (response as any).candidates ?? [];
  for (const candidate of candidates) {
    const parts = candidate?.content?.parts ?? [];
    for (const part of parts) {
      const inline = part?.inlineData;
      if (inline?.data) {
        const pcm = base64ToUint8Array(inline.data);
        const sampleRate = parseSampleRateFromMime(inline.mimeType);
        const blob = pcmToWav(pcm, sampleRate ? { sampleRate } : {});
        return URL.createObjectURL(blob);
      }
    }
  }
  throw new Error('Kunne ikke generere lyd fra manuskriptet.');
}

export interface GenerateOptions {
  topic: string;
  language: Language;
  depth: Depth;
  onProgress?: (stage: 'script' | 'audio') => void;
}

export async function generatePodcast({
  topic,
  language,
  depth,
  onProgress,
}: GenerateOptions): Promise<PodcastResult> {
  onProgress?.('script');
  const script = await generateScript(topic, language, depth);
  onProgress?.('audio');
  const wavUrl = await generateAudio(script.manuscript);
  return {
    title: script.title,
    manuscript: script.manuscript,
    sources: script.sources,
    wavUrl,
  };
}
