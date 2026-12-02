import React, { useState, useEffect, useRef } from 'react';
import { PatientSlip } from '../types/prescription';
import {
  toBengaliNumber,
  getMealTimingLabel,
  getFormNameBnOnly,
} from '../utils/bengali';
import {
  SunriseIcon,
  NoonSunIcon,
  SunsetIcon,
  NightMoonIcon,
  MealIcon,
  DoseVisualSlot,
} from './VisualIcons';
import {
  generateAudioGuideSteps,
  AudioGuideStep,
  playModularClipSequence,
  speakBengali,
  playChime,
} from '../utils/audioGuide';
import {
  Printer,
  Volume2,
  VolumeX,
  Pause,
  Play,
  ShieldCheck,
  AlertTriangle,
  ArrowRight,
  Lock,
} from 'lucide-react';

interface BengaliVisualSlipProps {
  slip: PatientSlip;
  onStartTeachBack: () => void;
  onEditSlip: () => void;
}

export const BengaliVisualSlip: React.FC<BengaliVisualSlipProps> = ({
  slip,
  onStartTeachBack,
  onEditSlip,
}) => {
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [audioSteps, setAudioSteps] = useState<AudioGuideStep[]>([]);
  const [currentStepIndex, setCurrentStepIndex] = useState<number>(-1);
  const [activeTokenIndex, setActiveTokenIndex] = useState<number>(-1);
  const [audioStatusMode, setAudioStatusMode] = useState<'idle' | 'mp3' | 'visual_fallback'>('idle');

  const tokenIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const stepTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const mp3MissingRef = useRef<boolean>(false);

  useEffect(() => {
    setAudioSteps(generateAudioGuideSteps(slip.medicines));
  }, [slip]);

  const stopPlayback = () => {
    setIsPlayingAudio(false);
    setCurrentStepIndex(-1);
    setActiveTokenIndex(-1);
    setAudioStatusMode('idle');
    if (tokenIntervalRef.current) clearInterval(tokenIntervalRef.current);
    if (stepTimerRef.current) clearTimeout(stepTimerRef.current);
    if (abortControllerRef.current) abortControllerRef.current.abort();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  };

  useEffect(() => {
    return () => {
      stopPlayback();
    };
  }, []);

  const playSequenceFrom = async (startIdx: number, singleOnly = false) => {
    const steps = audioSteps;
    if (steps.length === 0) return;

    stopPlayback();
    setIsPlayingAudio(true);

    const controller = new AbortController();
    abortControllerRef.current = controller;

    const endIdx = singleOnly ? startIdx + 1 : steps.length;

    for (let idx = startIdx; idx < endIdx; idx++) {
      if (controller.signal.aborted) break;

      const step = steps[idx];
      setCurrentStepIndex(idx);
      setActiveTokenIndex(0);
      playChime(523.25, 'sine', 0.14);

      // 1. Try ./audio/<clip>.mp3 sequentially unless previously marked unavailable
      let playedMp3 = false;
      if (!mp3MissingRef.current && step.clipFiles.length > 0) {
        setAudioStatusMode('mp3');
        playedMp3 = await playModularClipSequence(step.clipFiles, controller.signal, (clipIdx) => {
          setActiveTokenIndex(Math.min(clipIdx + 1, step.tokensBn.length - 1));
        });
        if (!playedMp3) {
          mp3MissingRef.current = true;
        }
      }

      if (controller.signal.aborted) break;

      // 2. Graceful visual karaoke fallback + optional local Bengali TTS
      if (!playedMp3) {
        setAudioStatusMode('visual_fallback');
        speakBengali(step.phraseBn);

        const totalTokens = step.tokensBn.length;
        const perTokenMs = 700;

        await new Promise<void>((resolve) => {
          let tokenIdx = 0;
          setActiveTokenIndex(0);

          if (tokenIntervalRef.current) clearInterval(tokenIntervalRef.current);
          tokenIntervalRef.current = setInterval(() => {
            tokenIdx += 1;
            if (tokenIdx < totalTokens) {
              setActiveTokenIndex(tokenIdx);
            }
          }, perTokenMs);

          const onAbort = () => {
            if (tokenIntervalRef.current) clearInterval(tokenIntervalRef.current);
            if (stepTimerRef.current) clearTimeout(stepTimerRef.current);
            resolve();
          };
          controller.signal.addEventListener('abort', onAbort, { once: true });

          stepTimerRef.current = setTimeout(() => {
            controller.signal.removeEventListener('abort', onAbort);
            if (tokenIntervalRef.current) clearInterval(tokenIntervalRef.current);
            resolve();
          }, totalTokens * perTokenMs + 400);
        });
      }
    }

    if (!controller.signal.aborted) {
      stopPlayback();
    }
  };

  const handlePlayFull = () => {
    if (isPlayingAudio) {
      stopPlayback();
    } else {
      void playSequenceFrom(0, false);
    }
  };

  const handlePlaySingleMedicine = (medIndex: number) => {
    if (isPlayingAudio && currentStepIndex === medIndex) {
      stopPlayback();
    } else {
      void playSequenceFrom(medIndex, true);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const isVerified = slip.teachBackStatus === 'verified';
  const currentStep = currentStepIndex >= 0 ? audioSteps[currentStepIndex] : null;

  return (
    <div className="space-y-6">
      {/* Status Banner at Top of Slip */}
      <div
        className={`rounded-lg border p-4 no-print ${
          isVerified
            ? 'bg-[#F0FDF4] border-[#86EFAC] text-[#15803D]'
            : 'bg-[#FFFBEB] border-[#FCD34D] text-[#B45309]'
        }`}
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            {isVerified ? (
              <ShieldCheck className="w-6 h-6 text-[#15803D] shrink-0 mt-0.5" />
            ) : (
              <AlertTriangle className="w-6 h-6 text-[#B45309] shrink-0 mt-0.5" />
            )}
            <div>
              <div className="text-sm font-bold">
                {isVerified ? (
                  <>
                    Verified & Teach-Back Completed{' '}
                    <span className="font-bengali">(যাচাইকৃত ও রোগীকে বোঝানো হয়েছে)</span>
                  </>
                ) : (
                  <>
                    Pending Teach-Back Verification{' '}
                    <span className="font-bengali">(রোগীকে বোঝানো বাকি)</span>
                  </>
                )}
              </div>
              <p className="text-xs mt-0.5 opacity-90">
                {isVerified
                  ? 'All 3 comprehension checks resolved. Monochrome A5 printing is now unlocked.'
                  : 'Run the 3-step patient teach-back check before final slip handover and printing.'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handlePlayFull}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-bold border transition-colors cursor-pointer ${
                isPlayingAudio
                  ? 'bg-[#0F766E] text-white border-[#0F766E]'
                  : 'bg-white text-[#0B2545] border-[#CBD5E1] hover:bg-slate-50'
              }`}
            >
              {isPlayingAudio ? (
                <>
                  <Pause className="w-4 h-4" />
                  <span>Stop Bengali Audio</span>
                </>
              ) : (
                <>
                  <Volume2 className="w-4 h-4 text-[#0F766E]" />
                  <span>Play Bengali Audio (Play Full Schedule)</span>
                </>
              )}
            </button>

            {!isVerified ? (
              <button
                type="button"
                onClick={onStartTeachBack}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md text-xs font-bold bg-[#0B2545] hover:bg-[#071A33] text-white transition-colors cursor-pointer"
              >
                <span>Start 3-Step Teach-Back</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handlePrint}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md text-xs font-bold bg-[#0B2545] hover:bg-[#071A33] text-white transition-colors cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>Print Monochrome A5 Slip (Ctrl+P)</span>
              </button>
            )}
          </div>
        </div>

        {/* Locked Print Note if not yet verified */}
        {!isVerified && (
          <div className="mt-3 pt-2.5 border-t border-[#FCD34D]/60 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 font-medium">
              <Lock className="w-3.5 h-3.5" />
              Final A5 Print Seal unlocks once Teach-Back Verification is completed.
            </span>
            <button
              type="button"
              onClick={handlePrint}
              className="underline font-semibold hover:opacity-80 cursor-pointer"
            >
              Preview Draft Print (Ctrl+P)
            </button>
          </div>
        )}
      </div>

      {/* Karaoke-Style Bengali Audio Reading Bar */}
      {currentStep && (
        <div className="bg-[#0B2545] text-white border border-[#071A33] rounded-lg p-4 space-y-3 no-print">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs font-semibold text-teal-300">
              {audioStatusMode === 'mp3'
                ? 'Playing modular Bengali voice clips (./audio/*.mp3)'
                : 'Visual audio guide active — add MP3 clips to /public/audio/ for voice playback'}
            </div>
            <button
              type="button"
              onClick={stopPlayback}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#071A33] hover:bg-slate-800 text-xs text-slate-200 cursor-pointer"
            >
              <VolumeX className="w-3.5 h-3.5" />
              <span>Stop</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            {currentStep.tokensBn.map((token, tIdx) => {
              const isHighlighted = tIdx === activeTokenIndex;
              return (
                <span
                  key={tIdx}
                  className={`px-2.5 py-1 rounded text-sm font-bengali font-semibold transition-colors ${
                    isHighlighted
                      ? 'bg-[#0F766E] text-white ring-2 ring-teal-300'
                      : tIdx < activeTokenIndex
                      ? 'bg-[#071A33] text-teal-200'
                      : 'bg-[#071A33]/60 text-slate-300'
                  }`}
                >
                  {token}
                </span>
              );
            })}
          </div>

          <div className="text-[11px] font-mono text-slate-300 pt-1">
            Clip sequence: {currentStep.clipFiles.join(' → ')}
          </div>
        </div>
      )}

      {/* Official High-Contrast Bengali Medication Schedule Card (A5 Printable) */}
      <div className="bg-white border-2 border-[#0B2545] rounded-lg p-6 max-w-5xl mx-auto print:border-2 print:border-black print:rounded-none print:p-2 print-container">
        {/* Card Header */}
        <div className="border-b-2 border-[#0B2545] pb-3 mb-4 print:border-black">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-xl font-bold text-[#0B2545] print:text-black font-bengali">
                  মাত্রাসেতু (MatraSetu) — ওষুধ সেবনের বাংলা সময়সূচি
                </h1>
                {isVerified && (
                  <span className="px-2 py-0.5 text-xs font-bold border-2 border-[#15803D] text-[#15803D] print:border-black print:text-black rounded">
                    ✓ TEACH-BACK VERIFIED
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-600 print:text-black mt-1 font-medium">
                Outpatient Pharmacy Comprehension Slip · Serial ID:{' '}
                <strong className="font-mono text-[#0B2545] print:text-black">{slip.slipNumber}</strong>{' '}
                · Zero Patient PII Stored
              </p>
            </div>

            <div className="text-right text-xs text-slate-700 print:text-black tabular-nums">
              <div className="font-semibold">
                {new Date(slip.createdAt).toLocaleString('en-IN', {
                  dateStyle: 'medium',
                  timeStyle: 'short',
                })}
              </div>
              <div className="font-bengali mt-0.5">
                রোগীর শ্রেণি:{' '}
                {slip.patientAgeGroup === 'pediatric'
                  ? 'শিশু (Pediatric)'
                  : slip.patientAgeGroup === 'elderly'
                  ? 'প্রবীণ (Elderly)'
                  : 'প্রাপ্তবয়স্ক (Adult)'}
              </div>
            </div>
          </div>
        </div>

        {/* Visual Schedule Grid */}
        <div className="overflow-x-auto">
          <table className="w-full border-collapse border-2 border-[#0B2545] print:border-black print-table">
            <thead>
              <tr className="bg-slate-100 print:bg-white text-[#0B2545] print:text-black border-b-2 border-[#0B2545] print:border-black text-xs font-bold">
                <th className="py-2.5 px-3 text-left border-r border-[#0B2545] print:border-black w-[28%]">
                  <span className="font-bengali text-sm">ওষুধের নাম</span>
                  <span className="block text-[10px] font-normal text-slate-600 print:text-black">
                    Medicine
                  </span>
                </th>
                <th className="py-2 px-1 border-r border-[#0B2545] print:border-black text-center w-[10.5%]">
                  <div className="flex flex-col items-center">
                    <SunriseIcon className="w-4 h-4 text-[#0B2545] print:text-black mb-0.5" />
                    <span className="font-bengali text-xs">সকাল</span>
                  </div>
                </th>
                <th className="py-2 px-1 border-r border-[#0B2545] print:border-black text-center w-[10.5%]">
                  <div className="flex flex-col items-center">
                    <NoonSunIcon className="w-4 h-4 text-[#0B2545] print:text-black mb-0.5" />
                    <span className="font-bengali text-xs">দুপুর</span>
                  </div>
                </th>
                <th className="py-2 px-1 border-r border-[#0B2545] print:border-black text-center w-[10.5%]">
                  <div className="flex flex-col items-center">
                    <SunsetIcon className="w-4 h-4 text-[#0B2545] print:text-black mb-0.5" />
                    <span className="font-bengali text-xs">বিকেল</span>
                  </div>
                </th>
                <th className="py-2 px-1 border-r border-[#0B2545] print:border-black text-center w-[10.5%]">
                  <div className="flex flex-col items-center">
                    <NightMoonIcon className="w-4 h-4 text-[#0B2545] print:text-black mb-0.5" />
                    <span className="font-bengali text-xs">রাত</span>
                  </div>
                </th>
                <th className="py-2.5 px-2 border-r border-[#0B2545] print:border-black text-center w-[18%]">
                  <span className="font-bengali text-sm">খাবার নিয়ম</span>
                  <span className="block text-[10px] font-normal text-slate-600 print:text-black">
                    Meal Relation
                  </span>
                </th>
                <th className="py-2.5 px-2 text-center w-[12%]">
                  <span className="font-bengali text-sm">মোট দিন</span>
                  <span className="block text-[10px] font-normal text-slate-600 print:text-black">
                    Duration
                  </span>
                </th>
              </tr>
            </thead>

            <tbody>
              {slip.medicines.map((med, idx) => {
                const mealInfo = getMealTimingLabel(med.mealTiming);
                const isRowPlaying = isPlayingAudio && currentStepIndex === idx;

                return (
                  <tr
                    key={med.id}
                    className={`border-b border-[#0B2545] print:border-black ${
                      isRowPlaying ? 'bg-teal-50/70' : 'bg-white'
                    }`}
                  >
                    {/* Medicine Name */}
                    <td className="py-3 px-3 border-r border-[#0B2545] print:border-black align-top">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="text-sm font-bold text-slate-900 print:text-black">
                            <span className="font-bengali mr-1">{toBengaliNumber(idx + 1)}.</span>
                            {med.name}
                          </div>
                          {med.nameBn && (
                            <div className="text-sm font-bold text-[#0B2545] print:text-black font-bengali mt-0.5">
                              {med.nameBn}
                            </div>
                          )}
                          <div className="text-xs text-slate-600 print:text-black font-bengali mt-0.5">
                            ধরন: {getFormNameBnOnly(med.form)}
                          </div>
                          {med.warnings.length > 0 && (
                            <ul className="mt-1.5 space-y-0.5 text-[11px] font-semibold text-[#B45309] print:text-black font-bengali">
                              {med.warnings.map((w, wi) => (
                                <li key={wi}>• {w}</li>
                              ))}
                            </ul>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => handlePlaySingleMedicine(idx)}
                          className="no-print shrink-0 inline-flex items-center gap-1 px-2 py-1 rounded border border-[#CBD5E1] bg-slate-50 hover:bg-slate-100 text-[11px] font-semibold text-[#0B2545] cursor-pointer"
                          title="Play Bengali audio for this medicine"
                        >
                          {isRowPlaying ? (
                            <Pause className="w-3 h-3 text-[#0F766E]" />
                          ) : (
                            <Play className="w-3 h-3 text-[#0F766E]" />
                          )}
                          <span>Play</span>
                        </button>
                      </div>
                    </td>

                    {/* Morning */}
                    <td className="py-1 px-1 border-r border-[#0B2545] print:border-black text-center align-middle">
                      <DoseVisualSlot
                        active={med.slots.morning}
                        form={med.form}
                        doseAmount={med.doseAmount}
                      />
                    </td>

                    {/* Afternoon */}
                    <td className="py-1 px-1 border-r border-[#0B2545] print:border-black text-center align-middle">
                      <DoseVisualSlot
                        active={med.slots.afternoon}
                        form={med.form}
                        doseAmount={med.doseAmount}
                      />
                    </td>

                    {/* Evening */}
                    <td className="py-1 px-1 border-r border-[#0B2545] print:border-black text-center align-middle">
                      <DoseVisualSlot
                        active={med.slots.evening}
                        form={med.form}
                        doseAmount={med.doseAmount}
                      />
                    </td>

                    {/* Night */}
                    <td className="py-1 px-1 border-r border-[#0B2545] print:border-black text-center align-middle">
                      <DoseVisualSlot
                        active={med.slots.night}
                        form={med.form}
                        doseAmount={med.doseAmount}
                      />
                    </td>

                    {/* Meal Timing */}
                    <td className="py-2 px-2 border-r border-[#0B2545] print:border-black text-center align-middle">
                      <div className="flex flex-col items-center justify-center gap-1">
                        <MealIcon
                          timing={med.mealTiming}
                          className="w-5 h-5 text-[#0B2545] print:text-black"
                        />
                        <span className="text-xs font-bold text-slate-900 print:text-black font-bengali">
                          {mealInfo.bn}
                        </span>
                        <span className="text-[10px] text-slate-600 print:text-black">
                          {mealInfo.en}
                        </span>
                      </div>
                    </td>

                    {/* Total Days (Bengali Numerals) */}
                    <td className="py-2 px-2 text-center align-middle">
                      <div className="text-lg font-bold text-[#0B2545] print:text-black font-bengali">
                        {toBengaliNumber(med.durationDays)} দিন
                      </div>
                      <div className="text-[10px] text-slate-600 print:text-black tabular-nums">
                        ({med.durationDays} days)
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Mandatory Bilingual Disclaimer Footer */}
        <div className="mt-4 pt-3 border-t-2 border-[#0B2545] print:border-black text-center">
          <p className="text-xs font-bold text-slate-900 print:text-black font-bengali">
            শুধুমাত্র নির্দেশিকা বোঝার সহায়তা — চিকিৎসকের মূল প্রেসক্রিপশন অনুসরণ করুন। | Comprehension aid only — follow original prescription. Simulated demo data.
          </p>
        </div>

        {/* Counter Verification Signatures */}
        <div className="mt-5 pt-4 border-t border-slate-300 print:border-black flex items-center justify-between text-xs text-slate-700 print:text-black">
          <div>
            <div className="font-semibold font-bengali">ফার্মাসিস্টের যাচাইকরণ:</div>
            <div className="text-[11px] text-slate-600 print:text-black">
              Verified against original Rx (Reg. 9.3)
            </div>
          </div>
          <div className="text-right">
            <div className="font-semibold font-bengali">রোগী/অভিভাবকের টিচ-ব্যাক অবস্থা:</div>
            <div className="text-[11px] font-bold">
              {isVerified ? '✓ Teach-Back Completed' : 'Pending Teach-Back Check'}
            </div>
          </div>
        </div>
      </div>

      {/* Back to Entry link */}
      <div className="flex items-center justify-center no-print">
        <button
          type="button"
          onClick={onEditSlip}
          className="text-xs font-semibold text-[#0B2545] hover:underline cursor-pointer"
        >
          ← Return to Pharmacist Entry to Modify Inputs
        </button>
      </div>
    </div>
  );
};
