/**
 * Wraps raw signed 16-bit little-endian PCM audio (as returned by the Gemini
 * TTS API) in a RIFF/WAVE container so browsers can play it directly.
 *
 * Gemini's TTS "flash preview" models emit PCM at 24 kHz / mono / 16-bit by
 * default. Callers may override those defaults when the upstream metadata
 * reports something different.
 */
export interface PcmToWavOptions {
  sampleRate?: number;
  numChannels?: number;
  bitsPerSample?: number;
}

const DEFAULTS: Required<PcmToWavOptions> = {
  sampleRate: 24000,
  numChannels: 1,
  bitsPerSample: 16,
};

export function base64ToUint8Array(base64: string): Uint8Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function writeAscii(view: DataView, offset: number, text: string): void {
  for (let i = 0; i < text.length; i++) {
    view.setUint8(offset + i, text.charCodeAt(i));
  }
}

export function pcmToWav(pcm: Uint8Array, options: PcmToWavOptions = {}): Blob {
  const { sampleRate, numChannels, bitsPerSample } = { ...DEFAULTS, ...options };

  const byteRate = (sampleRate * numChannels * bitsPerSample) / 8;
  const blockAlign = (numChannels * bitsPerSample) / 8;
  const dataSize = pcm.byteLength;
  const chunkSize = 36 + dataSize;

  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);

  writeAscii(view, 0, 'RIFF');
  view.setUint32(4, chunkSize, true);
  writeAscii(view, 8, 'WAVE');

  writeAscii(view, 12, 'fmt ');
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true); // PCM format
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, byteRate, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, bitsPerSample, true);

  writeAscii(view, 36, 'data');
  view.setUint32(40, dataSize, true);

  new Uint8Array(buffer, 44).set(pcm);

  return new Blob([buffer], { type: 'audio/wav' });
}

/**
 * Parse a mime-type like "audio/L16;codec=pcm;rate=24000" for its sample rate
 * so we can honour whatever the TTS model reports instead of hard-coding it.
 */
export function parseSampleRateFromMime(mime: string | undefined): number | undefined {
  if (!mime) return undefined;
  const match = /rate=(\d+)/i.exec(mime);
  return match ? Number.parseInt(match[1], 10) : undefined;
}
