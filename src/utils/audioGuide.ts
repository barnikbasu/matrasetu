import { MedicineEntry } from '../types/prescription';
import { toBengaliNumber, getDoseDisplayBn, getMealTimingLabel } from './bengali';

export interface AudioGuideStep {
  id: string;
  medicineIndex: number;
  phraseBn: string;
  phraseEn: string;
  tokensBn: string[];
  clipFiles: string[];
  durationMs: number;
}

export const CLIP_TO_BENGALI: Record<string, string> = {
  sokal: 'সকালে',
  dupur: 'দুপুরে',
  bikel: 'বিকেলে',
  raat: 'রাতে',
  ordhek: 'অর্ধেক',
  ekti: 'একটি',
  duti: 'দুটি',
  panch_ml: 'পাঁচ মিলি',
  dosh_ml: 'দশ মিলি',
  tablet: 'ট্যাবলেট',
  capsule: 'ক্যাপসুল',
  syrup: 'সিরাপ',
  khawar_age: 'খাওয়ার আগে',
  khawar_pore: 'খাওয়ার পরে',
  je_kono_somoy: 'যেকোনো সময়',
  khaben: 'খাবেন',
};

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

  if (med.mealTiming === 'before_meal') clips.push('khawar_age');
  else if (med.mealTiming === 'after_meal') clips.push('khawar_pore');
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

  const tokensBn = [
    `${toBengaliNumber(idx + 1)} নম্বর ওষুধ: ${medLabel}`,
    ...clipIds.map((id) => CLIP_TO_BENGALI[id] || id),
    `মোট ${durationBn} দিন`,
  ];

  return {
    id: `med-${idx}-schedule`,
    medicineIndex: idx,
    phraseBn: `${toBengaliNumber(idx + 1)}. ${medLabel} — ${slotsList.join(', ')} · ${doseLabel} · ${meal.bn} · মোট ${durationBn} দিন`,
    phraseEn: `${med.name} — ${doseLabel}, ${meal.en}, ${med.durationDays} days`,
    tokensBn,
    clipFiles: clipIds.map((id) => `${id}.mp3`),
    durationMs: Math.max(4000, tokensBn.length * 750),
  };
}

export function generateAudioGuideSteps(medicines: MedicineEntry[]): AudioGuideStep[] {
  return medicines.map((med, idx) => generateStepForMedicine(med, idx));
}

// Try sequential playback of ./audio/<clip>.mp3; resolves false gracefully if audio files are not present yet
export async function playModularClipSequence(
  clipFiles: string[],
  signal: AbortSignal,
  onClipIndex?: (index: number) => void
): Promise<boolean> {
  if (!clipFiles || clipFiles.length === 0) return false;

  for (let i = 0; i < clipFiles.length; i++) {
    if (signal.aborted) return true;
    if (onClipIndex) onClipIndex(i);
    const filename = clipFiles[i];

    const played = await new Promise<boolean>((resolve) => {
      try {
        const audio = new Audio(`./audio/${filename}`);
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
          finish(true);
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

    if (!played) {
      return false;
    }
  }

  return true;
}

// Gentle Web Audio chime (100% offline, zero external files)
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
