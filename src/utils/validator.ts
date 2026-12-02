import { MedicineEntry } from '../types/prescription';

export interface ValidationError {
  medicineIndex: number;
  medicineName: string;
  field: string;
  messageEn: string;
  messageBn: string;
}

export function validateMedicine(med: MedicineEntry, index: number): ValidationError[] {
  const errors: ValidationError[] = [];
  const medDisplay = med.name.trim() || `ওষুধ #${index + 1}`;

  // 1. Name Check
  if (!med.name.trim() || med.name.trim().length < 2) {
    errors.push({
      medicineIndex: index,
      medicineName: medDisplay,
      field: 'name',
      messageEn: 'Medicine name is required (min 2 characters)',
      messageBn: 'ওষুধের সঠিক নাম লেখা আবশ্যক',
    });
  }

  // 2. Form Check
  if (!med.form) {
    errors.push({
      medicineIndex: index,
      medicineName: medDisplay,
      field: 'form',
      messageEn: 'Medicine form (Tablet/Capsule/Syrup/Drops) must be selected',
      messageBn: 'ওষুধের ধরন (ট্যাবলেট/সিরাপ ইত্যাদি) নির্বাচন করুন',
    });
  }

  // 3. Dose Amount Check
  const numDose = parseFloat(med.doseAmount);
  if (!med.doseAmount || isNaN(numDose) || numDose <= 0) {
    errors.push({
      medicineIndex: index,
      medicineName: medDisplay,
      field: 'doseAmount',
      messageEn: 'Valid dosage amount per intake is required',
      messageBn: 'প্রতি বারের সঠিক মাত্রা (ডোজ) নির্দিষ্ট করুন',
    });
  }

  // 4. Time Slots Check (At least one must be active)
  const hasSlot = med.slots.morning || med.slots.afternoon || med.slots.evening || med.slots.night;
  if (!hasSlot) {
    errors.push({
      medicineIndex: index,
      medicineName: medDisplay,
      field: 'slots',
      messageEn: 'At least one time-of-day slot (Morning/Afternoon/Evening/Night) must be toggled on',
      messageBn: 'দিনে অন্তত একটি সেবনের সময় (সকাল/দুপুর/বিকেল/রাত) নির্বাচন করুন',
    });
  }

  // 5. Meal Timing Check (Strict: No default pre-selected)
  if (!med.mealTiming) {
    errors.push({
      medicineIndex: index,
      medicineName: medDisplay,
      field: 'mealTiming',
      messageEn: 'Meal relation timing must be explicitly selected (Before/After/With Food/Anytime)',
      messageBn: 'খাওয়ার নিয়ম (খাওয়ার আগে/পরে/সাথে) নির্দিষ্ট করুন',
    });
  }

  // 6. Duration Check
  if (!med.durationDays || med.durationDays < 1 || med.durationDays > 90) {
    errors.push({
      medicineIndex: index,
      medicineName: medDisplay,
      field: 'durationDays',
      messageEn: 'Duration must be between 1 and 90 days',
      messageBn: 'মোট কত দিন খেতে হবে (১ থেকে ৯০ দিন) তা লিখুন',
    });
  }

  // 7. Pharmacist Verification Checkbox
  if (!med.pharmacistVerified) {
    errors.push({
      medicineIndex: index,
      medicineName: medDisplay,
      field: 'pharmacistVerified',
      messageEn: 'Mandatory Pharmacist Verification checkbox must be confirmed',
      messageBn: 'ফার্মাসিস্ট দ্বারা যাচাইকরণ নিশ্চিত করুন (চেকবক্স টিক দিন)',
    });
  }

  return errors;
}

export function validatePrescription(medicines: MedicineEntry[]): {
  isValid: boolean;
  errors: ValidationError[];
} {
  if (medicines.length === 0) {
    return {
      isValid: false,
      errors: [
        {
          medicineIndex: -1,
          medicineName: 'Prescription Slip',
          field: 'medicines',
          messageEn: 'At least 1 medicine must be added (maximum 5)',
          messageBn: 'অন্তত ১টি ওষুধ যোগ করতে হবে (সর্বোচ্চ ৫টি)',
        },
      ],
    };
  }

  if (medicines.length > 5) {
    return {
      isValid: false,
      errors: [
        {
          medicineIndex: -1,
          medicineName: 'Prescription Slip',
          field: 'medicines',
          messageEn: 'Maximum 5 medicines allowed per patient slip for safe comprehension',
          messageBn: 'নিরাপদ বোঝার স্বার্থে একটি স্লিপে সর্বোচ্চ ৫টি ওষুধ রাখা যাবে',
        },
      ],
    };
  }

  const allErrors: ValidationError[] = [];
  medicines.forEach((med, idx) => {
    const medErrors = validateMedicine(med, idx);
    allErrors.push(...medErrors);
  });

  return {
    isValid: allErrors.length === 0,
    errors: allErrors,
  };
}
