import type { Kana } from '../data/kana';
import type { AudioMode } from '../types';

let cachedVoices: SpeechSynthesisVoice[] = [];
const recordedUrl = new Map<string, string>();

function pullVoices(): void {
  const synth = window.speechSynthesis;
  if (!synth?.getVoices) return;
  try {
    cachedVoices = synth.getVoices() ?? [];
  } catch {
    cachedVoices = [];
  }
}

export function installVoiceListener(): void {
  const synth = window.speechSynthesis;
  if (!synth) return;
  pullVoices();
  try {
    synth.addEventListener?.('voiceschanged', pullVoices);
  } catch {
    /* older engines */
  }
  try {
    synth.onvoiceschanged = pullVoices;
  } catch {
    /* ignore */
  }
}

function japaneseVoice(): SpeechSynthesisVoice | null {
  const voices = cachedVoices;
  const langOf = (voice: SpeechSynthesisVoice) => voice.lang.toLowerCase().replaceAll('_', '-');
  const japanese = voices.filter((voice) => langOf(voice).startsWith('ja'));
  if (!japanese.length) return null;
  return japanese.find((voice) => langOf(voice) === 'ja-jp') ?? japanese[0];
}

/** Speak inside the tap handler. Do not defer this with a timeout. */
export function speakJapanese(text: string): void {
  const synth = window.speechSynthesis;
  if (!synth?.speak) return;
  pullVoices();
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = 'ja-JP';
  utter.rate = 0.9;
  const voice = japaneseVoice();
  if (voice) {
    try {
      utter.voice = voice;
    } catch {
      /* a stub voice should not block speech */
    }
  }
  try {
    if (synth.speaking || synth.pending) synth.cancel();
    synth.speak(utter);
    if (synth.paused) synth.resume();
  } catch {
    /* no engine on this device */
  }
}

export async function preloadRecordings(): Promise<void> {
  try {
    const response = await fetch(`${import.meta.env.BASE_URL}audio/index.json`, { cache: 'no-cache' });
    if (!response.ok) return;
    const contentType = response.headers.get('content-type') ?? '';
    if (contentType.includes('text/html')) return;
    const data = (await response.json()) as { files?: unknown };
    if (!Array.isArray(data.files)) return;
    recordedUrl.clear();
    for (const entry of data.files) {
      if (typeof entry !== 'string') continue;
      const file = entry.trim().replace(/^\/+/, '').replace(/^audio\//, '');
      const match = /^([a-z]+)\.(mp3|m4a)$/i.exec(file);
      if (!match) continue;
      recordedUrl.set(match[1].toLowerCase(), `${import.meta.env.BASE_URL}audio/${match[1].toLowerCase()}.${match[2].toLowerCase()}`);
    }
  } catch {
    /* offline before the list is cached, or no recordings yet */
  }
}

export function recordedClip(id: string): string | null {
  return recordedUrl.get(id) ?? null;
}

export function playKanaFromTap(kana: Kana, audioMode: AudioMode, soundOn: boolean): void {
  if (!soundOn) return;
  if (audioMode === 'recorded') {
    const url = recordedUrl.get(kana.id);
    if (url) {
      const audio = new Audio(url);
      void audio.play().catch(() => {
        speakJapanese(kana.hira);
      });
      return;
    }
  }
  speakJapanese(kana.hira);
}
