import React, { useState } from 'react';
import { PatientSlip } from '../types/prescription';
import { toBengaliNumber, getSlotsSummaryBn, getMealTimingLabel, getDoseDisplayBn } from '../utils/bengali';
import { playChime } from '../utils/audioGuide';
import {
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  RotateCcw,
  Clock,
  Utensils,
  CalendarCheck,
  ArrowRight,
  Printer,
  Sparkles,
} from 'lucide-react';

interface TeachBackModeProps {
  slip: PatientSlip;
  onCompleteTeachBack: (passedFirstTry: boolean) => void;
  onExit: () => void;
}

type CheckStatus = 'pending' | 'understood' | 're_explained';

export const TeachBackMode: React.FC<TeachBackModeProps> = ({
  slip,
  onCompleteTeachBack,
  onExit,
}) => {
  // Check 1: Timing slots
  const [check1, setCheck1] = useState<CheckStatus>('pending');
  // Check 2: Dose & Meal timing
  const [check2, setCheck2] = useState<CheckStatus>('pending');
  // Check 3: Duration & course completion
  const [check3, setCheck3] = useState<CheckStatus>('pending');

  const [activeStep, setActiveStep] = useState<number>(1);
  const [isCompleted, setIsCompleted] = useState<boolean>(false);

  // Compute summary for patient expected answers
  const primaryMed = slip.medicines[0];
  const timingSummary = slip.medicines
    .map((m) => `${m.name}: ${getSlotsSummaryBn(m.slots)}`)
    .join('; ');

  const mealSummary = slip.medicines
    .map((m) => `${m.name}: প্রতিবারে ${getDoseDisplayBn(m.doseAmount, m.form)} (${getMealTimingLabel(m.mealTiming).bn})`)
    .join('; ');

  const durationSummary = slip.medicines
    .map((m) => `${m.name}: টানা ${toBengaliNumber(m.durationDays)} দিন`)
    .join('; ');

  const handleSelectStatus = (step: number, status: 'understood' | 're_explained') => {
    playChime(status === 'understood' ? 659.25 : 440, 'sine', 0.2);

    if (step === 1) {
      setCheck1(status);
      setActiveStep(2);
    } else if (step === 2) {
      setCheck2(status);
      setActiveStep(3);
    } else if (step === 3) {
      setCheck3(status);
      // All done!
      const firstTry =
        check1 === 'understood' && check2 === 'understood' && status === 'understood';
      setIsCompleted(true);
      playChime(880, 'sine', 0.35);
      onCompleteTeachBack(firstTry);
    }
  };

  const handleReset = () => {
    setCheck1('pending');
    setCheck2('pending');
    setCheck3('pending');
    setActiveStep(1);
    setIsCompleted(false);
  };

  const allAnswered = check1 !== 'pending' && check2 !== 'pending' && check3 !== 'pending';

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header Banner */}
      <div className="bg-teal-900 text-white rounded-2xl p-6 shadow-md">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-teal-800 border border-teal-700 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-7 h-7 text-teal-300" />
            </div>
            <div>
              <div className="inline-block text-[11px] font-semibold text-teal-300 uppercase tracking-wider mb-0.5">
                ফার্মাসিস্ট-রোগী সরাসরি মিথস্ক্রিয়া (Teach-Back Protocol)
              </div>
              <h2 className="text-xl font-bold font-bengali">
                টিচ-ব্যাক যাচাই মোড (Teach-Back Verification)
              </h2>
            </div>
          </div>

          <div className="text-right">
            <span className="text-xs font-mono bg-teal-800/80 px-2.5 py-1 rounded-md text-teal-200">
              স্লিপ: {slip.slipNumber}
            </span>
          </div>
        </div>

        <p className="mt-4 text-xs text-teal-100/90 leading-relaxed">
          ওষুধ হস্তান্তরের আগে রোগীকে ৩টি সহজ প্রশ্ন করুন এবং নিজের ভাষায় উত্তর দিতে বলুন।
          রোগী সঠিকভাবে বোঝায় সন্তুষ্ট হলে তবেই স্লিপ হস্তান্তর করুন।
        </p>

        {/* 3 Steps Indicator */}
        <div className="grid grid-cols-3 gap-2 mt-5">
          <div
            className={`p-2.5 rounded-lg border text-center transition-all ${
              check1 !== 'pending'
                ? 'bg-teal-800/90 border-teal-500 text-teal-100'
                : activeStep === 1
                ? 'bg-white text-teal-950 font-bold border-white'
                : 'bg-teal-950/40 border-teal-800 text-teal-400'
            }`}
          >
            <div className="text-xs font-semibold">ধাপ ১: সময়সূচি</div>
            <div className="text-[10px] mt-0.5">
              {check1 === 'understood' ? '✓ বুঝেছেন' : check1 === 're_explained' ? '⚠️ পুনঃবোঝানো' : 'চলমান'}
            </div>
          </div>

          <div
            className={`p-2.5 rounded-lg border text-center transition-all ${
              check2 !== 'pending'
                ? 'bg-teal-800/90 border-teal-500 text-teal-100'
                : activeStep === 2
                ? 'bg-white text-teal-950 font-bold border-white'
                : 'bg-teal-950/40 border-teal-800 text-teal-400'
            }`}
          >
            <div className="text-xs font-semibold">ধাপ ২: মাত্রা ও খাবার</div>
            <div className="text-[10px] mt-0.5">
              {check2 === 'understood' ? '✓ বুঝেছেন' : check2 === 're_explained' ? '⚠️ পুনঃবোঝানো' : 'চলমান'}
            </div>
          </div>

          <div
            className={`p-2.5 rounded-lg border text-center transition-all ${
              check3 !== 'pending'
                ? 'bg-teal-800/90 border-teal-500 text-teal-100'
                : activeStep === 3
                ? 'bg-white text-teal-950 font-bold border-white'
                : 'bg-teal-950/40 border-teal-800 text-teal-400'
            }`}
          >
            <div className="text-xs font-semibold">ধাপ ৩: মোট মেয়াদ</div>
            <div className="text-[10px] mt-0.5">
              {check3 === 'understood' ? '✓ বুঝেছেন' : check3 === 're_explained' ? '⚠️ পুনঃবোঝানো' : 'চলমান'}
            </div>
          </div>
        </div>
      </div>

      {/* Main Verification Card */}
      {!isCompleted ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-6">
          {/* Active Step 1 */}
          {activeStep === 1 && (
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center shrink-0 border border-amber-200">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[11px] font-bold text-amber-800 uppercase tracking-wider">
                    যাচাই পরীক্ষা ১ / ৩
                  </span>
                  <h3 className="text-base font-bold text-slate-900 font-bengali">
                    রোগীকে জিজ্ঞাসা করুন: "ওষুধগুলো আপনি সারাদিনে কখন কখন খাবেন?"
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5 font-mono">
                    Ask: "At what times of the day will you take these medicines?"
                  </p>
                </div>
              </div>

              {/* Expected Answer Box */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
                <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                  রোগীর প্রত্যাশিত সঠিক উত্তর (Expected Patient Response):
                </div>
                <div className="text-sm font-semibold text-slate-800 font-bengali space-y-1">
                  {slip.medicines.map((m, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <span className="w-4 h-4 rounded-full bg-slate-200 text-slate-700 text-[10px] flex items-center justify-center font-bold">
                        {toBengaliNumber(i + 1)}
                      </span>
                      <span>{m.name}: <strong>{getSlotsSummaryBn(m.slots)}</strong></span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Pharmacist Action Buttons */}
              <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  onClick={() => handleSelectStatus(1, 'understood')}
                  className="p-3.5 rounded-xl border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 font-semibold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>সঠিকভাবে বুঝেছেন (Understood - First Pass)</span>
                </button>

                <button
                  onClick={() => handleSelectStatus(1, 're_explained')}
                  className="p-3.5 rounded-xl border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-900 font-semibold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <AlertCircle className="w-4 h-4 text-amber-600" />
                  <span>পুনরায় বুঝিয়ে বলা হলো (Needs Re-explanation)</span>
                </button>
              </div>
            </div>
          )}

          {/* Active Step 2 */}
          {activeStep === 2 && (
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center shrink-0 border border-teal-200">
                  <Utensils className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[11px] font-bold text-teal-800 uppercase tracking-wider">
                    যাচাই পরীক্ষা ২ / ৩
                  </span>
                  <h3 className="text-base font-bold text-slate-900 font-bengali">
                    রোগীকে জিজ্ঞাসা করুন: "প্রতিবারে কতটা করে এবং খাওয়ার আগে না পরে খাবেন?"
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5 font-mono">
                    Ask: "How much dose per intake, and should you take it before or after meals?"
                  </p>
                </div>
              </div>

              {/* Expected Answer Box */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
                <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                  রোগীর প্রত্যাশিত সঠিক উত্তর (Expected Patient Response):
                </div>
                <div className="text-sm font-semibold text-slate-800 font-bengali space-y-1">
                  {slip.medicines.map((m, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <span className="w-4 h-4 rounded-full bg-slate-200 text-slate-700 text-[10px] flex items-center justify-center font-bold">
                        {toBengaliNumber(i + 1)}
                      </span>
                      <span>
                        {m.name}: <strong>{getDoseDisplayBn(m.doseAmount, m.form)}</strong> — {getMealTimingLabel(m.mealTiming).bn}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Pharmacist Action Buttons */}
              <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  onClick={() => handleSelectStatus(2, 'understood')}
                  className="p-3.5 rounded-xl border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 font-semibold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>সঠিকভাবে বুঝেছেন (Understood - First Pass)</span>
                </button>

                <button
                  onClick={() => handleSelectStatus(2, 're_explained')}
                  className="p-3.5 rounded-xl border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-900 font-semibold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <AlertCircle className="w-4 h-4 text-amber-600" />
                  <span>পুনরায় বুঝিয়ে বলা হলো (Needs Re-explanation)</span>
                </button>
              </div>
            </div>
          )}

          {/* Active Step 3 */}
          {activeStep === 3 && (
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center shrink-0 border border-indigo-200">
                  <CalendarCheck className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[11px] font-bold text-indigo-800 uppercase tracking-wider">
                    যাচাই পরীক্ষা ৩ / ৩
                  </span>
                  <h3 className="text-base font-bold text-slate-900 font-bengali">
                    রোগীকে জিজ্ঞাসা করুন: "ওষুধগুলো কতদিন টানা খেতে হবে এবং কেন কোর্স শেষ করা আবশ্যক?"
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5 font-mono">
                    Ask: "For how many days will you take this, and why must you complete the course?"
                  </p>
                </div>
              </div>

              {/* Expected Answer Box */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
                <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                  রোগীর প্রত্যাশিত সঠিক উত্তর (Expected Patient Response):
                </div>
                <div className="text-sm font-semibold text-slate-800 font-bengali space-y-1">
                  {slip.medicines.map((m, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <span className="w-4 h-4 rounded-full bg-slate-200 text-slate-700 text-[10px] flex items-center justify-center font-bold">
                        {toBengaliNumber(i + 1)}
                      </span>
                      <span>
                        {m.name}: মোট <strong>{toBengaliNumber(m.durationDays)} দিন</strong> (সুস্থ লাগলেও কোর্স ছাড়বেন না)
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Pharmacist Action Buttons */}
              <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  onClick={() => handleSelectStatus(3, 'understood')}
                  className="p-3.5 rounded-xl border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 font-semibold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>সঠিকভাবে বুঝেছেন (Understood - First Pass)</span>
                </button>

                <button
                  onClick={() => handleSelectStatus(3, 're_explained')}
                  className="p-3.5 rounded-xl border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-900 font-semibold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <AlertCircle className="w-4 h-4 text-amber-600" />
                  <span>পুনরায় বুঝিয়ে বলা হলো (Needs Re-explanation)</span>
                </button>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Completed Celebration & Unlocked Badge */
        <div className="bg-white border-2 border-emerald-500 rounded-2xl p-6 text-center space-y-5 shadow-sm">
          <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto shadow-inner">
            <ShieldCheck className="w-10 h-10" />
          </div>

          <div className="space-y-1">
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-900 uppercase tracking-wider inline-flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
              টিচ-ব্যাক যাচাই সফল (Teach-Back Protocol Verified)
            </span>
            <h3 className="text-xl font-bold text-slate-900 font-bengali pt-1">
              রোগী সমস্ত সেবনবিধি সঠিকভাবে অনুধাবন করেছেন
            </h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              ক্লিনিকাল যাচাইকরণ সম্পন্ন হয়েছে। স্লিপটিতে "Teach-Back Verified" সিল যুক্ত করা হয়েছে এবং চূড়ান্ত প্রিন্ট আনলক করা হয়েছে।
            </p>
          </div>

          {/* Summary checklist */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 max-w-md mx-auto text-left text-xs space-y-2">
            <div className="flex items-center justify-between">
              <span>১. সেবনের সময়সূচি (Timing):</span>
              <span className="font-semibold text-emerald-700">
                {check1 === 'understood' ? 'বুঝেছেন (১ম চেষ্টা)' : 'পুনঃবোঝানো ও নিশ্চিত'}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span>২. মাত্রা ও খাবার নিয়ম (Dose & Meals):</span>
              <span className="font-semibold text-emerald-700">
                {check2 === 'understood' ? 'বুঝেছেন (১ম চেষ্টা)' : 'পুনঃবোঝানো ও নিশ্চিত'}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span>৩. কোর্সের মেয়াদ (Duration):</span>
              <span className="font-semibold text-emerald-700">
                {check3 === 'understood' ? 'বুঝেছেন (১ম চেষ্টা)' : 'পুনঃবোঝানো ও নিশ্চিত'}
              </span>
            </div>
          </div>

          {/* Exit and Print Action */}
          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            <button
              onClick={onExit}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg text-xs font-semibold bg-emerald-700 hover:bg-emerald-800 text-white transition-colors shadow-xs"
            >
              <span>যাচাইকৃত বাংলা স্লিপে ফিরুন (View Verified Slip)</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>

            <button
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-xs font-medium bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>পুনরায় টেস্ট করুন (Retest)</span>
            </button>
          </div>
        </div>
      )}

      {/* Cancel or Back */}
      <div className="flex items-center justify-center">
        <button
          onClick={onExit}
          className="text-xs text-slate-500 hover:text-slate-800 underline"
        >
          টিচ-ব্যাক স্ক্রিন বন্ধ করে স্লিপে ফিরে যান
        </button>
      </div>
    </div>
  );
};
