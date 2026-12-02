import React, { useState, useEffect } from 'react';
import { SessionMetrics } from '../types/prescription';
import { loadMetrics, exportMetricsToCSV, clearMetrics } from '../utils/storage';
import {
  Download,
  RotateCcw,
  CheckCircle2,
  XCircle,
  BookOpen,
  Scale,
} from 'lucide-react';

export const SessionMetricsView: React.FC = () => {
  const [metrics, setMetrics] = useState<SessionMetrics>(() => loadMetrics());

  useEffect(() => {
    setMetrics(loadMetrics());
  }, []);

  const handleExport = () => {
    exportMetricsToCSV(metrics);
  };

  const handleReset = () => {
    clearMetrics();
    setMetrics(loadMetrics());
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
    <div className="space-y-6">
      {/* Anonymous Pilot Metrics Card */}
      <section className="bg-white border border-[#CBD5E1] rounded-lg p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
          <div>
            <h2 className="text-lg font-bold text-[#0B2545]">
              Anonymous Pilot Metrics (Zero Patient PII)
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              Persisted locally in browser storage (`localStorage`) for offline pilot evaluation.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md text-xs font-bold bg-[#0B2545] hover:bg-[#071A33] text-white transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Export Anonymous Metrics (CSV)</span>
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-semibold border border-[#CBD5E1] bg-slate-50 hover:bg-slate-100 text-slate-700 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Demo Metrics</span>
            </button>
          </div>
        </div>

        {/* 5 Live Local Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="bg-slate-50 border border-[#CBD5E1] rounded-lg p-4">
            <div className="text-xs font-semibold text-slate-600">Total Slips Compiled</div>
            <div className="text-3xl font-bold text-[#0B2545] tabular-nums mt-2">
              {metrics.totalCompiled}
            </div>
            <div className="text-[11px] text-slate-500 mt-1">Verified & Teach-Back Complete</div>
          </div>

          <div className="bg-[#FEF2F2] border border-[#FCA5A5] rounded-lg p-4">
            <div className="text-xs font-semibold text-[#B91C1C]">
              Ambiguous Prescriptions Blocked
            </div>
            <div className="text-3xl font-bold text-[#B91C1C] tabular-nums mt-2">
              {metrics.totalAmbiguousCaught}
            </div>
            <div className="text-[11px] text-[#991B1B] mt-1">Returned to Prescriber</div>
          </div>

          <div className="bg-slate-50 border border-[#CBD5E1] rounded-lg p-4">
            <div className="text-xs font-semibold text-slate-600">
              Avg Compilation Time
            </div>
            <div className="text-3xl font-bold text-[#0B2545] tabular-nums mt-2">
              {avgTime}s
            </div>
            <div className="text-[11px] text-slate-500 mt-1">Seconds per slip</div>
          </div>

          <div className="bg-[#F0FDF4] border border-[#86EFAC] rounded-lg p-4">
            <div className="text-xs font-semibold text-[#15803D]">
              First-Attempt Teach-Back Pass
            </div>
            <div className="text-3xl font-bold text-[#15803D] tabular-nums mt-2">
              {passRate}%
            </div>
            <div className="text-[11px] text-[#15803D] mt-1">
              {metrics.teachBackFirstPassCount} of {metrics.totalTeachBackCompleted} slips
            </div>
          </div>

          <div className="bg-[#FFFBEB] border border-[#FCD34D] rounded-lg p-4">
            <div className="text-xs font-semibold text-[#B45309]">
              Re-explanations Triggered
            </div>
            <div className="text-3xl font-bold text-[#B45309] tabular-nums mt-2">
              {metrics.totalReExplanations}
            </div>
            <div className="text-[11px] text-[#B45309] mt-1">Counselling Clarifications</div>
          </div>
        </div>
      </section>

      {/* Clean 2-Column Institutional Reference Section */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Column 1: What MatraSetu Does */}
        <div className="bg-white border border-[#CBD5E1] rounded-lg p-6 space-y-4">
          <div className="flex items-center gap-2.5 pb-3 border-b border-slate-200">
            <CheckCircle2 className="w-5 h-5 text-[#15803D] shrink-0" />
            <h3 className="text-base font-bold text-[#0B2545]">What MatraSetu Does</h3>
          </div>
          <ul className="space-y-3 text-sm text-slate-700">
            <li className="flex items-start gap-2.5">
              <span className="font-bold text-[#15803D]">1.</span>
              <span>
                <strong>Pharmacist-Verified Deterministic Compilation:</strong> Accepts only explicit, rule-checked inputs with compatible form-to-dose constraints and mandatory pharmacist verification.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="font-bold text-[#15803D]">2.</span>
              <span>
                <strong>Bengali Visual & Modular Audio Slips:</strong> Generates A5 monochrome-printable Bengali dosage schedules with sunrise/sun/moon/pill icons and 16-clip modular Bengali audio guidance.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="font-bold text-[#15803D]">3.</span>
              <span>
                <strong>Interactive 3-Step Teach-Back:</strong> Prompts counter staff to confirm patient understanding of timing, dose + meal relation, and total duration before handover.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="font-bold text-[#15803D]">4.</span>
              <span>
                <strong>Offline Zero-PII Operation:</strong> Runs 100% client-side with relative-path Service Worker caching (`./sw.js`) and zero patient-identifying records.
              </span>
            </li>
          </ul>
        </div>

        {/* Column 2: Clinical Safety Boundaries */}
        <div className="bg-white border border-[#CBD5E1] rounded-lg p-6 space-y-4">
          <div className="flex items-center gap-2.5 pb-3 border-b border-slate-200">
            <XCircle className="w-5 h-5 text-[#B91C1C] shrink-0" />
            <h3 className="text-base font-bold text-[#0B2545]">
              Clinical Safety Boundaries (What MatraSetu Refuses to Do)
            </h3>
          </div>
          <ul className="space-y-3 text-sm text-slate-700">
            <li className="flex items-start gap-2.5">
              <span className="font-bold text-[#B91C1C]">✕</span>
              <span>
                <strong>No Handwritten OCR:</strong> Never attempts automated camera/OCR parsing of handwritten physician prescriptions.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="font-bold text-[#B91C1C]">✕</span>
              <span>
                <strong>No AI Guessing or Auto-Expansion:</strong> Never guesses or silently expands ambiguous abbreviations like `BD`, `TDS`, `OD`, or `SOS`.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="font-bold text-[#B91C1C]">✕</span>
              <span>
                <strong>No Dose Calculation or Prescribing:</strong> Never calculates weight-based doses, alters regimens, or performs clinical diagnosis.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="font-bold text-[#B91C1C]">✕</span>
              <span>
                <strong>No Patient PII Storage:</strong> Never collects, stores, or transmits patient names, phone numbers, Aadhaar/ABHA IDs, or medical histories.
              </span>
            </li>
          </ul>
        </div>
      </section>

      {/* Anonymous Session Log Table */}
      <section className="bg-white border border-[#CBD5E1] rounded-lg p-6 space-y-3">
        <h3 className="text-sm font-bold text-[#0B2545]">
          Recent Anonymous Counter Log (Latest Sessions)
        </h3>
        {metrics.sessions.length === 0 ? (
          <div className="p-6 text-center text-xs text-slate-500 bg-slate-50 border border-dashed border-[#CBD5E1] rounded-md">
            No completed Teach-Back sessions recorded yet. Compile a slip and complete the 3-Step Teach-Back to populate metrics.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-[#CBD5E1] bg-slate-50 text-slate-700 font-bold">
                  <th className="py-2.5 px-3">Serial ID</th>
                  <th className="py-2.5 px-3">Time</th>
                  <th className="py-2.5 px-3">Medicines</th>
                  <th className="py-2.5 px-3">Compile Time</th>
                  <th className="py-2.5 px-3">Re-explanations</th>
                  <th className="py-2.5 px-3">Teach-Back Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 tabular-nums">
                {metrics.sessions.map((s) => (
                  <tr key={s.id}>
                    <td className="py-2.5 px-3 font-mono font-semibold text-[#0B2545]">
                      {s.slipNumber}
                    </td>
                    <td className="py-2.5 px-3 text-slate-600">
                      {new Date(s.timestamp).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </td>
                    <td className="py-2.5 px-3">{s.medicineCount}</td>
                    <td className="py-2.5 px-3">{s.durationSec}s</td>
                    <td className="py-2.5 px-3">{s.reExplanationCount ?? 0}</td>
                    <td className="py-2.5 px-3 font-semibold">
                      {s.teachBackPassedFirstTry ? (
                        <span className="text-[#15803D]">First-Try Pass</span>
                      ) : (
                        <span className="text-[#B45309]">Resolved via Re-explanation</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Regulatory & Evidence Footer */}
      <section className="bg-slate-100 border border-[#CBD5E1] rounded-lg p-5 space-y-2.5 text-xs text-slate-700">
        <div className="flex items-center gap-2 font-bold text-[#0B2545]">
          <Scale className="w-4 h-4 text-[#0F766E]" />
          <span>Regulatory Alignment & Clinical Evidence Base</span>
        </div>
        <div className="flex items-start gap-2">
          <BookOpen className="w-4 h-4 text-[#0B2545] shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <strong>Evidence Citation:</strong> <em>Das, Kotal, & Chatterjee, Indian Journal of Pharmacology, 2025</em> (IPGMER Kolkata, n = 380 OPD patients) documented <strong>36.84% poor overall prescription understanding</strong> at outpatient dispensing.
          </p>
        </div>
        <p className="leading-relaxed pl-6">
          <strong>Regulatory Alignment:</strong> Designed to operationalize India&apos;s <em>Pharmacy Practice Regulations, 2015</em> — <strong>Regulation 9.1(d)</strong> (verifying patient comprehension) and <strong>Regulation 9.3(a)</strong> (registered pharmacist counselling on dose, route, and duration).
        </p>
      </section>
    </div>
  );
};
