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
  ClipPlaybackStatus,
  EXPECTED_AUDIO_CLIPS,
  playSingleClipWithFallback,
  probeAvailableAudioClips,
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
  CheckCircle2,
  FileAudio,
  X,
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
  const [clipStatuses, setClipStatuses] = useState<ClipPlaybackStatus[]>([]);
  const [sequenceFinished, setSequenceFinished] = useState<boolean>(false);

  // 16-clip audit modal state
  const [showAuditModal, setShowAuditModal] = useState<boolean>(false);
  const [clipAvailability, setClipAvailability] = useState<Record<string, boolean>>({});
  const [auditTestStatus, setAuditTestStatus] = useState<
    Record<string, 'idle' | 'playing' | 'played' | 'fallback'>
  >({});

  const abortControllerRef = useRef<AbortController | null>(null);
  const auditAbortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    setAudioSteps(generateAudioGuideSteps(slip.medicines));
  }, [slip]);

  // Probe available ./audio/*.mp3 clips on mount
  useEffect(() => {
    let active = true;
    void probeAvailableAudioClips().then((res) => {
      if (active) setClipAvailability(res);
    });
    return () => {
      active = false;
    };
  }, []);

  const stopPlayback = () => {
    setIsPlayingAudio(false);
    if (abortControllerRef.current) abortControllerRef.current.abort();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  };

  useEffect(() => {
    return () => {
      stopPlayback();
      if (auditAbortRef.current) auditAbortRef.current.abort();
    };
  }, []);

  const playSequenceFrom = async (startIdx: number, singleOnly = false) => {
    const steps = audioSteps;
    if (steps.length === 0) return;

    stopPlayback();
    setSequenceFinished(false);
    setIsPlayingAudio(true);

    const controller = new AbortController();
    abortControllerRef.current = controller;

    const endIdx = singleOnly ? startIdx + 1 : steps.length;

    for (let idx = startIdx; idx < endIdx; idx++) {
      if (controller.signal.aborted) break;

      const step = steps[idx];
      setCurrentStepIndex(idx);
      setActiveTokenIndex(0);
      setClipStatuses(step.clipFiles.map(() => 'queued'));
      playChime(523.25, 'sine', 0.12);

      // Brief pause on medicine title token (token 0)
      await new Promise<void>((resolve) => {
        const timer = setTimeout(resolve, 450);
        controller.signal.addEventListener(
          'abort',
          () => {
            clearTimeout(timer);
            resolve();
          },
          { once: true }
        );
      });

      for (let cIdx = 0; cIdx < step.clipFiles.length; cIdx++) {
        if (controller.signal.aborted) break;

        const filename = step.clipFiles[cIdx];
        const tokenLabel = step.tokensBn[cIdx + 1] || filename;

        setActiveTokenIndex(cIdx + 1);
        setClipStatuses((prev) =>
          prev.map((st, i) => (i === cIdx ? 'playing' : st))
        );

        const outcome = await playSingleClipWithFallback(
          filename,
          tokenLabel,
          controller.signal
        );

        if (controller.signal.aborted) break;

        setClipStatuses((prev) =>
          prev.map((st, i) => (i === cIdx ? outcome : st))
        );
      }

      if (!controller.signal.aborted) {
        // Highlight trailing duration token briefly
        setActiveTokenIndex(step.tokensBn.length - 1);
        await new Promise<void>((resolve) => {
          const timer = setTimeout(resolve, 450);
          controller.signal.addEventListener(
            'abort',
            () => {
              clearTimeout(timer);
              resolve();
            },
            { once: true }
          );
        });
      }
    }

    if (!controller.signal.aborted) {
      setIsPlayingAudio(false);
      setSequenceFinished(true);
    }
  };

  const handlePlayFull = () => {
    if (isPlayingAudio) {
      stopPlayback();
      setCurrentStepIndex(-1);
      setActiveTokenIndex(-1);
      setClipStatuses([]);
    } else {
      void playSequenceFrom(0, false);
    }
  };

  const handlePlaySingleMedicine = (medIndex: number) => {
    if (isPlayingAudio && currentStepIndex === medIndex) {
      stopPlayback();
      setCurrentStepIndex(-1);
      setActiveTokenIndex(-1);
      setClipStatuses([]);
    } else {
      void playSequenceFrom(medIndex, true);
    }
  };

  const handleTestAuditClip = async (clipId: string, filename: string, labelBn: string) => {
    if (auditAbortRef.current) auditAbortRef.current.abort();
    const controller = new AbortController();
    auditAbortRef.current = controller;

    setAuditTestStatus((prev) => ({ ...prev, [clipId]: 'playing' }));
    const outcome = await playSingleClipWithFallback(filename, labelBn, controller.signal);

    if (!controller.signal.aborted) {
      setAuditTestStatus((prev) => ({ ...prev, [clipId]: outcome }));
      if (outcome === 'played') {
        setClipAvailability((prev) => ({ ...prev, [clipId]: true }));
      }
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const isVerified = slip.teachBackStatus === 'verified';
  const currentStep = currentStepIndex >= 0 ? audioSteps[currentStepIndex] : null;
  const availableCount = Object.values(clipAvailability).filter(Boolean).length;
  const hasAnyFallback = clipStatuses.includes('fallback');

  const overallPlaybackBadge = isPlayingAudio
    ? hasAnyFallback
      ? 'Missing file — using visual/speech fallback'
      : 'Playing'
    : sequenceFinished
    ? hasAnyFallback
      ? 'Missing file — using visual/speech fallback'
      : 'Played'
    : 'Ready';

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
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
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
            {/* Compact Recorded Audio Clips (16/16) Audit Badge */}
            <button
              type="button"
              onClick={() => setShowAuditModal(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md text-xs font-bold bg-white text-[#0B2545] border border-[#CBD5E1] hover:bg-slate-50 transition-colors cursor-pointer"
              title="Inspect and test all 16 recorded Bengali voice clips"
            >
              <FileAudio className="w-4 h-4 text-[#0F766E]" />
              <span>
                Recorded Audio Clips ({availableCount}/{EXPECTED_AUDIO_CLIPS.length})
              </span>
            </button>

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
                  <span>Play Bengali Audio (Full Schedule)</span>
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

      {/* Live Bengali Audio Player & Clip Sequence Proof Panel */}
      {currentStep && (
        <div className="bg-[#0B2545] text-white border border-[#071A33] rounded-lg p-4 space-y-3 no-print">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="text-xs font-bold uppercase tracking-wider text-teal-300">
                Modular Bengali Voice Playback
              </span>
              <span
                className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                  overallPlaybackBadge === 'Playing'
                    ? 'bg-[#0F766E] text-white'
                    : overallPlaybackBadge === 'Played'
                    ? 'bg-[#15803D] text-white'
                    : 'bg-[#B45309] text-white'
                }`}
              >
                Status: {overallPlaybackBadge}
              </span>
            </div>

            <button
              type="button"
              onClick={() => {
                stopPlayback();
                setCurrentStepIndex(-1);
                setActiveTokenIndex(-1);
                setClipStatuses([]);
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#071A33] hover:bg-slate-800 text-xs text-slate-200 cursor-pointer"
            >
              <VolumeX className="w-3.5 h-3.5" />
              <span>Close Player</span>
            </button>
          </div>

          {/* Active Bengali Phrase Highlighting */}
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

          {/* Exact Clip Sequence with Live Per-Clip Status */}
          <div className="pt-2 border-t border-slate-700/80 space-y-1.5">
            <div className="text-[11px] font-semibold text-slate-300">
              Active Clip Sequence ({currentStep.clipFiles.join(' • ')}):
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {currentStep.clipFiles.map((file, cIdx) => {
                const status = clipStatuses[cIdx] || 'queued';
                const statusLabel =
                  status === 'playing'
                    ? 'Playing'
                    : status === 'played'
                    ? 'Played'
                    : status === 'fallback'
                    ? 'Missing file — using visual/speech fallback'
                    : 'Queued';
                return (
                  <div
                    key={`${file}-${cIdx}`}
                    className={`inline-flex items-center gap-1.5 px-2 py-1 rounded text-[11px] font-mono border ${
                      status === 'playing'
                        ? 'bg-[#0F766E] border-teal-300 text-white font-bold'
                        : status === 'played'
                        ? 'bg-[#15803D]/30 border-[#86EFAC]/60 text-emerald-200'
                        : status === 'fallback'
                        ? 'bg-[#B45309]/40 border-[#FCD34D]/70 text-amber-200'
                        : 'bg-[#071A33] border-slate-700 text-slate-400'
                    }`}
                  >
                    <span>{file}</span>
                    <span className="font-sans text-[10px] opacity-90">({statusLabel})</span>
                  </div>
                );
              })}
            </div>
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

                    <td className="py-1 px-1 border-r border-[#0B2545] print:border-black text-center align-middle">
                      <DoseVisualSlot
                        active={med.slots.morning}
                        form={med.form}
                        doseAmount={med.doseAmount}
                      />
                    </td>

                    <td className="py-1 px-1 border-r border-[#0B2545] print:border-black text-center align-middle">
                      <DoseVisualSlot
                        active={med.slots.afternoon}
                        form={med.form}
                        doseAmount={med.doseAmount}
                      />
                    </td>

                    <td className="py-1 px-1 border-r border-[#0B2545] print:border-black text-center align-middle">
                      <DoseVisualSlot
                        active={med.slots.evening}
                        form={med.form}
                        doseAmount={med.doseAmount}
                      />
                    </td>

                    <td className="py-1 px-1 border-r border-[#0B2545] print:border-black text-center align-middle">
                      <DoseVisualSlot
                        active={med.slots.night}
                        form={med.form}
                        doseAmount={med.doseAmount}
                      />
                    </td>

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

      {/* Recorded Audio Clips (16/16) Audit Modal */}
      {showAuditModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 no-print">
          <div className="bg-white border border-[#CBD5E1] rounded-lg max-w-3xl w-full max-h-[85vh] flex flex-col shadow-xl">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 bg-[#0B2545] text-white rounded-t-lg">
              <div>
                <h3 className="text-base font-bold">
                  Recorded Audio Clips ({availableCount}/{EXPECTED_AUDIO_CLIPS.length})
                </h3>
                <p className="text-xs text-slate-300 mt-0.5">
                  Direct audit & playback verification for modular Bengali clips resolved via ./audio/*.mp3
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (auditAbortRef.current) auditAbortRef.current.abort();
                  setShowAuditModal(false);
                }}
                className="p-1.5 rounded hover:bg-[#071A33] text-slate-200 cursor-pointer"
                aria-label="Close audio clips audit modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="overflow-y-auto p-5">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-[#CBD5E1] bg-slate-50 text-[#0B2545] font-bold">
                    <th className="py-2 px-3">Clip ID & File</th>
                    <th className="py-2 px-3">Bengali Script</th>
                    <th className="py-2 px-3">English Meaning</th>
                    <th className="py-2 px-3">Status</th>
                    <th className="py-2 px-3 text-right">Audit</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {EXPECTED_AUDIO_CLIPS.map((clip) => {
                    const isAvailable = clipAvailability[clip.id];
                    const testState = auditTestStatus[clip.id] || 'idle';

                    return (
                      <tr key={clip.id} className="hover:bg-slate-50">
                        <td className="py-2 px-3 font-mono font-semibold text-[#0B2545]">
                          {clip.filename}
                        </td>
                        <td className="py-2 px-3 font-bengali font-bold text-sm text-slate-900">
                          {clip.labelBn}
                        </td>
                        <td className="py-2 px-3 text-slate-600">{clip.meaningEn}</td>
                        <td className="py-2 px-3">
                          {testState === 'playing' ? (
                            <span className="font-bold text-[#0F766E]">Playing...</span>
                          ) : testState === 'played' ? (
                            <span className="inline-flex items-center gap-1 font-bold text-[#15803D]">
                              <CheckCircle2 className="w-3.5 h-3.5" /> Played
                            </span>
                          ) : testState === 'fallback' ? (
                            <span className="font-semibold text-[#B45309]">
                              Missing file — using visual/speech fallback
                            </span>
                          ) : isAvailable ? (
                            <span className="font-semibold text-[#15803D]">Ready (MP3)</span>
                          ) : (
                            <span className="font-semibold text-[#B45309]">Missing / Fallback</span>
                          )}
                        </td>
                        <td className="py-2 px-3 text-right">
                          <button
                            type="button"
                            onClick={() =>
                              void handleTestAuditClip(clip.id, clip.filename, clip.labelBn)
                            }
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-[#CBD5E1] bg-white hover:bg-slate-100 text-[#0B2545] font-semibold cursor-pointer"
                          >
                            <Play className="w-3 h-3 text-[#0F766E]" />
                            <span>Test Clip</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
