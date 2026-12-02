import { MedicineEntry } from '../types/prescription';
import { isCompatibleFormAndDose } from './bengali';

export interface DeterministicCheckItem {
  id:
    | 'name'
    | 'form_dose'
    | 'time_slots'
    | 'meal_rule'
    | 'duration'
    | 'no_ambiguity'
    | 'pharmacist_verified';
  labelEn: string;
  labelBn: string;
  passed: boolean;
  detail?: string;
}

export interface ValidationReport {
  isValid: boolean;
  checks: DeterministicCheckItem[];
}

export function evaluateDeterministicChecks(
  medicines: MedicineEntry[],
  isAmbiguousFlagged: boolean,
  globalVerified: boolean
): ValidationReport {
  const hasMedicines = medicines.length >= 1 && medicines.length <= 5;

  const allNamesValid =
    hasMedicines && medicines.every((m) => m.name.trim().length >= 2);

  const allFormDoseCompatible =
    hasMedicines &&
    medicines.every((m) => Boolean(m.form) && isCompatibleFormAndDose(m.form, m.doseAmount));

  const allHaveTimeSlot =
    hasMedicines &&
    medicines.every(
      (m) => m.slots.morning || m.slots.afternoon || m.slots.evening || m.slots.night
    );

  const allHaveMealRule =
    hasMedicines && medicines.every((m) => m.mealTiming !== '');

  const allHaveValidDuration =
    hasMedicines &&
    medicines.every(
      (m) => Number.isInteger(m.durationDays) && m.durationDays >= 1 && m.durationDays <= 90
    );

  const noAmbiguity = !isAmbiguousFlagged;

  const checks: DeterministicCheckItem[] = [
    {
      id: 'name',
      labelEn: 'Medicine Name',
      labelBn: 'ওষুধের সঠিক নাম',
      passed: allNamesValid,
      detail: allNamesValid ? 'All entries named' : 'Enter name for every medicine',
    },
    {
      id: 'form_dose',
      labelEn: 'Compatible Form & Dose',
      labelBn: 'সঠিক ধরন ও মাত্রা',
      passed: allFormDoseCompatible,
      detail: allFormDoseCompatible ? 'Units constrained & valid' : 'Select valid dose for form',
    },
    {
      id: 'time_slots',
      labelEn: '≥1 Explicit Time Slot',
      labelBn: 'অন্তত ১টি নির্ধারিত সময়',
      passed: allHaveTimeSlot,
      detail: allHaveTimeSlot ? 'Time slots explicitly set' : 'Toggle ≥1 time slot per medicine',
    },
    {
      id: 'meal_rule',
      labelEn: 'Meal Rule Selected',
      labelBn: 'খাবার নিয়ম নির্বাচিত',
      passed: allHaveMealRule,
      detail: allHaveMealRule ? 'No unverified default' : 'Choose Before/After/With/Any Time',
    },
    {
      id: 'duration',
      labelEn: 'Valid Duration (1–90 days)',
      labelBn: 'সঠিক মেয়াদ (১–৯০ দিন)',
      passed: allHaveValidDuration,
      detail: allHaveValidDuration ? 'Integer days confirmed' : 'Duration must be 1–90 days',
    },
    {
      id: 'no_ambiguity',
      labelEn: 'No Ambiguity Flag',
      labelBn: 'কোনো অস্পষ্টতা নেই',
      passed: noAmbiguity,
      detail: noAmbiguity ? 'No prescriber referral active' : 'Blocked for prescriber clarification',
    },
    {
      id: 'pharmacist_verified',
      labelEn: 'Pharmacist Verified (Reg. 9.3)',
      labelBn: 'ফার্মাসিস্ট যাচাইকৃত',
      passed: globalVerified,
      detail: globalVerified ? 'Verified against Rx' : 'Confirm Reg. 9.3 verification box',
    },
  ];

  return {
    isValid: checks.every((c) => c.passed),
    checks,
  };
}
