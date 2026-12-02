import { PatientSlip, SessionMetrics } from '../types/prescription';

const METRICS_STORAGE_KEY = 'matrasetu_pilot_metrics_v2';

const DEFAULT_METRICS: SessionMetrics = {
  totalCompiled: 0,
  totalAmbiguousCaught: 0,
  teachBackFirstPassCount: 0,
  totalTeachBackCompleted: 0,
  totalReExplanations: 0,
  totalCompilationTimeSec: 0,
  sessions: [],
};

export function loadMetrics(): SessionMetrics {
  try {
    const raw = localStorage.getItem(METRICS_STORAGE_KEY);
    if (!raw) return DEFAULT_METRICS;
    const parsed = JSON.parse(raw) as Partial<SessionMetrics>;
    return {
      ...DEFAULT_METRICS,
      ...parsed,
      sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
    };
  } catch {
    return DEFAULT_METRICS;
  }
}

export function saveMetrics(metrics: SessionMetrics): void {
  try {
    localStorage.setItem(METRICS_STORAGE_KEY, JSON.stringify(metrics));
  } catch (e) {
    console.warn('Could not persist metrics to localStorage', e);
  }
}

export function recordCompiledSlip(
  slip: PatientSlip,
  compilationDurationSec: number,
  passedFirstTry: boolean,
  reExplanationCount: number
): SessionMetrics {
  const current = loadMetrics();
  const safeDuration = Math.max(1, Math.round(compilationDurationSec));
  const newMetrics: SessionMetrics = {
    ...current,
    totalCompiled: current.totalCompiled + 1,
    teachBackFirstPassCount: current.teachBackFirstPassCount + (passedFirstTry ? 1 : 0),
    totalTeachBackCompleted: current.totalTeachBackCompleted + 1,
    totalReExplanations: current.totalReExplanations + reExplanationCount,
    totalCompilationTimeSec: current.totalCompilationTimeSec + safeDuration,
    sessions: [
      {
        id: slip.id,
        timestamp: Date.now(),
        medicineCount: slip.medicines.length,
        teachBackPassedFirstTry: passedFirstTry,
        reExplanationCount,
        durationSec: safeDuration,
        slipNumber: slip.slipNumber,
      },
      ...current.sessions.slice(0, 99),
    ],
  };

  saveMetrics(newMetrics);
  return newMetrics;
}

export function recordAmbiguousIntercept(): SessionMetrics {
  const current = loadMetrics();
  const updated: SessionMetrics = {
    ...current,
    totalAmbiguousCaught: current.totalAmbiguousCaught + 1,
  };
  saveMetrics(updated);
  return updated;
}

export function exportMetricsToCSV(metrics: SessionMetrics): void {
  const headers = [
    'Slip_Serial_ID',
    'Date_UTC',
    'Time_UTC',
    'Medicine_Count',
    'Compilation_Duration_Seconds',
    'Teach_Back_Outcome',
    'Re_Explanations_Triggered',
  ];

  const rows = metrics.sessions.map((s) => {
    const d = new Date(s.timestamp);
    const dateStr = d.toISOString().split('T')[0];
    const timeStr = d.toISOString().split('T')[1].replace('Z', '');
    return [
      `"${s.slipNumber}"`,
      `"${dateStr}"`,
      `"${timeStr}"`,
      s.medicineCount,
      s.durationSec,
      s.teachBackPassedFirstTry ? 'FIRST_TRY_PASS' : 'RE_EXPLAINED_PASS',
      s.reExplanationCount ?? 0,
    ].join(',');
  });

  const passRate =
    metrics.totalTeachBackCompleted > 0
      ? Math.round((metrics.teachBackFirstPassCount / metrics.totalTeachBackCompleted) * 100)
      : 0;
  const avgTime =
    metrics.totalCompiled > 0
      ? Math.round(metrics.totalCompilationTimeSec / metrics.totalCompiled)
      : 0;

  const summaryLines = [
    '# MATRASETU (মাত্রাসেতু) ANONYMOUS PILOT EVALUATION REPORT',
    '# Privacy Invariant: Zero Patient PII Stored or Exported',
    `# Total_Slips_Compiled,${metrics.totalCompiled}`,
    `# Ambiguous_Prescriptions_Blocked,${metrics.totalAmbiguousCaught}`,
    `# Average_Compilation_Time_Seconds,${avgTime}`,
    `# First_Attempt_Teach_Back_Pass_Rate_Percent,${passRate}%`,
    `# Total_Re_Explanations_Triggered,${metrics.totalReExplanations}`,
    '',
    headers.join(','),
  ];

  const csvContent = [...summaryLines, ...rows].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `matrasetu_anonymous_metrics_${new Date().toISOString().split('T')[0]}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function clearMetrics(): void {
  localStorage.removeItem(METRICS_STORAGE_KEY);
}
