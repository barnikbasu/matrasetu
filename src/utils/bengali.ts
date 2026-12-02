import { MealTiming, MedicineForm, TimeSlots } from '../types/prescription';

const BENGALI_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

export function toBengaliNumber(input: number | string): string {
  const str = input.toString();
  return str.replace(/[0-9]/g, (digit) => BENGALI_DIGITS[parseInt(digit, 10)] ?? digit);
}

export function getFormLabelBn(form: MedicineForm): string {
  switch (form) {
    case 'tablet':
      return 'Tablet (ট্যাবলেট)';
    case 'capsule':
      return 'Capsule (ক্যাপসুল)';
    case 'syrup':
      return 'Syrup (সিরাপ)';
    case 'drops':
      return 'Drops (ড্রপস)';
  }
}

export function getFormNameBnOnly(form: MedicineForm): string {
  switch (form) {
    case 'tablet':
      return 'ট্যাবলেট';
    case 'capsule':
      return 'ক্যাপসুল';
    case 'syrup':
      return 'সিরাপ';
    case 'drops':
      return 'ড্রপস';
  }
}

export function getAllowedDosesForForm(form: MedicineForm): Array<{ value: string; label: string; labelBn: string }> {
  switch (form) {
    case 'tablet':
    case 'capsule':
      return [
        { value: '0.5', label: '0.5 (½)', labelBn: '১/২টি' },
        { value: '1', label: '1', labelBn: '১টি' },
        { value: '2', label: '2', labelBn: '২টি' },
      ];
    case 'syrup':
      return [
        { value: '2.5', label: '2.5 mL', labelBn: '২.৫ মি.লি.' },
        { value: '5', label: '5 mL', labelBn: '৫ মি.লি.' },
        { value: '10', label: '10 mL', labelBn: '১০ মি.লি.' },
      ];
    case 'drops':
      return [
        { value: '2', label: '2 drops', labelBn: '২ ফোঁটা' },
        { value: '5', label: '5 drops', labelBn: '৫ ফোঁটা' },
        { value: '10', label: '10 drops', labelBn: '১০ ফোঁটা' },
      ];
  }
}

export function isCompatibleFormAndDose(form: MedicineForm, doseAmount: string): boolean {
  const allowed = getAllowedDosesForForm(form).map((d) => d.value);
  return allowed.includes(doseAmount);
}

export function getMealTimingLabel(timing: MealTiming | ''): { en: string; bn: string; descBn: string } {
  switch (timing) {
    case 'before_meal':
      return {
        en: 'Before Food',
        bn: 'খাওয়ার আগে',
        descBn: 'খাওয়ার ৩০ মিনিট আগে খাবেন',
      };
    case 'after_meal':
      return {
        en: 'After Food',
        bn: 'খাওয়ার পরে',
        descBn: 'খাওয়ার ১০–১৫ মিনিট পরে খাবেন',
      };
    case 'with_meal':
      return {
        en: 'With Food',
        bn: 'খাওয়ার সাথে',
        descBn: 'খাবারের মাঝখানে বা সাথে খাবেন',
      };
    case 'anytime':
      return {
        en: 'Any Time',
        bn: 'যেকোনো সময়',
        descBn: 'খাবারের সাথে নির্দিষ্ট বাধ্যবাধকতা নেই',
      };
    default:
      return {
        en: 'Not Selected',
        bn: 'নির্বাচন করা হয়নি',
        descBn: '',
      };
  }
}

export function getSlotsSummaryBn(slots: TimeSlots): string {
  const parts: string[] = [];
  if (slots.morning) parts.push('সকাল');
  if (slots.afternoon) parts.push('দুপুর');
  if (slots.evening) parts.push('বিকেল');
  if (slots.night) parts.push('রাত');

  if (parts.length === 0) return 'কোনো সময় নির্দিষ্ট নেই';
  return parts.join(' + ');
}

export function getDoseDisplayBn(amount: string, form: MedicineForm): string {
  const bnAmount = toBengaliNumber(amount);
  switch (form) {
    case 'tablet':
      if (amount === '0.5') return 'আধা (১/২) ট্যাবলেট';
      if (amount === '1') return '১টি ট্যাবলেট';
      if (amount === '2') return '২টি ট্যাবলেট';
      return `${bnAmount}টি ট্যাবলেট`;
    case 'capsule':
      if (amount === '0.5') return 'আধা (১/২) ক্যাপসুল';
      if (amount === '1') return '১টি ক্যাপসুল';
      if (amount === '2') return '২টি ক্যাপসুল';
      return `${bnAmount}টি ক্যাপসুল`;
    case 'syrup':
      return `${bnAmount} মি.লি.`;
    case 'drops':
      return `${bnAmount} ফোঁটা`;
  }
}

export const SPECIAL_SAFETY_FLAGS = [
  {
    id: 'course',
    label: 'পুরো কোর্স শেষ করুন (Complete full course)',
  },
  {
    id: 'shake',
    label: 'খাওয়ার আগে ভালো করে ঝাঁকিয়ে নিন (Shake well before use)',
  },
  {
    id: 'drowsy',
    label: 'ঘুম ভাব হতে পারে (May cause drowsiness)',
  },
] as const;
