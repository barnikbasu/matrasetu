/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { PatientSlip } from './types/prescription';
import { PharmacistCompiler } from './components/PharmacistCompiler';
import { BengaliVisualSlip } from './components/BengaliVisualSlip';
import { TeachBackMode } from './components/TeachBackMode';
import { SessionMetricsView } from './components/SessionMetricsView';
import { MatraSetuEmblem } from './components/VisualIcons';
import { PWAInstallButton } from './components/PWAInstallButton';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import { recordCompiledSlip, recordAmbiguousIntercept } from './utils/storage';

type AppMode = 'entry' | 'slip' | 'teach_back' | 'metrics';

export default function App() {
  const [mode, setMode] = useState<AppMode>('entry');
  const [currentSlip, setCurrentSlip] = useState<PatientSlip | null>(null);
  const [compilationDuration, setCompilationDuration] = useState<number>(0);
  const [largeFontMode, setLargeFontMode] = useState<boolean>(false);
  const isOnline = useOnlineStatus();

  useEffect(() => {
    document.documentElement.style.fontSize = largeFontMode ? '18px' : '16px';
    return () => {
      document.documentElement.style.fontSize = '16px';
    };
  }, [largeFontMode]);

  const handleCompileSlip = (slip: PatientSlip, durationSec: number) => {
    setCurrentSlip(slip);
    setCompilationDuration(durationSec);
    setMode('slip');
  };

  const handleAmbiguousIntercepted = () => {
    recordAmbiguousIntercept();
  };

  const handleCompleteTeachBack = (
    passedFirstTry: boolean,
    reExplanationCount: number
  ) => {
    if (!currentSlip) return;

    const updatedSlip: PatientSlip = {
      ...currentSlip,
      teachBackStatus: 'verified',
      teachBackAttempts: currentSlip.teachBackAttempts + 1,
      teachBackPassedFirstTry: passedFirstTry,
      reExplanationCount,
    };

    setCurrentSlip(updatedSlip);
    recordCompiledSlip(
      updatedSlip,
      compilationDuration,
      passedFirstTry,
      reExplanationCount
    );
  };

  const navItems: Array<{
    id: AppMode;
    step: string;
    label: string;
    disabled?: boolean;
  }> = [
    { id: 'entry', step: '1', label: '1. Pharmacist Entry' },
    { id: 'slip', step: '2', label: '2. Bengali Slip & Audio', disabled: !currentSlip },
    { id: 'teach_back', step: '3', label: '3. Teach-Back Check', disabled: !currentSlip },
    { id: 'metrics', step: '4', label: '4. Pilot Metrics & Safety' },
  ];

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col text-slate-900 font-sans">
      {/* Slim 32px Top Government-Style Utility Bar */}
      <div className="bg-[#071A33] text-slate-200 border-b border-slate-800 no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 min-h-[32px] py-1 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="font-medium tracking-wide text-slate-300">
            Public Health Communication Prototype • Zero PII • Offline-First PWA
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Live Online/Offline Status Pill */}
            <span
              className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-bold ${
                isOnline
                  ? 'bg-[#15803D] text-white'
                  : 'bg-[#B45309] text-white'
              }`}
            >
              {isOnline ? 'Offline Ready' : 'Offline Mode Active'}
            </span>

            {/* Simulated Demo Data Indicator */}
            <span className="px-2 py-0.5 rounded bg-slate-800 border border-slate-600 text-[11px] font-bold tracking-wider text-slate-200">
              SIMULATED DEMO DATA
            </span>

            {/* Font Size Toggle (A / A+) */}
            <div className="flex items-center border border-slate-600 rounded overflow-hidden">
              <button
                type="button"
                onClick={() => setLargeFontMode(false)}
                className={`px-2 py-0.5 text-[11px] font-bold cursor-pointer ${
                  !largeFontMode ? 'bg-[#0F766E] text-white' : 'bg-[#071A33] text-slate-300 hover:text-white'
                }`}
                title="Standard Font Size"
              >
                A
              </button>
              <button
                type="button"
                onClick={() => setLargeFontMode(true)}
                className={`px-2 py-0.5 text-[11px] font-bold cursor-pointer ${
                  largeFontMode ? 'bg-[#0F766E] text-white' : 'bg-[#071A33] text-slate-300 hover:text-white'
                }`}
                title="Increased Font Size for Elderly Readability"
              >
                A+
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Institutional Header (#0B2545) */}
      <header className="bg-[#0B2545] text-white border-b-4 border-[#0F766E] sticky top-0 z-30 no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
          {/* Left: Emblem + Title + Subtitle */}
          <div className="flex items-center gap-3.5 shrink-0">
            <MatraSetuEmblem className="w-10 h-10 shrink-0" />
            <div>
              <h1 className="text-lg font-bold tracking-tight leading-tight text-white">
                MatraSetu <span className="text-teal-300 font-normal">|</span>{' '}
                <span className="font-bengali text-teal-200">মাত্রাসেতু</span>
              </h1>
              <p className="text-xs text-slate-300 mt-0.5">
                Pharmacist-Verified Medication Comprehension & Teach-Back System
              </p>
            </div>
          </div>

          {/* Right: 4-Step Workflow Navigation Tabs + PWA Install */}
          <div className="flex flex-wrap items-center gap-2">
            <nav
              aria-label="Clinical Workflow Navigation"
              className="flex flex-wrap items-center gap-1.5"
            >
              {navItems.map((item) => {
                const isActive = mode === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    disabled={item.disabled}
                    onClick={() => {
                      if (!item.disabled) setMode(item.id);
                    }}
                    className={`px-3 py-2 rounded-md text-xs font-bold transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                      isActive
                        ? 'bg-[#0F766E] text-white'
                        : item.disabled
                        ? 'bg-[#071A33]/60 text-slate-500 cursor-not-allowed border border-slate-700/60'
                        : 'bg-[#071A33] text-slate-200 hover:bg-slate-800 border border-slate-700 cursor-pointer'
                    }`}
                  >
                    <span>{item.label}</span>
                    {item.id === 'teach_back' && currentSlip?.teachBackStatus === 'verified' && (
                      <span className="text-emerald-300 font-extrabold">✓</span>
                    )}
                  </button>
                );
              })}
            </nav>

            <PWAInstallButton />
          </div>
        </div>
      </header>

      {/* Main Viewport */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6">
        {mode === 'entry' && (
          <PharmacistCompiler
            onCompileSlip={handleCompileSlip}
            onAmbiguousIntercepted={handleAmbiguousIntercepted}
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
            onExitToSlip={() => setMode('slip')}
          />
        )}

        {mode === 'metrics' && <SessionMetricsView />}
      </main>

      {/* Clean Institutional Footer */}
      <footer className="bg-white border-t border-[#CBD5E1] py-4 px-6 text-xs text-slate-600 no-print">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="font-medium">
            MatraSetu (মাত্রাসেতু) · Public Digital Health Comprehension Aid · Simulated Demo Data
          </div>
          <div className="text-slate-500">
            Zero Backend · Zero Patient PII · Deterministic Validation
          </div>
        </div>
      </footer>
    </div>
  );
}
