/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { PatientSlip } from './types/prescription';
import { PharmacistCompiler } from './components/PharmacistCompiler';
import { BengaliVisualSlip } from './components/BengaliVisualSlip';
import { TeachBackMode } from './components/TeachBackMode';
import { SessionMetricsView } from './components/SessionMetricsView';
import { AmbiguousWarningScreen } from './components/AmbiguousWarningScreen';
import { PWAInstallButton } from './components/PWAInstallButton';
import { OfflineIndicator } from './components/OfflineIndicator';
import { recordCompiledSlip, recordAmbiguousIntercept } from './utils/storage';
import {
  FileEdit,
  FileText,
  ShieldCheck,
  BarChart2,
  AlertOctagon,
  HeartPulse,
  Printer,
  Sparkles,
} from 'lucide-react';

type AppMode = 'entry' | 'slip' | 'teach_back' | 'metrics' | 'ambiguous_block';

export default function App() {
  const [mode, setMode] = useState<AppMode>('entry');
  const [currentSlip, setCurrentSlip] = useState<PatientSlip | null>(null);
  const [compilationDuration, setCompilationDuration] = useState<number>(0);
  const [ambiguityData, setAmbiguityData] = useState<{
    reason: string;
    details?: string[];
  } | null>(null);

  // When a slip is successfully compiled from structured entry
  const handleCompileSlip = (slip: PatientSlip, durationSec: number) => {
    setCurrentSlip(slip);
    setCompilationDuration(durationSec);
    setMode('slip');
  };

  // When ambiguity or unsafe prescription is flagged or loaded
  const handleFlagAmbiguous = (reason: string, details?: string[]) => {
    recordAmbiguousIntercept();
    setAmbiguityData({ reason, details });
    setMode('ambiguous_block');
  };

  // When teach-back is completed
  const handleCompleteTeachBack = (passedFirstTry: boolean) => {
    if (!currentSlip) return;

    const updatedSlip: PatientSlip = {
      ...currentSlip,
      teachBackStatus: 'verified',
      teachBackAttempts: currentSlip.teachBackAttempts + 1,
      teachBackPassedFirstTry: passedFirstTry,
    };

    setCurrentSlip(updatedSlip);
    // Record anonymous statistical metric locally
    recordCompiledSlip(updatedSlip, compilationDuration, passedFirstTry);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col text-slate-900 font-sans">
      {/* Offline Status Badge */}
      <OfflineIndicator />

      {/* Top Clinical Header Bar (No-Print) */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30 no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
          {/* Brand Identity Wordmark */}
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-teal-700 text-white flex items-center justify-center shadow-xs">
              <HeartPulse className="w-5 h-5 text-teal-200" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-base font-extrabold text-slate-900 tracking-tight">
                  MatraSetu
                </span>
                <span className="text-base font-bold text-teal-800 font-bengali">
                  (মাত্রাসেতু)
                </span>
              </div>
              <p className="text-[11px] text-slate-500 hidden sm:block">
                ফার্মাসিস্ট-যাচাইকৃত প্রেসক্রিপশন বোধগম্যতা ও টিচ-ব্যাক ব্যবস্থা
              </p>
            </div>
          </div>

          {/* Navigation Mode Tabs */}
          <nav className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
            <button
              onClick={() => setMode('entry')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5 ${
                mode === 'entry'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <FileEdit className="w-3.5 h-3.5 text-teal-700" />
              <span>১. এন্ট্রি (Entry)</span>
            </button>

            <button
              onClick={() => {
                if (currentSlip) setMode('slip');
              }}
              disabled={!currentSlip}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5 ${
                mode === 'slip'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : currentSlip
                  ? 'text-slate-600 hover:text-slate-900'
                  : 'text-slate-400 cursor-not-allowed opacity-60'
              }`}
            >
              <FileText className="w-3.5 h-3.5 text-teal-700" />
              <span>২. বাংলা স্লিপ (Slip)</span>
              {currentSlip && (
                <span className="w-1.5 h-1.5 rounded-full bg-teal-600" />
              )}
            </button>

            <button
              onClick={() => {
                if (currentSlip) setMode('teach_back');
              }}
              disabled={!currentSlip}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5 ${
                mode === 'teach_back'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : currentSlip
                  ? 'text-slate-600 hover:text-slate-900'
                  : 'text-slate-400 cursor-not-allowed opacity-60'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5 text-teal-700" />
              <span>৩. টিচ-ব্যাক (Teach-Back)</span>
              {currentSlip?.teachBackStatus === 'verified' && (
                <span className="text-[10px] text-emerald-700 font-bold">✓</span>
              )}
            </button>

            <button
              onClick={() => setMode('metrics')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5 ${
                mode === 'metrics'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <BarChart2 className="w-3.5 h-3.5 text-teal-700" />
              <span>৪. মেট্রিক্স (Metrics)</span>
            </button>
          </nav>

          {/* Action Zone: PWA Install Button */}
          <div className="flex items-center gap-2">
            <PWAInstallButton />
          </div>
        </div>
      </header>

      {/* Main Screen Content Viewport */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6">
        {mode === 'entry' && (
          <PharmacistCompiler
            onCompileSlip={handleCompileSlip}
            onFlagAmbiguous={handleFlagAmbiguous}
            initialSlip={currentSlip}
          />
        )}

        {mode === 'slip' && currentSlip && (
          <BengaliVisualSlip
            slip={currentSlip}
            onStartTeachBack={() => setMode('teach_back')}
            onEditSlip={() => setMode('entry')}
          />
        )}

        {mode === 'teach_back' && currentSlip && (
          <TeachBackMode
            slip={currentSlip}
            onCompleteTeachBack={handleCompleteTeachBack}
            onExit={() => setMode('slip')}
          />
        )}

        {mode === 'metrics' && <SessionMetricsView />}

        {mode === 'ambiguous_block' && ambiguityData && (
          <AmbiguousWarningScreen
            reason={ambiguityData.reason}
            flaggedFields={ambiguityData.details}
            onBackToEntry={() => setMode('entry')}
          />
        )}
      </main>

      {/* Institutional Clinical Footer */}
      <footer className="bg-white border-t border-slate-200 py-4 px-6 text-center text-xs text-slate-500 no-print">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="font-bengali">
            মাত্রাসেতু (MatraSetu) • রোগী সুরক্ষা ও সঠিক ওষুধ সেবন নিশ্চিতকরণ প্রকল্প • ১০০% অফলাইন পিডব্লিউএ
          </p>
          <p className="font-mono text-[11px] text-slate-400">
            Zero PII • Offline-First • Deterministic Clinical Compiler
          </p>
        </div>
      </footer>
    </div>
  );
}
