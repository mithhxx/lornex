type SoundName =
  | 'tap'
  | 'tab'
  | 'category'
  | 'filter'
  | 'addToCart'
  | 'removeFromCart'
  | 'wishlist'
  | 'open'
  | 'close'
  | 'success'
  | 'error'
  | 'notification';

type Note = { frequency: number; duration: number; delay?: number; type?: OscillatorType };

const patterns: Record<SoundName, Note[]> = {
  tap: [{ frequency: 520, duration: 0.035 }],
  tab: [{ frequency: 440, duration: 0.045 }, { frequency: 590, duration: 0.055, delay: 0.035 }],
  category: [{ frequency: 392, duration: 0.045 }, { frequency: 587, duration: 0.07, delay: 0.035 }],
  filter: [{ frequency: 620, duration: 0.035 }, { frequency: 470, duration: 0.055, delay: 0.03 }],
  addToCart: [{ frequency: 440, duration: 0.055 }, { frequency: 660, duration: 0.07, delay: 0.045 }],
  removeFromCart: [{ frequency: 540, duration: 0.04 }, { frequency: 360, duration: 0.065, delay: 0.035 }],
  wishlist: [{ frequency: 523, duration: 0.05 }, { frequency: 784, duration: 0.08, delay: 0.04 }],
  open: [{ frequency: 330, duration: 0.045 }, { frequency: 494, duration: 0.065, delay: 0.035 }],
  close: [{ frequency: 494, duration: 0.04 }, { frequency: 330, duration: 0.06, delay: 0.03 }],
  success: [{ frequency: 523, duration: 0.065 }, { frequency: 659, duration: 0.065, delay: 0.05 }, { frequency: 784, duration: 0.11, delay: 0.1 }],
  error: [{ frequency: 260, duration: 0.08, type: 'triangle' }, { frequency: 220, duration: 0.1, delay: 0.05, type: 'triangle' }],
  notification: [{ frequency: 740, duration: 0.045 }, { frequency: 880, duration: 0.075, delay: 0.04 }],
};

let audioContext: AudioContext | null = null;
let userEnabled = true;
let adminEnabled = true;
let unlocked = false;

function getAudioContext() {
  if (typeof window === 'undefined') return null;
  const AudioContextConstructor = window.AudioContext ||
    (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioContextConstructor) return null;
  audioContext ??= new AudioContextConstructor();
  return audioContext;
}

export function unlockUiAudio() {
  const context = getAudioContext();
  if (!context || unlocked) return;
  unlocked = true;
  if (context.state === 'suspended') void context.resume().catch(() => {
    unlocked = false;
  });
}

export function setSoundPreferences(userPreference: boolean, adminPreference: boolean) {
  userEnabled = userPreference;
  adminEnabled = adminPreference;
}

export function playUiSound(name: SoundName) {
  if (!userEnabled || !adminEnabled) return;
  const context = getAudioContext();
  if (!context || context.state !== 'running') return;

  const now = context.currentTime;
  patterns[name].forEach(({ frequency, duration, delay = 0, type = 'sine' }) => {
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    const start = now + delay;
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.045, start + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start(start);
    oscillator.stop(start + duration + 0.01);
  });
}
