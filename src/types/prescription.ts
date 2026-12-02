export type MedicineForm = 'tablet' | 'capsule' | 'syrup' | 'drops';

export type MealTiming = 'before_meal' | 'after_meal' | 'with_meal' | 'anytime';

export interface TimeSlots {
  morning: boolean;   // সকাল
  afternoon: boolean; // দুপুর
  evening: boolean;   // বিকেল
  night: boolean;     // রাত
}

export interface MedicineEntry {
  id: string;
  name: string;
  nameBn?: string;
  form: MedicineForm;
  doseAmount: string;       // Tablet/Capsule: '0.5'|'1'|'2'; Syrup: '2.5'|'5'|'10'; Drops: '2'|'5'|'10'
  doseUnit: string;
  slots: TimeSlots;
  mealTiming: MealTiming | ''; // Strictly no default pre-selected
  durationDays: number;
  warnings: string[];
  pharmacistVerified: boolean;
}

export interface PatientSlip {
  id: string;
  slipNumber: string;
  createdAt: number;
  patientAgeGroup: 'adult' | 'pediatric' | 'elderly';
  medicines: MedicineEntry[];
  isAmbiguous: boolean;
  ambiguityReason?: string;
  teachBackStatus: 'pending' | 'verified';
  teachBackAttempts: number;
  teachBackPassedFirstTry?: boolean;
  reExplanationCount?: number;
}

export interface MockPrescription {
  id: string;
  shortLabel: string;
  title: string;
  titleBn: string;
  category: 'fever_infection' | 'pediatric' | 'ambiguous_block';
  description: string;
  isAmbiguous: boolean;
  ambiguityDetails?: {
    reason: string;
    reasonBn: string;
    flaggedFields: string[];
  };
  patientAgeGroup: 'adult' | 'pediatric' | 'elderly';
  medicines: Omit<MedicineEntry, 'id'>[];
}

export interface SessionMetrics {
  totalCompiled: number;
  totalAmbiguousCaught: number;
  teachBackFirstPassCount: number;
  totalTeachBackCompleted: number;
  totalReExplanations: number;
  totalCompilationTimeSec: number;
  sessions: Array<{
    id: string;
    timestamp: number;
    medicineCount: number;
    teachBackPassedFirstTry: boolean;
    reExplanationCount: number;
    durationSec: number;
    slipNumber: string;
  }>;
}
