import { MedicineEntry } from '../types/prescription';
import { toBengaliNumber, getDoseDisplayBn, getMealTimingLabel } from './bengali';

export type ClipPlaybackStatus = 'queued' | 'playing' | 'played' | 'fallback';

export interface ExpectedAudioClip {
  id: string;
  filename: string;
  labelBn: string;
  meaningEn: string;
}

export const EXPECTED_AUDIO_CLIPS: ExpectedAudioClip[] = [
  { id: 'sokal', filename: 'sokal.mp3', labelBn: 'সকালে', meaningEn: 'In the morning' },
  { id: 'dupur', filename: 'dupur.mp3', labelBn: 'দুপুরে', meaningEn: 'In the afternoon' },
  { id: 'bikel', filename: 'bikel.mp3', labelBn: 'বিকেলে', meaningEn: 'In the evening' },
  { id: 'raat', filename: 'raat.mp3', labelBn: 'রাতে', meaningEn: 'At night' },
  { id: 'ordhek', filename: 'ordhek.mp3', labelBn: 'অর্ধেক', meaningEn: 'Half' },
  { id: 'ekti', filename: 'ekti.mp3', labelBn: 'একটি', meaningEn: 'One' },
  { id: 'duti', filename: 'duti.mp3', labelBn: 'দুটি', meaningEn: 'Two' },
  { id: 'panch_ml', filename: 'panch_ml.mp3', labelBn: 'পাঁচ মিলি', meaningEn: '5 mL' },
  { id: 'dosh_ml', filename: 'dosh_ml.mp3', labelBn: 'দশ মিলি', meaningEn: '10 mL' },
  { id: 'tablet', filename: 'tablet.mp3', labelBn: 'ট্যাবলেট', meaningEn: 'Tablet' },
  { id: 'capsule', filename: 'capsule.mp3', labelBn: 'ক্যাপসুল', meaningEn: 'Capsule' },
  { id: 'syrup', filename: 'syrup.mp3', labelBn: 'সিরাপ', meaningEn: 'Syrup' },
  { id: 'khawar_age', filename: 'khawar_age.mp3', labelBn: 'খাওয়ার আগে', meaningEn: 'Before food' },
  { id: 'khawar_pore', filename: 'khawar_pore.mp3', labelBn: 'খাওয়ার পরে', meaningEn: 'After food' },
  { id: 'je_kono_somoy', filename: 'je_kono_somoy.mp3', labelBn: 'যেকোনো সময়', meaningEn: 'Any time' },
  { id: 'khaben', filename: 'khaben.mp3', labelBn: 'খাবেন', meaningEn: 'Take / consume' },
];

export const CLIP_TO_BENGALI: Record<string, string> = Object.fromEntries(
  EXPECTED_AUDIO_CLIPS.map((c) => [c.id, c.labelBn])
);

export interface AudioGuideStep {
  id: string;
  medicineIndex: number;
  phraseBn: string;
  phraseEn: string;
  tokensBn: string[];
  clipIds: string[];
  clipFiles: string[];
  durationMs: number;
}

export function resolveAudioUrl(filename: string): string {
  if (typeof window !== 'undefined' && window.location) {
    return new URL(`./audio/${filename}`, window.location.href).href;
  }
  return `./audio/${filename}`;
}

export function buildMedicineClipIds(med: MedicineEntry): string[] {
  const clips: string[] = [];

  if (med.slots.morning) clips.push('sokal');
  if (med.slots.afternoon) clips.push('dupur');
  if (med.slots.evening) clips.push('bikel');
  if (med.slots.night) clips.push('raat');

  if (med.doseAmount === '0.5') clips.push('ordhek');
  else if (med.doseAmount === '1') clips.push('ekti');
  else if (med.doseAmount === '2') clips.push('duti');
  else if (med.doseAmount === '5') clips.push('panch_ml');
  else if (med.doseAmount === '10') clips.push('dosh_ml');

  if (med.form === 'tablet') clips.push('tablet');
  else if (med.form === 'capsule') clips.push('capsule');
  else if (med.form === 'syrup') clips.push('syrup');
  else if (med.form === 'drops') clips.push('drops');

  if (med.mealTiming === 'before_meal') clips.push('khawar_age');
  else if (med.mealTiming === 'after_meal') clips.push('khawar_pore');
  else if (med.mealTiming === 'with_meal') clips.push('khawar_sathe');
  else if (med.mealTiming === 'anytime') clips.push('je_kono_somoy');

  clips.push('khaben');
  return clips;
}

export function generateStepForMedicine(med: MedicineEntry, idx: number): AudioGuideStep {
  const medLabel = med.nameBn?.trim() || med.name;
  const clipIds = buildMedicineClipIds(med);
  const meal = getMealTimingLabel(med.mealTiming);
  const doseLabel = getDoseDisplayBn(med.doseAmount, med.form);
  const durationBn = toBengaliNumber(med.durationDays);

  const slotsList: string[] = [];
  if (med.slots.morning) slotsList.push('সকালে');
  if (med.slots.afternoon) slotsList.push('দুপুরে');
  if (med.slots.evening) slotsList.push('বিকেলে');
  if (med.slots.night) slotsList.push('রাতে');

  const extraLabelMap: Record<string, string> = {
    ...CLIP_TO_BENGALI,
    drops: 'ফোঁটা',
    khawar_sathe: 'খাওয়ার সাথে',
  };

  const tokensBn = [
    `${toBengaliNumber(idx + 1)} নম্বর ওষুধ: ${medLabel}`,
    ...clipIds.map((id) => extraLabelMap[id] || id),
    `মোট ${durationBn} দিন`,
  ];

  return {
    id: `med-${idx}-schedule`,
    medicineIndex: idx,
    phraseBn: `${toBengaliNumber(idx + 1)}. ${medLabel} — ${slotsList.join(', ')} · ${doseLabel} · ${meal.bn} · মোট ${durationBn} দিন`,
    phraseEn: `${med.name} — ${doseLabel}, ${meal.en}, ${med.durationDays} days`,
    tokensBn,
    clipIds,
    clipFiles: clipIds.map((id) => `${id}.mp3`),
    durationMs: Math.max(4000, tokensBn.length * 750),
  };
}

export function generateAudioGuideSteps(medicines: MedicineEntry[]): AudioGuideStep[] {
  return medicines.map((med, idx) => generateStepForMedicine(med, idx));
}

async function tryPlayAudioFile(filename: string, signal: AbortSignal): Promise<boolean> {
  if (signal.aborted) return false;
  return new Promise<boolean>((resolve) => {
    try {
      const url = resolveAudioUrl(filename);
      const audio = new Audio(url);
      let settled = false;

      const finish = (ok: boolean) => {
        if (settled) return;
        settled = true;
        audio.onended = null;
        audio.onerror = null;
        resolve(ok);
      };

      const onAbort = () => {
        audio.pause();
        audio.src = '';
        finish(false);
      };
      signal.addEventListener('abort', onAbort, { once: true });

      audio.onended = () => {
        signal.removeEventListener('abort', onAbort);
        finish(true);
      };
      audio.onerror = () => {
        signal.removeEventListener('abort', onAbort);
        finish(false);
      };

      audio.play().catch(() => {
        signal.removeEventListener('abort', onAbort);
        finish(false);
      });
    } catch {
      resolve(false);
    }
  });
}

// Plays one clip file, automatically checking shokal.mp3 alias for sokal.mp3, or falls back to speech/visual timing
export async function playSingleClipWithFallback(
  filename: string,
  fallbackTextBn: string,
  signal: AbortSignal
): Promise<'played' | 'fallback'> {
  if (signal.aborted) return 'fallback';

  let ok = await tryPlayAudioFile(filename, signal);
  if (!ok && filename === 'sokal.mp3' && !signal.aborted) {
    ok = await tryPlayAudioFile('shokal.mp3', signal);
  }

  if (ok) {
    return 'played';
  }

  if (signal.aborted) return 'fallback';

  // Missing file or blocked autoplay -> visual + speech fallback
  playChime(523.25, 'sine', 0.14);
  speakBengali(fallbackTextBn);

  await new Promise<void>((resolve) => {
    const timer = setTimeout(() => {
      signal.removeEventListener('abort', onAbort);
      resolve();
    }, 750);

    const onAbort = () => {
      clearTimeout(timer);
      resolve();
    };
    signal.addEventListener('abort', onAbort, { once: true });
  });

  return 'fallback';
}

export async function probeAvailableAudioClips(): Promise<Record<string, boolean>> {
  const results: Record<string, boolean> = {};

  await Promise.all(
    EXPECTED_AUDIO_CLIPS.map(async (clip) => {
      try {
        const res = await fetch(resolveAudioUrl(clip.filename), { method: 'HEAD' });
        if (res.ok) {
          results[clip.id] = true;
          return;
        }
        if (clip.id === 'sokal') {
          const aliasRes = await fetch(resolveAudioUrl('shokal.mp3'), { method: 'HEAD' });
          results[clip.id] = aliasRes.ok;
          return;
        }
        results[clip.id] = false;
      } catch {
        results[clip.id] = false;
      }
    })
  );

  return results;
}

export function playChime(freq = 523.25, type: OscillatorType = 'sine', duration = 0.18): void {
  try {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);

    gain.gain.setValueAtTime(0.06, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + duration);
  } catch {
    // Ignore autoplay restriction
  }
}

export function speakBengali(text: string): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return false;
  }

  try {
    window.speechSynthesis.cancel();
    const voices = window.speechSynthesis.getVoices();
    const bnVoice = voices.find((v) => v.lang.toLowerCase().startsWith('bn'));
    if (!bnVoice) {
      return false;
    }
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = bnVoice.lang;
    utterance.voice = bnVoice;
    utterance.rate = 0.85;
    window.speechSynthesis.speak(utterance);
    return true;
  } catch {
    return false;
  }
}
