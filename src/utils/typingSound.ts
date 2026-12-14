export type TypingSoundMode = 'voice' | 'tone' | 'mute';

const CHAR_SPOKEN_MAP: Record<string, string> = {
  ' ': 'spasi',
  '.': 'titik',
  ',': 'koma',
  '-': 'strip',
  '_': 'garis bawah',
  '/': 'garis miring',
  ';': 'titik koma',
  ':': 'titik dua',
  '=': 'sama dengan',
  '+': 'tambah',
  '(': 'kurung buka',
  ')': 'kurung tutup',
  '?': 'tanda tanya',
  '!': 'tanda seru',
  "'": 'kutip',
  '"': 'kutip dua',
};

let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!Ctor) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new Ctor();
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

export function playTypingKeyTone(isCorrect: boolean): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = isCorrect ? 'triangle' : 'sine';
    if (isCorrect) {
      osc.frequency.setValueAtTime(620, now);
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.04);
      gain.gain.setValueAtTime(0.07, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
    } else {
      osc.frequency.setValueAtTime(175, now);
      osc.frequency.exponentialRampToValueAtTime(115, now + 0.06);
      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
    }

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.075);
  } catch {
    // Ignore audio context restriction errors
  }
}

export function speakCorrectLetter(ch: string): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return;
  }
  const spoken = CHAR_SPOKEN_MAP[ch] ?? ch.toLowerCase();
  if (!spoken.trim()) return;

  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(spoken);
    utter.lang = 'id-ID';
    utter.rate = 1.3;
    utter.pitch = 1.05;
    utter.volume = 0.9;
    window.speechSynthesis.speak(utter);
  } catch {
    // Ignore speech synthesis failures
  }
}

export function stopTypingSpeech(): void {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore
    }
  }
}
