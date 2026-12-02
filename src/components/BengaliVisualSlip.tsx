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
  Play,
  Pause,
  RotateCcw,
  CheckCircle,
  ShieldCheck,
  AlertCircle,
  ArrowRight,
  ExternalLink,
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
  // Audio guide state
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [audioSteps, setAudioSteps] = useState<AudioGuideStep[]>([]);
  const [currentStepIndex, setCurrentStepIndex] = useState<number>(-1);
  const audioTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    setAudioSteps(generateAudioGuideSteps(slip.medicines));
  }, [slip]);

  // Clean up audio playback on unmount
  useEffect(() => {
    return () => {
      if (audioTimerRef.current) clearTimeout(audioTimerRef.current);
      if (abortControllerRef.current) abortControllerRef.current.abort();
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Audio Guide Controller
  const startAudioGuide = (startIndex = 0) => {
    if (audioSteps.length === 0) return;
    setIsPlayingAudio(true);
    void playStep(startIndex);
  };

  const playStep = async (index: number) => {
    if (index >= audioSteps.length) {
      setIsPlayingAudio(false);
      setCurrentStepIndex(-1);
      return;
    }

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setCurrentStepIndex(index);
    const step = audioSteps[index];

    // Play subtle auditory chime for transition
    playChime(520, 'sine', 0.2);

    // Attempt modular ./audio/*.mp3 clip playback first if this step has clips
    if (step.clipFiles && step.clipFiles.length > 0) {
      const mp3Played = await playModularClipSequence(step.clipFiles, controller.signal);
      if (controller.signal.aborted) return;
      if (mp3Played) {
        playStep(index + 1);
        return;
      }
    }

    // Fallback to native Bengali Web Speech + visual subtitle timer
    speakBengali(step.phraseBn);

    const duration = step.durationMs || 4000;
    if (audioTimerRef.current) clearTimeout(audioTimerRef.current);

    audioTimerRef.current = setTimeout(() => {
      if (!controller.signal.aborted) {
        void playStep(index + 1);
      }
    }, duration);
  };

  const pauseAudioGuide = () => {
    setIsPlayingAudio(false);
    if (audioTimerRef.current) clearTimeout(audioTimerRef.current);
    if (abortControllerRef.current) abortControllerRef.current.abort();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  };

  const restartAudioGuide = () => {
    pauseAudioGuide();
    startAudioGuide(0);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Top Banner & Control Toolbar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs no-print">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-teal-50 border border-teal-200 text-teal-800 flex items-center justify-center font-bold">
              <span className="font-bengali text-lg">সেতু</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-slate-900 font-bengali">
                  রোগীর বাংলা নির্দেশিকা স্লিপ
                </h3>
                <span className="font-mono text-xs text-slate-500 font-semibold">
                  #{slip.slipNumber}
                </span>
                {slip.teachBackStatus === 'verified' ? (
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-800 bg-emerald-50 border border-emerald-300 px-2 py-0.5 rounded-full">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                    টিচ-ব্যাক পরীক্ষিত (Teach-Back Verified)
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-800 bg-amber-50 border border-amber-300 px-2 py-0.5 rounded-full">
                    <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
                    টিচ-ব্যাক বাকি (Teach-Back Pending)
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                রোগীর বোধগম্যতা নিশ্চিত করতে ছবির সময়সূচি ও বাংলা অডিও গাইড প্রদান করা হয়েছে।
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={isPlayingAudio ? pauseAudioGuide : () => startAudioGuide(currentStepIndex >= 0 ? currentStepIndex : 0)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all shadow-xs ${
                isPlayingAudio
                  ? 'bg-amber-600 hover:bg-amber-700 text-white animate-pulse'
                  : 'bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-300'
              }`}
            >
              {isPlayingAudio ? (
                <>
                  <Pause className="w-3.5 h-3.5" />
                  <span>অডিও থামান (Pause Guide)</span>
                </>
              ) : (
                <>
                  <Volume2 className="w-3.5 h-3.5 text-teal-700" />
                  <span>বাংলা অডিও গাইড শুনুন (Audio Guide)</span>
                </>
              )}
            </button>

            {/* Print Button: Only full unlock after teach-back or accessible for test */}
            <button
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-white transition-colors shadow-xs"
              title="A5 monochrome slip for patient"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>A5 স্লিপ প্রিন্ট করুন (Print Slip)</span>
            </button>

            {slip.teachBackStatus !== 'verified' && (
              <button
                onClick={onStartTeachBack}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-emerald-700 hover:bg-emerald-800 text-white transition-colors shadow-xs"
              >
                <span>টিচ-ব্যাক যাচাই শুরু করুন</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Audio Subtitle Highlighter Bar */}
        {(isPlayingAudio || currentStepIndex >= 0) && (
          <div className="mt-4 p-3 bg-teal-900 text-white rounded-lg shadow-inner flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 overflow-hidden">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400 shrink-0 animate-ping" />
              <div>
                <p className="text-sm font-semibold font-bengali tracking-wide text-amber-200">
                  {audioSteps[currentStepIndex]?.phraseBn}
                </p>
                <p className="text-xs text-teal-200/80 font-mono mt-0.5">
                  {audioSteps[currentStepIndex]?.phraseEn}
                </p>
                {audioSteps[currentStepIndex]?.clipFiles?.length > 0 && (
                  <p className="text-[10px] text-teal-300/90 font-mono mt-1">
                    Audio Queue: {audioSteps[currentStepIndex].clipFiles.join(' → ')}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                onClick={restartAudioGuide}
                className="p-1.5 rounded-md hover:bg-teal-800 text-teal-200 hover:text-white"
                title="Restart Audio Guide"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                onClick={pauseAudioGuide}
                className="p-1.5 rounded-md hover:bg-teal-800 text-teal-200 hover:text-white"
                title="Stop Audio"
              >
                <VolumeX className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* A5 Printable Slip Container */}
      <div className="bg-white border-2 border-slate-900 rounded-2xl p-6 shadow-md max-w-4xl mx-auto print:border-2 print:border-black print:rounded-none print:p-2 print:shadow-none print-container">
        {/* Slip Header */}
        <div className="border-b-2 border-slate-900 pb-3 mb-4 print:border-b-2 print:border-black">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-extrabold tracking-tight text-slate-900 print:text-black font-bengali">
                  মাত্রাসেতু (MatraSetu) — ওষুধ সেবনের বাংলা নির্দেশিকা
                </h1>
                {slip.teachBackStatus === 'verified' && (
                  <span className="px-2 py-0.5 text-[10px] font-bold border border-black rounded-sm uppercase tracking-wider print-border-black">
                    ✓ Verified
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-600 print:text-black font-medium mt-0.5">
                হাসপাতাল ফার্মেসি শাখা • আউটপেশেন্ট ডিসপেনসারি বিভাগ • স্লিপ নম্বর: {slip.slipNumber}
              </p>
            </div>

            <div className="text-right text-xs text-slate-600 print:text-black">
              <div>তারিখ: {new Date(slip.createdAt).toLocaleDateString('bn-BD')}</div>
              <div className="font-medium text-slate-800 print:text-black font-bengali">
                রোগী শ্রেণি: {slip.patientAgeGroup === 'pediatric' ? 'শিশু' : slip.patientAgeGroup === 'elderly' ? 'প্রবীণ' : 'প্রাপ্তবয়স্ক'}
              </div>
            </div>
          </div>
        </div>

        {/* High-Contrast Bengali Visual Schedule Grid */}
        <div className="overflow-x-auto">
          <table className="w-full border-collapse border-2 border-slate-900 print:border-2 print:border-black print-table">
            <thead>
              <tr className="bg-slate-100 print:bg-white text-slate-900 print:text-black border-b-2 border-slate-900 print:border-black text-center text-xs font-bold">
                <th className="py-2.5 px-3 text-left border-r border-slate-900 print:border-black w-[28%] font-bengali">
                  ওষুধের নাম (Medicine)
                </th>
                <th className="py-2 px-1 border-r border-slate-900 print:border-black w-[11%]">
                  <div className="flex flex-col items-center justify-center">
                    <SunriseIcon className="w-4 h-4 text-amber-700 print:text-black mb-0.5" />
                    <span className="font-bengali text-xs">সকাল</span>
                    <span className="text-[9px] font-normal text-slate-500 print:text-black font-mono">08:00 AM</span>
                  </div>
                </th>
                <th className="py-2 px-1 border-r border-slate-900 print:border-black w-[11%]">
                  <div className="flex flex-col items-center justify-center">
                    <NoonSunIcon className="w-4 h-4 text-yellow-600 print:text-black mb-0.5" />
                    <span className="font-bengali text-xs">দুপুর</span>
                    <span className="text-[9px] font-normal text-slate-500 print:text-black font-mono">01:30 PM</span>
                  </div>
                </th>
                <th className="py-2 px-1 border-r border-slate-900 print:border-black w-[11%]">
                  <div className="flex flex-col items-center justify-center">
                    <SunsetIcon className="w-4 h-4 text-orange-600 print:text-black mb-0.5" />
                    <span className="font-bengali text-xs">বিকেল</span>
                    <span className="text-[9px] font-normal text-slate-500 print:text-black font-mono">06:00 PM</span>
                  </div>
                </th>
                <th className="py-2 px-1 border-r border-slate-900 print:border-black w-[11%]">
                  <div className="flex flex-col items-center justify-center">
                    <NightMoonIcon className="w-4 h-4 text-indigo-700 print:text-black mb-0.5" />
                    <span className="font-bengali text-xs">রাত</span>
                    <span className="text-[9px] font-normal text-slate-500 print:text-black font-mono">09:30 PM</span>
                  </div>
                </th>
                <th className="py-2.5 px-2 border-r border-slate-900 print:border-black w-[18%] font-bengali">
                  <div className="flex flex-col items-center justify-center">
                    <span className="text-xs">খাওয়ার নিয়ম</span>
                    <span className="text-[9px] font-normal text-slate-500 print:text-black">Meal Timing</span>
                  </div>
                </th>
                <th className="py-2.5 px-2 w-[10%] font-bengali">
                  <div className="flex flex-col items-center justify-center">
                    <span className="text-xs">মোট দিন</span>
                    <span className="text-[9px] font-normal text-slate-500 print:text-black">Duration</span>
                  </div>
                </th>
              </tr>
            </thead>

            <tbody>
              {slip.medicines.map((med, idx) => {
                const mealInfo = getMealTimingLabel(med.mealTiming);
                const isCurrentAudioMed =
                  currentStepIndex >= 0 &&
                  audioSteps[currentStepIndex]?.medicineIndex === idx;

                return (
                  <tr
                    key={med.id}
                    className={`border-b border-slate-900 print:border-black transition-colors ${
                      isCurrentAudioMed ? 'bg-teal-50 ring-2 ring-teal-600' : 'hover:bg-slate-50/50'
                    }`}
                  >
                    {/* Medicine Name & Details */}
                    <td className="py-3 px-3 border-r border-slate-900 print:border-black align-top">
                      <div className="flex items-start gap-1.5">
                        <span className="text-xs font-bold text-slate-900 print:text-black font-bengali">
                          {toBengaliNumber(idx + 1)}.
                        </span>
                        <div>
                          <div className="text-sm font-bold text-slate-900 print:text-black leading-snug">
                            {med.name}
                          </div>
                          <div className="text-[11px] text-slate-600 print:text-black font-medium mt-0.5 font-bengali">
                            ধরন: {getFormNameBnOnly(med.form)} ({med.doseAmount} {med.doseUnit})
                          </div>
                          {med.warnings.length > 0 && (
                            <div className="mt-1 text-[10px] text-slate-800 print:text-black font-bengali space-y-0.5">
                              {med.warnings.map((w, wi) => (
                                <div key={wi} className="flex items-center gap-1">
                                  <span>⚠️</span>
                                  <span>{w}</span>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>

                    {/* Morning Slot */}
                    <td className="py-1 px-1 border-r border-slate-900 print:border-black text-center align-middle">
                      <DoseVisualSlot
                        active={med.slots.morning}
                        form={med.form}
                        doseAmount={med.doseAmount}
                      />
                    </td>

                    {/* Noon Slot */}
                    <td className="py-1 px-1 border-r border-slate-900 print:border-black text-center align-middle">
                      <DoseVisualSlot
                        active={med.slots.afternoon}
                        form={med.form}
                        doseAmount={med.doseAmount}
                      />
                    </td>

                    {/* Evening Slot */}
                    <td className="py-1 px-1 border-r border-slate-900 print:border-black text-center align-middle">
                      <DoseVisualSlot
                        active={med.slots.evening}
                        form={med.form}
                        doseAmount={med.doseAmount}
                      />
                    </td>

                    {/* Night Slot */}
                    <td className="py-1 px-1 border-r border-slate-900 print:border-black text-center align-middle">
                      <DoseVisualSlot
                        active={med.slots.night}
                        form={med.form}
                        doseAmount={med.doseAmount}
                      />
                    </td>

                    {/* Meal Timing */}
                    <td className="py-2 px-2 border-r border-slate-900 print:border-black text-center align-middle">
                      <div className="flex flex-col items-center justify-center gap-1">
                        <MealIcon timing={med.mealTiming} className="w-5 h-5 text-slate-800 print:text-black" />
                        <span className="text-xs font-bold text-slate-900 print:text-black font-bengali leading-tight">
                          {mealInfo.bn}
                        </span>
                        <span className="text-[10px] text-slate-500 print:text-black font-mono">
                          {mealInfo.en}
                        </span>
                      </div>
                    </td>

                    {/* Total Duration */}
                    <td className="py-2 px-2 text-center align-middle">
                      <div className="text-base font-extrabold text-slate-900 print:text-black font-bengali">
                        {toBengaliNumber(med.durationDays)} দিন
                      </div>
                      <span className="text-[10px] text-slate-500 print:text-black font-mono">
                        {med.durationDays} days
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Slip Visual Legend & Quick Instructions */}
        <div className="mt-4 pt-3 border-t border-slate-300 print:border-black grid grid-cols-2 md:grid-cols-4 gap-2 text-[11px] text-slate-700 print:text-black">
          <div className="flex items-center gap-1.5 font-bengali">
            <span className="w-3.5 h-3.5 rounded-full border border-black inline-block" />
            <span>পূর্ণ ট্যাবলেট = ১টি</span>
          </div>
          <div className="flex items-center gap-1.5 font-bengali">
            <span className="w-3.5 h-3.5 rounded-l-full border border-black inline-block" />
            <span>অর্ধেক ট্যাবলেট = ১/২টি</span>
          </div>
          <div className="flex items-center gap-1.5 font-bengali">
            <span>🥄</span>
            <span>চামচ = মাপক চামচ ব্যবহার করুন</span>
          </div>
          <div className="flex items-center gap-1.5 font-bengali">
            <span>💧</span>
            <span>জল = পর্যাপ্ত জল পান করুন</span>
          </div>
        </div>

        {/* Mandatory Legal & Clinical Disclaimer */}
        <div className="mt-4 pt-3 border-t-2 border-slate-900 print:border-black text-center">
          <p className="text-xs font-bold text-slate-900 print:text-black font-bengali">
            শুধুমাত্র নির্দেশিকা বোঝার সহায়তা — চিকিৎসকের মূল প্রেসক্রিপশন অনুসরণ করুন।
          </p>
          <p className="text-[10px] text-slate-600 print:text-black mt-0.5">
            (Comprehension aid only — follow original prescription. Illustrative demo data. Non-diagnostic tool.)
          </p>
        </div>

        {/* Verification Signatures Box */}
        <div className="mt-6 pt-4 border-t border-slate-300 print:border-black flex items-center justify-between text-xs text-slate-700 print:text-black">
          <div>
            <div className="font-semibold font-bengali">ফার্মাসিস্টের স্বাক্ষর ও সীল:</div>
            <div className="text-[10px] text-slate-500 print:text-black">Pharmacist Dispensed & Verified</div>
          </div>
          <div className="text-right">
            <div className="font-semibold font-bengali">রোগী/অভিভাবকের সম্মতি:</div>
            <div className="text-[10px] text-slate-500 print:text-black">Patient/Caregiver Comprehension Confirmed</div>
          </div>
        </div>
      </div>

      {/* Edit or Re-enter Button */}
      <div className="flex items-center justify-center gap-4 no-print pt-2">
        <button
          onClick={onEditSlip}
          className="text-xs font-semibold text-slate-600 hover:text-slate-900 underline"
        >
          ← তথ্যে পরিবর্তন আনুন (Edit Prescription Inputs)
        </button>
      </div>
    </div>
  );
};
