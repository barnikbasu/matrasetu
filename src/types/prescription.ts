export type MedicineForm = 'tablet' | 'capsule' | 'syrup' | 'drops';

export type MealTiming = 'before_meal' | 'after_meal' | 'with_meal' | 'anytime';

export interface TimeSlots {
  morning: boolean;   // সকাল (08:00 AM)
  afternoon: boolean; // দুপুর (01:30 PM)
  evening: boolean;   // বিকেল (06:00 PM)
  night: boolean;     // রাত (09:30 PM)
}

export interface MedicineEntry {
  id: string;
  name: string;
  form: MedicineForm;
  doseAmount: string;       // e.g. "1", "0.5", "2", "5", "2.5", "10"
  doseUnit: string;         // e.g. "ট্যাবলেট", "ক্যাপসুল", "চামচ (ml)", "ফোঁটা"
  slots: TimeSlots;
  mealTiming: MealTiming | ''; // No default pre-selected!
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
  teachBackResults?: {
    timingUnderstood: boolean;
    mealUnderstood: boolean;
    durationUnderstood: boolean;
  };
}

export interface MockPrescription {
  id: string;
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
  medicines?: Omit<MedicineEntry, 'id'>[];
}

export interface SessionMetrics {
  totalCompiled: number;
  totalAmbiguousCaught: number;
  teachBackFirstPassCount: number;
  totalTeachBackCompleted: number;
  totalCompilationTimeSec: number;
  sessions: Array<{
    id: string;
    timestamp: number;
    medicineCount: number;
    teachBackPassedFirstTry: boolean;
    durationSec: number;
    slipNumber: string;
  }>;
}
