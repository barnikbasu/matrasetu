import { MealTiming, MedicineForm, TimeSlots } from '../types/prescription';

const BENGALI_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

export function toBengaliNumber(input: number | string): string {
  const str = input.toString();
  return str.replace(/[0-9]/g, (digit) => BENGALI_DIGITS[parseInt(digit, 10)] ?? digit);
}

export function getFormLabelBn(form: MedicineForm): string {
  switch (form) {
    case 'tablet':
      return 'ট্যাবলেট (Tablet)';
    case 'capsule':
      return 'ক্যাপসুল (Capsule)';
    case 'syrup':
      return 'সিরাপ (Syrup)';
    case 'drops':
      return 'ড্রপস (Drops)';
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

export function getMealTimingLabel(timing: MealTiming | ''): { en: string; bn: string; descBn: string } {
  switch (timing) {
    case 'before_meal':
      return {
        en: 'Before Food',
        bn: 'খাওয়ার আগে (খালি পেটে)',
        descBn: 'খাওয়ার ৩০ মিনিট আগে জল দিয়ে খাবেন',
      };
    case 'after_meal':
      return {
        en: 'After Food',
        bn: 'খাওয়ার পরে (ভরা পেটে)',
        descBn: 'ভারী খাবার খাওয়ার ১০–১৫ মিনিট পর খাবেন',
      };
    case 'with_meal':
      return {
        en: 'With Food',
        bn: 'খাওয়ার সাথে',
        descBn: 'খাবারের মাঝখানে বা প্রথম গ্রাসের সাথে খাবেন',
      };
    case 'anytime':
      return {
        en: 'Anytime',
        bn: 'যে কোনো সময়',
        descBn: 'খাবারের সাথে কোনো কড়াকড়ি নেই',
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
      if (amount === '0.5' || amount === '1/2') return 'আধা (১/২) ট্যাবলেট';
      if (amount === '1') return '১টি ট্যাবলেট';
      if (amount === '1.5') return 'দেড় (১.৫) ট্যাবলেট';
      if (amount === '2') return '২টি ট্যাবলেট';
      return `${bnAmount}টি ট্যাবলেট`;
    case 'capsule':
      if (amount === '1') return '১টি ক্যাপসুল';
      return `${bnAmount}টি ক্যাপসুল`;
    case 'syrup':
      if (amount === '2.5') return '২.৫ মি.লি. (১/২ চামচ)';
      if (amount === '5') return '৫ মি.লি. (১ চামচ)';
      if (amount === '10') return '১০ মি.লি. (২ চামচ)';
      return `${bnAmount} মি.লি.`;
    case 'drops':
      return `${bnAmount} ফোঁটা`;
  }
}

export const COMMON_WARNINGS = [
  { id: 'water', bn: 'প্রচুর পরিষ্কার জল খান', en: 'Drink plenty of water' },
  { id: 'course', bn: 'পুরো কোর্স শেষ করুন (মাঝে বন্ধ করবেন না)', en: 'Complete full course' },
  { id: 'shake', bn: 'সেবনের আগে বোতল ভালো করে ঝাঁকিয়ে নিন', en: 'Shake bottle well before use' },
  { id: 'drowsy', bn: 'তন্দ্রাভাব বা ঘুম হতে পারে (গাড়ি চালাবেন না)', en: 'May cause drowsiness' },
  { id: 'no_milk', bn: 'দুধ বা অ্যান্টাসিডের সাথে খাবেন না', en: 'Avoid taking with milk or antacid' },
  { id: 'empty_stomach', bn: 'সকালে ঘুম থেকে উঠে খালি পেটে খাবেন', en: 'Take early morning on empty stomach' },
];
