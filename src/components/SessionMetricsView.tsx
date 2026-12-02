import React, { useState, useEffect } from 'react';
import { SessionMetrics } from '../types/prescription';
import { loadMetrics, exportMetricsToCSV, clearMetrics } from '../utils/storage';
import { toBengaliNumber } from '../utils/bengali';
import {
  BarChart3,
  Download,
  ShieldCheck,
  ShieldAlert,
  Clock,
  FileCheck,
  CheckCircle,
  XCircle,
  Trash2,
  Lock,
  WifiOff,
  Stethoscope,
  Info,
} from 'lucide-react';

interface SessionMetricsViewProps {
  onRefreshMetrics?: () => void;
}

export const SessionMetricsView: React.FC<SessionMetricsViewProps> = () => {
  const [metrics, setMetrics] = useState<SessionMetrics>(loadMetrics());

  useEffect(() => {
    setMetrics(loadMetrics());
  }, []);

  const handleExport = () => {
    exportMetricsToCSV(metrics);
  };

  const handleClear = () => {
    if (window.confirm('আপনি কি নিশ্চিত যে সমস্ত লোকাল পাইলট সেশন মেট্রিক্স রিসেট করতে চান?')) {
      clearMetrics();
      setMetrics(loadMetrics());
    }
  };

  const passRate =
    metrics.totalTeachBackCompleted > 0
      ? Math.round((metrics.teachBackFirstPassCount / metrics.totalTeachBackCompleted) * 100)
      : 0;

  const avgTime =
    metrics.totalCompiled > 0
      ? Math.round(metrics.totalCompilationTimeSec / metrics.totalCompiled)
      : 0;

  return (
    <div className="space-y-8">
      {/* Metrics Header Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900 font-bengali">
              পাইলট মূল্যায়ন মেট্রিক্স ও নিরাপত্তা পরিধি (Session Metrics & Clinical Scope)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              ১০০% গোপনীয়তাসম্মত ও অফলাইন ডেটা (Zero Patient PII — Anonymous Counter Statistics).
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleExport}
              disabled={metrics.totalCompiled === 0 && metrics.totalAmbiguousCaught === 0}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold shadow-xs transition-colors ${
                metrics.totalCompiled > 0 || metrics.totalAmbiguousCaught > 0
                  ? 'bg-teal-700 hover:bg-teal-800 text-white cursor-pointer'
                  : 'bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200'
              }`}
            >
              <Download className="w-3.5 h-3.5" />
              <span>পাইলট রিপোর্ট CSV ডাউনলোড (Export CSV)</span>
            </button>

            <button
              onClick={handleClear}
              className="p-2 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-slate-100 transition-colors"
              title="Reset local metrics"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* 4 KPI Summary Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
          {/* Card 1: Slips Compiled */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
            <div className="flex items-center justify-between text-slate-500 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider">মোট স্লিপ</span>
              <FileCheck className="w-4 h-4 text-teal-600" />
            </div>
            <div className="text-2xl font-extrabold text-slate-900 font-mono">
              {metrics.totalCompiled}
            </div>
            <div className="text-[11px] text-slate-500 mt-1 font-bengali">
              {toBengaliNumber(metrics.totalCompiled)}টি সফল স্লিপ তৈরি
            </div>
          </div>

          {/* Card 2: Ambiguous Prescriptions Prevented */}
          <div className="bg-rose-50/60 border border-rose-200 rounded-xl p-4">
            <div className="flex items-center justify-between text-rose-600 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider">অস্পষ্টতা আটক</span>
              <ShieldAlert className="w-4 h-4 text-rose-600" />
            </div>
            <div className="text-2xl font-extrabold text-rose-950 font-mono">
              {metrics.totalAmbiguousCaught}
            </div>
            <div className="text-[11px] text-rose-700 mt-1 font-bengali">
              {toBengaliNumber(metrics.totalAmbiguousCaught)}টি ঝুঁকি প্রতিহত
            </div>
          </div>

          {/* Card 3: Teach-back 1st Pass Rate */}
          <div className="bg-emerald-50/60 border border-emerald-200 rounded-xl p-4">
            <div className="flex items-center justify-between text-emerald-600 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider">টিচ-ব্যাক সফলতা</span>
              <CheckCircle className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="text-2xl font-extrabold text-emerald-950 font-mono">
              {passRate}%
            </div>
            <div className="text-[11px] text-emerald-700 mt-1 font-bengali">
              ১ম দফায় রোগীর বোধগম্যতা
            </div>
          </div>

          {/* Card 4: Avg Compilation Time */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
            <div className="flex items-center justify-between text-slate-500 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider">গড় সময়</span>
              <Clock className="w-4 h-4 text-indigo-600" />
            </div>
            <div className="text-2xl font-extrabold text-slate-900 font-mono">
              {avgTime}s
            </div>
            <div className="text-[11px] text-slate-500 mt-1 font-bengali">
              প্রতি প্রেসক্রিপশনে গড় সেকেন্ড
            </div>
          </div>
        </div>
      </div>

      {/* Explicit Safety Scope & Guardrails (For Jury Review) */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs space-y-6">
        <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
          <div className="w-9 h-9 rounded-lg bg-teal-100 text-teal-800 flex items-center justify-center">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900 font-bengali">
              মাত্রাসেতু ক্লিনিকাল নিরাপত্তা পরিধি (Safety Scope & Jury Verification)
            </h3>
            <p className="text-xs text-slate-500">
              সিস্টেমটির প্রাতিষ্ঠানিক দায়িত্ব ও অস্বীকৃত কার্যক্রমের স্পষ্ট নীতিমালা।
            </p>
          </div>
        </div>

        {/* What MatraSetu DOES vs REFUSES to DO */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* DOES DO */}
          <div className="bg-emerald-50/50 border border-emerald-200 rounded-xl p-4 space-y-3">
            <div className="flex items-center gap-2 text-emerald-900 text-xs font-bold uppercase tracking-wider">
              <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>সিস্টেম যা নিশ্চিতভাবে করে (Authorized Scope):</span>
            </div>
            <ul className="text-xs text-emerald-950 space-y-2 font-medium">
              <li className="flex items-start gap-1.5">
                <span className="text-emerald-600 font-bold">✓</span>
                <span>ফার্মাসিস্ট-যাচাইকৃত কাঠামোবদ্ধ ইনপুট গ্রহণ করে উচ্চ-বৈসাদৃশ্য বাংলা সময়সূচি প্রস্তুত।</span>
              </li>
              <li className="flex items-start gap-1.5">
                <span className="text-emerald-600 font-bold">✓</span>
                <span>অস্পষ্টতা ও মাত্রা শূন্যতা থাকলে অবিলম্বে হার্ড ব্লকার সক্রিয় করে চিকিৎসকের কাছে ফেরত পাঠানো।</span>
              </li>
              <li className="flex items-start gap-1.5">
                <span className="text-emerald-600 font-bold">✓</span>
                <span>কাউন্টারে রোগীর সাথে ৩-দফা ইন্টারেক্টিভ টিচ-ব্যাক যাচাই নিশ্চিতকরণ।</span>
              </li>
              <li className="flex items-start gap-1.5">
                <span className="text-emerald-600 font-bold">✓</span>
                <span>১০০% অফলাইনে ব্রাউজার ও পিডব্লিউএ (PWA) হিসেবে কাজ করা (ইন্টারনেট ছাড়াও কার্যকর)।</span>
              </li>
            </ul>
          </div>

          {/* REFUSES TO DO */}
          <div className="bg-rose-50/50 border border-rose-200 rounded-xl p-4 space-y-3">
            <div className="flex items-center gap-2 text-rose-900 text-xs font-bold uppercase tracking-wider">
              <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>সিস্টেম যা কখনোই করে না (Explicit Guardrails):</span>
            </div>
            <ul className="text-xs text-rose-950 space-y-2 font-medium">
              <li className="flex items-start gap-1.5">
                <span className="text-rose-600 font-bold">✕</span>
                <span>হাতের লেখার ওপর অনুমাননির্ভর এআই/ওসিআর (AI/OCR) চালানো বা স্বয়ংক্রিয় প্রেসক্রিপশন তৈরি নিষিদ্ধ।</span>
              </li>
              <li className="flex items-start gap-1.5">
                <span className="text-rose-600 font-bold">✕</span>
                <span>চিকিৎসকের মূল প্রেসক্রিপশন পরিবর্তন বা অন্য জেনেরিক সুপারিশ করা নিষেধ।</span>
              </li>
              <li className="flex items-start gap-1.5">
                <span className="text-rose-600 font-bold">✕</span>
                <span>রোগীর কোনো ব্যক্তিগত তথ্য (PII যেমন নাম, ফোন, ঠিকানা) সংগ্রহ বা সংরক্ষণ করা হয় না।</span>
              </li>
              <li className="flex items-start gap-1.5">
                <span className="text-rose-600 font-bold">✕</span>
                <span>কোনো ক্লাউড এপিআই বা দূরবর্তী সার্ভারে ডেটা আদান-প্রদান করা হয় না।</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Architecture Badges */}
        <div className="pt-2 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-slate-600">
          <div className="flex items-center gap-2.5 p-3 rounded-lg border border-slate-200 bg-slate-50">
            <WifiOff className="w-4 h-4 text-teal-600 shrink-0" />
            <div>
              <div className="font-semibold text-slate-800">১০০% অফলাইন পিডব্লিউএ</div>
              <div className="text-[11px] text-slate-500">Service Worker + IndexedDB</div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 p-3 rounded-lg border border-slate-200 bg-slate-50">
            <Lock className="w-4 h-4 text-teal-600 shrink-0" />
            <div>
              <div className="font-semibold text-slate-800">জিরো PII নীতি</div>
              <div className="text-[11px] text-slate-500">সম্পূর্ণ রোগী পরিচয়হীন তথ্য সংরক্ষণ</div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 p-3 rounded-lg border border-slate-200 bg-slate-50">
            <Stethoscope className="w-4 h-4 text-teal-600 shrink-0" />
            <div>
              <div className="font-semibold text-slate-800">ক্লিনিকাল কমপ্লায়েন্স</div>
              <div className="text-[11px] text-slate-500">সরকারি ও পাবলিক হাসপাতাল উপযোগী</div>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Sessions Table */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
        <h3 className="text-sm font-bold text-slate-900 mb-3 font-bengali">
          সাম্প্রতিক নামহীন সেশন হিস্ট্রি (Recent Anonymous Log)
        </h3>

        {metrics.sessions.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-400 bg-slate-50 rounded-lg border border-dashed border-slate-200">
            এখনও কোনো সেশন সম্পন্ন হয়নি। প্রেসক্রিপশন কম্পাইল করলে তথ্য এখানে যুক্ত হবে।
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 font-semibold bg-slate-50">
                  <th className="py-2.5 px-3">স্লিপ কোড</th>
                  <th className="py-2.5 px-3">সময়</th>
                  <th className="py-2.5 px-3">ওষুধ সংখ্যা</th>
                  <th className="py-2.5 px-3">প্রস্তুতি সময়</th>
                  <th className="py-2.5 px-3">টিচ-ব্যাক ফলাফল</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono">
                {metrics.sessions.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50/50">
                    <td className="py-2.5 px-3 font-semibold text-slate-900">{s.slipNumber}</td>
                    <td className="py-2.5 px-3 text-slate-500">
                      {new Date(s.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </td>
                    <td className="py-2.5 px-3">{s.medicineCount}টি ওষুধ</td>
                    <td className="py-2.5 px-3">{s.durationSec}s</td>
                    <td className="py-2.5 px-3 font-sans">
                      {s.teachBackPassedFirstTry ? (
                        <span className="text-emerald-700 font-semibold bg-emerald-50 px-2 py-0.5 rounded-sm">
                          ✓ প্রথম দফায় সফল
                        </span>
                      ) : (
                        <span className="text-amber-700 font-semibold bg-amber-50 px-2 py-0.5 rounded-sm">
                          ⚠️ পুনঃবোঝানো হয়েছে
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
