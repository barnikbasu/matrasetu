import React, { useState, useRef } from 'react';
import { PatientSlip } from '../types/prescription';
import {
  toBengaliNumber,
  getSlotsSummaryBn,
  getMealTimingLabel,
  getDoseDisplayBn,
} from '../utils/bengali';
import { playChime } from '../utils/audioGuide';
import {
  CheckCircle2,
  ShieldCheck,
  Clock,
  Utensils,
  CalendarCheck,
  ArrowRight,
  RotateCcw,
} from 'lucide-react';

interface TeachBackModeProps {
  slip: PatientSlip;
  onCompleteTeachBack: (passedFirstTry: boolean, reExplanationCount: number) => void;
  onExitToSlip: () => void;
}

type CheckResult = 'pending' | 'first_try' | 're_explained';

export const TeachBackMode: React.FC<TeachBackModeProps> = ({
  slip,
  onCompleteTeachBack,
  onExitToSlip,
}) => {
  const [timingCheck, setTimingCheck] = useState<CheckResult>('pending');
  const [doseMealCheck, setDoseMealCheck] = useState<CheckResult>('pending');
  const [durationCheck, setDurationCheck] = useState<CheckResult>('pending');
  const recordedRef = useRef<boolean>(slip.teachBackStatus === 'verified');

  const evaluateCompletion = (
    c1: CheckResult,
    c2: CheckResult,
    c3: CheckResult
  ) => {
    if (c1 !== 'pending' && c2 !== 'pending' && c3 !== 'pending') {
      const reExpCount = [c1, c2, c3].filter((c) => c === 're_explained').length;
      const passedFirstTry = reExpCount === 0;
      if (!recordedRef.current) {
        recordedRef.current = true;
        onCompleteTeachBack(passedFirstTry, reExpCount);
      }
      playChime(880, 'sine', 0.25);
    }
  };

  const handleSelect = (
    step: 1 | 2 | 3,
    result: 'first_try' | 're_explained'
  ) => {
    playChime(result === 'first_try' ? 659.25 : 493.88, 'sine', 0.16);
    const next1 = step === 1 ? result : timingCheck;
    const next2 = step === 2 ? result : doseMealCheck;
    const next3 = step === 3 ? result : durationCheck;

    if (step === 1) setTimingCheck(result);
    if (step === 2) setDoseMealCheck(result);
    if (step === 3) setDurationCheck(result);

    evaluateCompletion(next1, next2, next3);
  };

  const handleReset = () => {
    setTimingCheck('pending');
    setDoseMealCheck('pending');
    setDurationCheck('pending');
  };

  const allResolved =
    timingCheck !== 'pending' &&
    doseMealCheck !== 'pending' &&
    durationCheck !== 'pending';
  const resolvedCount = [timingCheck, doseMealCheck, durationCheck].filter(
    (c) => c !== 'pending'
  ).length;

  const renderCheckCard = (
    stepNumber: 1 | 2 | 3,
    titleBn: string,
    titleEn: string,
    promptBn: string,
    icon: React.ReactNode,
    hints: React.ReactNode,
    status: CheckResult
  ) => {
    const isFirst = status === 'first_try';
    const isReExplained = status === 're_explained';
    const isDone = status !== 'pending';

    return (
      <div
        className={`bg-white rounded-lg border p-5 space-y-4 transition-colors ${
          isFirst
            ? 'border-[#86EFAC] bg-[#F0FDF4]/30'
            : isReExplained
            ? 'border-[#86EFAC] bg-[#FFFBEB]/30'
            : 'border-[#CBD5E1]'
        }`}
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-md bg-[#0B2545] text-white flex items-center justify-center shrink-0">
              {icon}
            </div>
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-[#0F766E]">
                Check {stepNumber} of 3 · {titleBn} ({titleEn})
              </div>
              <h3 className="text-base font-bold text-[#0B2545] font-bengali mt-0.5">
                "{promptBn}"
              </h3>
            </div>
          </div>

          {isDone && (
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-bold border ${
                isFirst
                  ? 'bg-[#F0FDF4] border-[#86EFAC] text-[#15803D]'
                  : 'bg-[#F0FDF4] border-[#86EFAC] text-[#15803D]'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              {isFirst ? 'First Try Pass' : 'Resolved after Re-explanation'}
            </span>
          )}
        </div>

        {/* Pharmacist Hint Box */}
        <div className="bg-slate-50 border border-[#CBD5E1] rounded-md p-3.5">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
            Pharmacist Hint — Expected Bengali Answer:
          </div>
          <div className="space-y-1 text-sm text-slate-900 font-bengali">
            {hints}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <button
            type="button"
            onClick={() => handleSelect(stepNumber, 'first_try')}
            className={`px-4 py-2.5 rounded-md border text-xs font-bold transition-colors cursor-pointer ${
              isFirst
                ? 'bg-[#15803D] border-[#15803D] text-white'
                : 'bg-[#F0FDF4] border-[#86EFAC] text-[#15803D] hover:bg-green-100'
            }`}
          >
            Understood on First Try (প্রথমবারেই বুঝেছেন)
          </button>

          <button
            type="button"
            onClick={() => handleSelect(stepNumber, 're_explained')}
            className={`px-4 py-2.5 rounded-md border text-xs font-bold transition-colors cursor-pointer ${
              isReExplained
                ? 'bg-[#15803D] border-[#15803D] text-white'
                : 'bg-[#FFFBEB] border-[#FCD34D] text-[#B45309] hover:bg-amber-100'
            }`}
          >
            Needed Re-explanation → Now Understood (আবার বোঝানোর পর বুঝেছেন)
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Institutional Teach-Back Banner */}
      <section className="bg-[#0B2545] text-white rounded-lg p-5 border border-[#071A33]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <ShieldCheck className="w-8 h-8 text-teal-300 shrink-0 mt-0.5" />
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-teal-300">
                Pharmacy Practice Regulations 2015 · Reg. 9.1(d) Counselling Verification
              </div>
              <h2 className="text-xl font-bold mt-0.5">
                3-Step Patient Teach-Back Check{' '}
                <span className="font-bengali text-teal-200">(রোগীর বোধগম্যতা যাচাই)</span>
              </h2>
            </div>
          </div>

          <div className="text-right shrink-0">
            <div className="text-xs font-mono text-slate-300">Slip: {slip.slipNumber}</div>
            <div className="text-sm font-bold text-teal-300 tabular-nums mt-0.5">
              {resolvedCount} / 3 Checks Resolved
            </div>
          </div>
        </div>
      </section>

      {/* 3 Concrete Verification Prompts */}
      <div className="space-y-4">
        {renderCheckCard(
          1,
          'সময় যাচাই',
          'Timing Check',
          'রোগীকে জিজ্ঞাসা করুন: প্রতিটি ওষুধ দিনে কখন কখন খাবেন?',
          <Clock className="w-5 h-5" />,
          slip.medicines.map((m, i) => (
            <div key={m.id}>
              <strong>{toBengaliNumber(i + 1)}. {m.nameBn || m.name}:</strong>{' '}
              {getSlotsSummaryBn(m.slots)}
            </div>
          )),
          timingCheck
        )}

        {renderCheckCard(
          2,
          'মাত্রা ও খাবার নিয়ম',
          'Dose & Meal Check',
          'একবারে কতটা ওষুধ খাবেন, আর খাওয়ার আগে না পরে?',
          <Utensils className="w-5 h-5" />,
          slip.medicines.map((m, i) => (
            <div key={m.id}>
              <strong>{toBengaliNumber(i + 1)}. {m.nameBn || m.name}:</strong>{' '}
              {getDoseDisplayBn(m.doseAmount, m.form)} — {getMealTimingLabel(m.mealTiming).bn}
            </div>
          )),
          doseMealCheck
        )}

        {renderCheckCard(
          3,
          'মোট সময়কাল',
          'Duration Check',
          'মোট কত দিন এই ওষুধগুলো খেতে হবে?',
          <CalendarCheck className="w-5 h-5" />,
          slip.medicines.map((m, i) => (
            <div key={m.id}>
              <strong>{toBengaliNumber(i + 1)}. {m.nameBn || m.name}:</strong>{' '}
              মোট {toBengaliNumber(m.durationDays)} দিন
              {m.warnings.length > 0 ? ` (${m.warnings[0]})` : ''}
            </div>
          )),
          durationCheck
        )}
      </div>

      {/* Completion Seal & Return Action */}
      {allResolved ? (
        <section className="bg-[#F0FDF4] border-2 border-[#15803D] rounded-lg p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <ShieldCheck className="w-7 h-7 text-[#15803D] shrink-0 mt-0.5" />
            <div>
              <h3 className="text-base font-bold text-[#15803D]">
                Teach-Back Verified Seal Unlocked (যাচাইকৃত ও রোগীকে বোঝানো হয়েছে)
              </h3>
              <p className="text-xs text-slate-700 mt-0.5">
                Anonymous session metrics have been recorded locally. Return to the Bengali Slip to print the verified A5 copy.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md text-xs font-semibold bg-white border border-[#CBD5E1] text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Re-run</span>
            </button>
            <button
              type="button"
              onClick={onExitToSlip}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-md text-xs font-bold bg-[#0B2545] hover:bg-[#071A33] text-white cursor-pointer"
            >
              <span>Return to Verified Slip & Print</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </section>
      ) : (
        <div className="flex items-center justify-between pt-2">
          <button
            type="button"
            onClick={onExitToSlip}
            className="text-xs font-semibold text-[#0B2545] hover:underline cursor-pointer"
          >
            ← Back to Bengali Slip
          </button>
          <span className="text-xs text-slate-500">
            Resolve all 3 checks above to unlock the Teach-Back Verified seal.
          </span>
        </div>
      )}
    </div>
  );
};
