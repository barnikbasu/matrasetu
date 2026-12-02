import React from 'react';
import { ShieldAlert, AlertOctagon, Printer, ArrowLeft, Stethoscope, CheckCircle2 } from 'lucide-react';

interface AmbiguousWarningScreenProps {
  reason: string;
  flaggedFields?: string[];
  onBackToEntry: () => void;
}

export const AmbiguousWarningScreen: React.FC<AmbiguousWarningScreenProps> = ({
  reason,
  flaggedFields = [
    'Frequency/Timing (কখন সেব্য: অস্পষ্ট বা কাটাকুটি)',
    'Meal Timing (খাওয়ার আগে না পরে: নির্দেশিত নয়)',
    'Total Duration (কতদিন চলবে: মেয়াদ উল্লেখ নেই)',
  ],
  onBackToEntry,
}) => {
  const handlePrintClarificationMemo = () => {
    window.print();
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Top Banner Alert */}
      <div className="bg-rose-50 border-2 border-rose-500 rounded-2xl p-6 text-slate-900 shadow-sm print:border-black print:bg-white">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-rose-600 text-white flex items-center justify-center shrink-0 shadow-xs print:border print:border-black print:bg-white print:text-black">
            <AlertOctagon className="w-7 h-7" />
          </div>

          <div className="space-y-1">
            <div className="inline-block px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-200 text-rose-900 uppercase tracking-wide print:border print:border-black">
              হার্ড সেফটি ব্লক (Hard Safety Guardrail Active)
            </div>
            <h2 className="text-xl font-bold text-rose-900 print:text-black font-bengali">
              প্রেসক্রিপশনে অস্পষ্টতা ও নিরাপত্তা ঝুঁকি: চিকিৎসকের কাছে ফেরত পাঠানো হয়েছে
            </h2>
            <p className="text-sm text-slate-700 print:text-black">
              Return to Prescriber for Clarification — MatraSetu Refuses Speculative Compilation
            </p>
          </div>
        </div>

        {/* Reason Box */}
        <div className="mt-5 p-4 bg-white border border-rose-200 rounded-xl print:border-black">
          <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
            সনাক্তকৃত বিপদের বিবরণ (Identified Clinical Ambiguity):
          </h4>
          <p className="text-sm font-medium text-rose-950 print:text-black leading-relaxed font-bengali">
            {reason}
          </p>
        </div>

        {/* Flagged Fields Checklist */}
        <div className="mt-4 space-y-2">
          <h4 className="text-xs font-semibold text-slate-700 uppercase tracking-wider">
            চিকিৎসকের নিকট থেকে যা যা নিশ্চিত হওয়া আবশ্যক (Required Clarifications):
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {flaggedFields.map((field, idx) => (
              <div
                key={idx}
                className="flex items-center gap-2 text-xs text-rose-900 bg-rose-100/60 p-2.5 rounded-lg border border-rose-200 print:bg-white print:border-black print:text-black"
              >
                <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0 print:text-black" />
                <span className="font-medium">{field}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Strict Medical Ethics Callout */}
        <div className="mt-5 p-3.5 bg-slate-100 rounded-lg text-xs text-slate-600 space-y-1 print:bg-white print:border print:border-black print:text-black">
          <p className="font-semibold text-slate-800">মাত্রাসেতু নীতিগত অবস্থান (Ethical Invariant):</p>
          <p>
            হাতের লেখা অনুমান করে বা অস্পষ্ট মাত্রায় কোনো ওষুধ ডিজিটাল স্লিপে অন্তর্ভুক্ত করা রোগী সুরক্ষার চরম লঙ্ঘন।
            অতএব স্বয়ংক্রিয়ভাবে স্লিপ তৈরি বন্ধ রাখা হলো।
          </p>
        </div>

        {/* Actions Bar */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-rose-200 no-print">
          <button
            onClick={onBackToEntry}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>ফার্মাসিস্ট এন্ট্রি স্ক্রিনে ফিরুন (Return to Entry)</span>
          </button>

          <button
            onClick={handlePrintClarificationMemo}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold text-white bg-rose-700 hover:bg-rose-800 transition-colors shadow-xs"
          >
            <Printer className="w-4 h-4" />
            <span>চিকিৎসকের জন্য স্পষ্টীকরণ স্লিপ প্রিন্ট করুন (Print Doctor Memo)</span>
          </button>
        </div>
      </div>

      {/* Printable Memo Component for Doctor */}
      <div className="print-only border-2 border-black p-6 bg-white text-black space-y-4">
        <div className="text-center pb-3 border-b-2 border-black">
          <h1 className="text-lg font-bold">হাসপাতাল ফার্মেসি — প্রেসক্রিপশন স্পষ্টীকরণ স্মারক</h1>
          <p className="text-xs">Hospital Pharmacy Clinical Clarification Referral Slip</p>
        </div>

        <div className="text-xs space-y-1">
          <p><strong>তারিখ ও সময়:</strong> {new Date().toLocaleString('bn-BD')}</p>
          <p><strong>রেফারেল স্ট্যাটাস:</strong> অস্পষ্টতা নিরসনে চিকিৎসকের পুনঃপরীক্ষা কাম্য</p>
        </div>

        <div className="border border-black p-3 text-xs">
          <p className="font-bold mb-1">ফার্মাসিস্ট পর্যবেক্ষণ ও নিরাপত্তা বিঘ্ন:</p>
          <p>{reason}</p>
        </div>

        <div className="space-y-1 text-xs">
          <p className="font-bold">অনুগ্রহপূর্বক নিম্নোক্ত বিষয়গুলো স্পষ্ট করে পুনঃসত্যায়িত করুন:</p>
          {flaggedFields.map((f, i) => (
            <p key={i}>[ ] {f}</p>
          ))}
        </div>

        <div className="pt-8 flex justify-between text-xs">
          <div className="border-t border-black pt-1 w-44 text-center">ফার্মাসিস্টের স্বাক্ষর</div>
          <div className="border-t border-black pt-1 w-44 text-center">প্রেসক্রাইবিং চিকিৎসকের স্বাক্ষর ও সীল</div>
        </div>
      </div>
    </div>
  );
};
