import { MedicineEntry } from '../types/prescription';
import { toBengaliNumber, getDoseDisplayBn, getFormNameBnOnly, getMealTimingLabel } from './bengali';

export interface AudioGuideStep {
  id: string;
  medicineIndex: number;
  phraseBn: string;
  phraseEn: string;
  clipFiles: string[];
  durationMs: number;
}

export const MODULAR_AUDIO_CLIPS = {
  sokal: 'sokal.mp3',
  dupur: 'dupur.mp3',
  bikel: 'bikel.mp3',
  raat: 'raat.mp3',
  ordhek: 'ordhek.mp3',
  ekti: 'ekti.mp3',
  duti: 'duti.mp3',
  panch_ml: 'panch_ml.mp3',
  dosh_ml: 'dosh_ml.mp3',
  tablet: 'tablet.mp3',
  capsule: 'capsule.mp3',
  syrup: 'syrup.mp3',
  khawar_age: 'khawar_age.mp3',
  khawar_pore: 'khawar_pore.mp3',
  je_kono_somoy: 'je_kono_somoy.mp3',
  khaben: 'khaben.mp3',
} as const;

function buildMedicineClipQueue(med: MedicineEntry): string[] {
  const clips: string[] = [];

  // 1. Time slots
  if (med.slots.morning) clips.push(MODULAR_AUDIO_CLIPS.sokal);
  if (med.slots.afternoon) clips.push(MODULAR_AUDIO_CLIPS.dupur);
  if (med.slots.evening) clips.push(MODULAR_AUDIO_CLIPS.bikel);
  if (med.slots.night) clips.push(MODULAR_AUDIO_CLIPS.raat);

  // 2. Dose quantity
  if (med.doseAmount === '0.5' || med.doseAmount === '1/2') {
    clips.push(MODULAR_AUDIO_CLIPS.ordhek);
  } else if (med.doseAmount === '1') {
    clips.push(MODULAR_AUDIO_CLIPS.ekti);
  } else if (med.doseAmount === '2') {
    clips.push(MODULAR_AUDIO_CLIPS.duti);
  } else if (med.doseAmount === '5') {
    clips.push(MODULAR_AUDIO_CLIPS.panch_ml);
  } else if (med.doseAmount === '10') {
    clips.push(MODULAR_AUDIO_CLIPS.dosh_ml);
  }

  // 3. Dosage form
  if (med.form === 'tablet') clips.push(MODULAR_AUDIO_CLIPS.tablet);
  else if (med.form === 'capsule') clips.push(MODULAR_AUDIO_CLIPS.capsule);
  else if (med.form === 'syrup') clips.push(MODULAR_AUDIO_CLIPS.syrup);

  // 4. Meal timing
  if (med.mealTiming === 'before_meal') clips.push(MODULAR_AUDIO_CLIPS.khawar_age);
  else if (med.mealTiming === 'after_meal') clips.push(MODULAR_AUDIO_CLIPS.khawar_pore);
  else if (med.mealTiming === 'anytime') clips.push(MODULAR_AUDIO_CLIPS.je_kono_somoy);

  // 5. Action verb
  clips.push(MODULAR_AUDIO_CLIPS.khaben);

  return clips;
}

// Generate structured spoken guide steps for patient
export function generateAudioGuideSteps(medicines: MedicineEntry[]): AudioGuideStep[] {
  const steps: AudioGuideStep[] = [];

  // Intro step
  steps.push({
    id: 'intro',
    medicineIndex: -1,
    phraseBn: 'নমস্কার। আপনার ওষুধের নির্দেশিকা মনোযোগ দিয়ে শুনুন।',
    phraseEn: 'Welcome. Please listen carefully to your dosage schedule.',
    clipFiles: [],
    durationMs: 3200,
  });

  medicines.forEach((med, idx) => {
    const medNumBn = toBengaliNumber(idx + 1);
    const formName = getFormNameBnOnly(med.form);
    const doseLabel = getDoseDisplayBn(med.doseAmount, med.form);
    const meal = getMealTimingLabel(med.mealTiming);
    const durationBn = toBengaliNumber(med.durationDays);
    const medClips = buildMedicineClipQueue(med);

    // Timing parts
    const slotsList: string[] = [];
    if (med.slots.morning) slotsList.push('সকালে');
    if (med.slots.afternoon) slotsList.push('দুপুরে');
    if (med.slots.evening) slotsList.push('বিকেলে');
    if (med.slots.night) slotsList.push('রাতে');
    const timingStr = slotsList.join(', ');

    steps.push({
      id: `med-${idx}-name`,
      medicineIndex: idx,
      phraseBn: `${medNumBn} নম্বর ওষুধ: ${med.name} (${formName})।`,
      phraseEn: `Medicine ${idx + 1}: ${med.name}`,
      clipFiles: [],
      durationMs: 3800,
    });

    steps.push({
      id: `med-${idx}-schedule`,
      medicineIndex: idx,
      phraseBn: `এটি ${timingStr} সেবন করবেন — প্রতিবারে ${doseLabel} (${meal.bn})।`,
      phraseEn: `Take ${med.doseAmount} ${med.doseUnit} (${timingStr}) — ${meal.en}.`,
      clipFiles: medClips,
      durationMs: Math.max(4500, medClips.length * 1100),
    });

    steps.push({
      id: `med-${idx}-duration`,
      medicineIndex: idx,
      phraseBn: `মোট ${durationBn} দিন চালিয়ে যাবেন।${
        med.warnings.length > 0 ? ` বিশেষ সতর্কতা: ${med.warnings.join(' এবং ')}।` : ''
      }`,
      phraseEn: `Continue for ${med.durationDays} days.${
        med.warnings.length > 0 ? ` Note: ${med.warnings.join(', ')}` : ''
      }`,
      clipFiles: [],
      durationMs: 4000,
    });
  });

  // Outro step
  steps.push({
    id: 'outro',
    medicineIndex: -1,
    phraseBn: 'কোনো অসুবিধা হলে সঙ্গে সঙ্গে আপনার চিকিৎসক বা স্বাস্থ্যকর্মীর পরামর্শ নিন। ধন্যবাদ।',
    phraseEn: 'In case of discomfort, contact your prescriber or health worker immediately.',
    clipFiles: [],
    durationMs: 3500,
  });

  return steps;
}

// Play modular MP3 clip sequence from ./audio/ and return true if at least first clip loaded, false to trigger TTS/subtitle fallback
export async function playModularClipSequence(
  clipFiles: string[],
  signal: AbortSignal
): Promise<boolean> {
  if (!clipFiles || clipFiles.length === 0) return false;

  for (const filename of clipFiles) {
    if (signal.aborted) return true;
    const played = await new Promise<boolean>((resolve) => {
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
    });

    if (!played) {
      return false; // Missing MP3 file -> fall back cleanly
    }
  }

  return true;
}

// Gentle audio chime using Web Audio API (100% offline, zero assets required)
export function playChime(freq = 523.25, type: OscillatorType = 'sine', duration = 0.25): void {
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

    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + duration);
  } catch {
    // Audio context may be restricted by browser until user gesture
  }
}

// Speak Bengali sentence using native SpeechSynthesis API if available
export function speakBengali(text: string, onEnd?: () => void): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return false;
  }

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'bn-IN';
    utterance.rate = 0.85; // Calibrated slower pace for elderly and rural hospital patients
    utterance.pitch = 1.0;

    const voices = window.speechSynthesis.getVoices();
    const bnVoice = voices.find((v) => v.lang.startsWith('bn'));
    if (bnVoice) {
      utterance.voice = bnVoice;
    }

    if (onEnd) {
      utterance.onend = onEnd;
      utterance.onerror = onEnd;
    }

    window.speechSynthesis.speak(utterance);
    return true;
  } catch {
    return false;
  }
}
