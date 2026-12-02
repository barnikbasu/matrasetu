import { PatientSlip, SessionMetrics } from '../types/prescription';

const METRICS_STORAGE_KEY = 'matrasetu_pilot_metrics_v1';
const HISTORY_STORAGE_KEY = 'matrasetu_recent_slips_v1';

const DEFAULT_METRICS: SessionMetrics = {
  totalCompiled: 0,
  totalAmbiguousCaught: 0,
  teachBackFirstPassCount: 0,
  totalTeachBackCompleted: 0,
  totalCompilationTimeSec: 0,
  sessions: [],
};

export function loadMetrics(): SessionMetrics {
  try {
    const raw = localStorage.getItem(METRICS_STORAGE_KEY);
    if (!raw) return DEFAULT_METRICS;
    return JSON.parse(raw) as SessionMetrics;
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
  passedFirstTry: boolean
): SessionMetrics {
  const current = loadMetrics();
  const newMetrics: SessionMetrics = {
    ...current,
    totalCompiled: current.totalCompiled + 1,
    teachBackFirstPassCount: current.teachBackFirstPassCount + (passedFirstTry ? 1 : 0),
    totalTeachBackCompleted: current.totalTeachBackCompleted + 1,
    totalCompilationTimeSec: current.totalCompilationTimeSec + Math.max(1, Math.round(compilationDurationSec)),
    sessions: [
      {
        id: slip.id,
        timestamp: Date.now(),
        medicineCount: slip.medicines.length,
        teachBackPassedFirstTry: passedFirstTry,
        durationSec: Math.max(1, Math.round(compilationDurationSec)),
        slipNumber: slip.slipNumber,
      },
      ...current.sessions.slice(0, 99), // Keep latest 100 sessions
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
    'Session_ID',
    'Date_UTC',
    'Time_UTC',
    'Medicine_Count',
    'Compilation_Duration_Seconds',
    'Teach_Back_First_Pass',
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
      s.teachBackPassedFirstTry ? 'PASS_FIRST_TRY' : 'RE_EXPLAINED',
    ].join(',');
  });

  // Summary lines at top
  const summaryLines = [
    '# MATRASETU (মাত্রাসেতু) PILOT EVALUATION REPORT',
    '# Privacy Note: Strictly Non-PII Anonymous Statistical Log',
    `# Total_Slips_Compiled,${metrics.totalCompiled}`,
    `# Ambiguous_Prescriptions_Prevented,${metrics.totalAmbiguousCaught}`,
    `# Teach_Back_First_Pass_Rate_Percent,${
      metrics.totalTeachBackCompleted > 0
        ? Math.round((metrics.teachBackFirstPassCount / metrics.totalTeachBackCompleted) * 100)
        : 0
    }%`,
    `# Average_Compilation_Time_Seconds,${
      metrics.totalCompiled > 0
        ? Math.round(metrics.totalCompilationTimeSec / metrics.totalCompiled)
        : 0
    }s`,
    '',
    headers.join(','),
  ];

  const csvContent = [...summaryLines, ...rows].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `matrasetu_pilot_metrics_${new Date().toISOString().split('T')[0]}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function clearMetrics(): void {
  localStorage.removeItem(METRICS_STORAGE_KEY);
  localStorage.removeItem(HISTORY_STORAGE_KEY);
}
