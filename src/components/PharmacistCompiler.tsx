import React, { useState } from 'react';
import { MedicineEntry, MedicineForm, MealTiming, PatientSlip } from '../types/prescription';
import { MOCK_PRESCRIPTIONS } from '../data/mockPrescriptions';
import { validatePrescription, ValidationError } from '../utils/validator';
import { COMMON_WARNINGS, toBengaliNumber } from '../utils/bengali';
import { SunriseIcon, NoonSunIcon, SunsetIcon, NightMoonIcon } from './VisualIcons';
import {
  AlertTriangle,
  Plus,
  Trash2,
  CheckCircle2,
  FileCheck2,
  ShieldAlert,
  Sparkles,
  RotateCcw,
  Info,
} from 'lucide-react';

interface PharmacistCompilerProps {
  onCompileSlip: (slip: PatientSlip, durationSec: number) => void;
  onFlagAmbiguous: (reason: string, details?: string[]) => void;
  initialSlip?: PatientSlip | null;
}

const EMPTY_MEDICINE = (): MedicineEntry => ({
  id: `med-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
  name: '',
  form: 'tablet',
  doseAmount: '1',
  doseUnit: 'ট্যাবলেট',
  slots: { morning: false, afternoon: false, evening: false, night: false },
  mealTiming: '', // Strictly empty: no default!
  durationDays: 3,
  warnings: [],
  pharmacistVerified: false,
});

export const PharmacistCompiler: React.FC<PharmacistCompilerProps> = ({
  onCompileSlip,
  onFlagAmbiguous,
}) => {
  const [startTime] = useState<number>(Date.now());
  const [patientAgeGroup, setPatientAgeGroup] = useState<'adult' | 'pediatric' | 'elderly'>('adult');
  const [medicines, setMedicines] = useState<MedicineEntry[]>([
    {
      ...EMPTY_MEDICINE(),
      name: 'Paracetamol 650 mg',
      slots: { morning: true, afternoon: false, evening: false, night: true },
      mealTiming: 'after_meal',
      durationDays: 3,
      pharmacistVerified: true,
    },
  ]);

  // Ambiguity flag modal
  const [showAmbiguousModal, setShowAmbiguousModal] = useState(false);
  const [ambiguityReason, setAmbiguityReason] = useState(
    'হাতের লেখা অপাঠ্য বা ওষুধের মাত্রা ও সময় স্পষ্ট নয় (Handwriting illegible / dose and frequency unspecified)'
  );

  // Validation output
  const validation = validatePrescription(medicines);

  // Load Mock Prescription handler
  const handleLoadMock = (mockId: string) => {
    const mock = MOCK_PRESCRIPTIONS.find((m) => m.id === mockId);
    if (!mock) return;

    if (mock.isAmbiguous && mock.ambiguityDetails) {
      // Trigger Ambiguity Hard Block directly
      onFlagAmbiguous(mock.ambiguityDetails.reasonBn, mock.ambiguityDetails.flaggedFields);
      return;
    }

    if (mock.medicines) {
      setPatientAgeGroup(mock.patientAgeGroup);
      const loaded: MedicineEntry[] = mock.medicines.map((m, idx) => ({
        ...m,
        id: `med-${Date.now()}-${idx}`,
      }));
      setMedicines(loaded);
    }
  };

  // Medicine operations
  const handleAddMedicine = () => {
    if (medicines.length >= 5) return;
    setMedicines([...medicines, EMPTY_MEDICINE()]);
  };

  const handleRemoveMedicine = (id: string) => {
    if (medicines.length <= 1) return;
    setMedicines(medicines.filter((m) => m.id !== id));
  };

  const updateMedicine = (id: string, patch: Partial<MedicineEntry>) => {
    setMedicines(
      medicines.map((med) => {
        if (med.id !== id) return med;
        const updated = { ...med, ...patch };

        // Auto sync dose unit with form
        if (patch.form) {
          if (patch.form === 'tablet') {
            updated.doseUnit = 'ট্যাবলেট';
            if (!['0.5', '1', '1.5', '2'].includes(updated.doseAmount)) updated.doseAmount = '1';
          } else if (patch.form === 'capsule') {
            updated.doseUnit = 'ক্যাপসুল';
            updated.doseAmount = '1';
          } else if (patch.form === 'syrup') {
            updated.doseUnit = 'মি.লি. (চামচ)';
            if (!['2.5', '5', '10'].includes(updated.doseAmount)) updated.doseAmount = '5';
          } else if (patch.form === 'drops') {
            updated.doseUnit = 'ফোঁটা';
            if (!['2', '3', '5'].includes(updated.doseAmount)) updated.doseAmount = '2';
          }
        }

        return updated;
      })
    );
  };

  const handleToggleSlot = (medId: string, slotKey: keyof MedicineEntry['slots']) => {
    const med = medicines.find((m) => m.id === medId);
    if (!med) return;
    updateMedicine(medId, {
      slots: { ...med.slots, [slotKey]: !med.slots[slotKey] },
    });
  };

  const handleToggleWarning = (medId: string, warningBn: string) => {
    const med = medicines.find((m) => m.id === medId);
    if (!med) return;
    const exists = med.warnings.includes(warningBn);
    const newWarnings = exists
      ? med.warnings.filter((w) => w !== warningBn)
      : [...med.warnings, warningBn];
    updateMedicine(medId, { warnings: newWarnings });
  };

  // Final compile action
  const handleCompile = () => {
    if (!validation.isValid) return;

    const compilationTimeSec = (Date.now() - startTime) / 1000;
    const slipNumber = `MS-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

    const slip: PatientSlip = {
      id: `slip-${Date.now()}`,
      slipNumber,
      createdAt: Date.now(),
      patientAgeGroup,
      medicines,
      isAmbiguous: false,
      teachBackStatus: 'pending',
      teachBackAttempts: 0,
    };

    onCompileSlip(slip, compilationTimeSec);
  };

  return (
    <div className="space-y-6">
      {/* Top Prescription Action Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              দ্রুত নমুনা লোড করুন:
            </span>
            <select
              defaultValue=""
              onChange={(e) => {
                if (e.target.value) {
                  handleLoadMock(e.target.value);
                  e.target.value = '';
                }
              }}
              className="text-xs bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-1.5 text-slate-800 font-medium hover:bg-slate-100 transition-colors cursor-pointer focus:ring-2 focus:ring-teal-600 focus:outline-hidden"
              aria-label="Load Mock Prescription"
            >
              <option value="" disabled>
                নমুনা প্রেসক্রিপশন বেছে নিন (Select Mock)...
              </option>
              {MOCK_PRESCRIPTIONS.map((mock) => (
                <option key={mock.id} value={mock.id}>
                  {mock.isAmbiguous ? '⚠️ [নিরাপত্তা ব্লকার] ' : '📋 '}
                  {mock.title}
                </option>
              ))}
            </select>
          </div>

          {/* Ambiguity Hard Flagging Button */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowAmbiguousModal(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-rose-50 border border-rose-300 text-rose-700 hover:bg-rose-100 rounded-lg text-xs font-semibold transition-colors"
              title="Flag prescription as unsafe or ambiguous"
            >
              <ShieldAlert className="w-4 h-4 text-rose-600" />
              <span>প্রেসক্রিপশনে অসঙ্গতি বা অস্পষ্টতা জানান (Flag Ambiguity)</span>
            </button>
          </div>
        </div>
      </div>

      {/* Patient Category Segmented Bar */}
      <div className="bg-slate-100 p-1.5 rounded-xl flex items-center justify-between gap-2 max-w-md">
        <span className="text-xs font-medium text-slate-600 pl-2">রোগীর শ্রেণি:</span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setPatientAgeGroup('adult')}
            className={`px-3 py-1 text-xs font-medium rounded-lg transition-colors ${
              patientAgeGroup === 'adult'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            প্রাপ্তবয়স্ক (Adult)
          </button>
          <button
            type="button"
            onClick={() => setPatientAgeGroup('pediatric')}
            className={`px-3 py-1 text-xs font-medium rounded-lg transition-colors ${
              patientAgeGroup === 'pediatric'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            শিশু (Pediatric)
          </button>
          <button
            type="button"
            onClick={() => setPatientAgeGroup('elderly')}
            className={`px-3 py-1 text-xs font-medium rounded-lg transition-colors ${
              patientAgeGroup === 'elderly'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            প্রবীণ (Elderly)
          </button>
        </div>
      </div>

      {/* Medicines Structured Input List */}
      <div className="space-y-4">
        {medicines.map((med, index) => {
          const medErrors = validation.errors.filter((e) => e.medicineIndex === index);

          return (
            <div
              key={med.id}
              className={`bg-white border rounded-xl p-5 shadow-xs transition-all ${
                medErrors.length > 0 ? 'border-amber-300 ring-1 ring-amber-200' : 'border-slate-200'
              }`}
            >
              {/* Medicine Item Header */}
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-md bg-teal-100 text-teal-800 text-xs font-bold flex items-center justify-center font-bengali">
                    {toBengaliNumber(index + 1)}
                  </span>
                  <span className="text-sm font-semibold text-slate-800 font-bengali">
                    ওষুধ #{toBengaliNumber(index + 1)}
                  </span>
                  {med.pharmacistVerified && (
                    <span className="text-[11px] text-teal-700 font-medium bg-teal-50 px-2 py-0.5 rounded-sm flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3 text-teal-600" /> ফার্মাসিস্ট পরীক্ষিত
                    </span>
                  )}
                </div>

                {medicines.length > 1 && (
                  <button
                    onClick={() => handleRemoveMedicine(med.id)}
                    className="text-slate-400 hover:text-rose-600 p-1 rounded-md hover:bg-rose-50 transition-colors"
                    title="Remove medicine"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Grid 1: Name, Form, Dose */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                {/* Medicine Name */}
                <div className="md:col-span-5">
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    ওষুধের নাম ও ক্ষমতা (Medicine Name & Strength) *
                  </label>
                  <input
                    type="text"
                    value={med.name}
                    onChange={(e) => updateMedicine(med.id, { name: e.target.value })}
                    placeholder="যেমন: Paracetamol 500mg, Amoxicillin 500mg..."
                    className="w-full text-sm px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-600 focus:outline-hidden"
                  />
                </div>

                {/* Form Selection */}
                <div className="md:col-span-3">
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    ওষুধের ধরন (Form) *
                  </label>
                  <select
                    value={med.form}
                    onChange={(e) =>
                      updateMedicine(med.id, { form: e.target.value as MedicineForm })
                    }
                    className="w-full text-sm px-3 py-2 border border-slate-300 rounded-lg bg-white focus:ring-2 focus:ring-teal-600 focus:outline-hidden cursor-pointer"
                  >
                    <option value="tablet">ট্যাবলেট (Tablet)</option>
                    <option value="capsule">ক্যাপসুল (Capsule)</option>
                    <option value="syrup">সিরাপ (Syrup)</option>
                    <option value="drops">ড্রপস (Drops)</option>
                  </select>
                </div>

                {/* Dose per Intake */}
                <div className="md:col-span-4">
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    প্রতিবারের মাত্রা (Dose per Intake) *
                  </label>
                  <div className="flex items-center gap-1.5">
                    {med.form === 'tablet' && (
                      <div className="grid grid-cols-4 gap-1 w-full">
                        {['0.5', '1', '1.5', '2'].map((amt) => (
                          <button
                            key={amt}
                            type="button"
                            onClick={() => updateMedicine(med.id, { doseAmount: amt })}
                            className={`py-1.5 text-xs font-semibold rounded-md border transition-colors ${
                              med.doseAmount === amt
                                ? 'bg-teal-700 text-white border-teal-700'
                                : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                            }`}
                          >
                            {amt === '0.5' ? '১/২' : toBengaliNumber(amt)}
                          </button>
                        ))}
                      </div>
                    )}

                    {med.form === 'capsule' && (
                      <div className="grid grid-cols-2 gap-1 w-full">
                        {['1', '2'].map((amt) => (
                          <button
                            key={amt}
                            type="button"
                            onClick={() => updateMedicine(med.id, { doseAmount: amt })}
                            className={`py-1.5 text-xs font-semibold rounded-md border transition-colors ${
                              med.doseAmount === amt
                                ? 'bg-teal-700 text-white border-teal-700'
                                : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                            }`}
                          >
                            {toBengaliNumber(amt)} ক্যাপসুল
                          </button>
                        ))}
                      </div>
                    )}

                    {med.form === 'syrup' && (
                      <div className="grid grid-cols-3 gap-1 w-full">
                        {[
                          { val: '2.5', label: '২.৫ ml (½ চামচ)' },
                          { val: '5', label: '৫ ml (১ চামচ)' },
                          { val: '10', label: '১০ ml (২ চামচ)' },
                        ].map((item) => (
                          <button
                            key={item.val}
                            type="button"
                            onClick={() => updateMedicine(med.id, { doseAmount: item.val })}
                            className={`py-1.5 px-1 text-xs font-semibold rounded-md border transition-colors text-center ${
                              med.doseAmount === item.val
                                ? 'bg-teal-700 text-white border-teal-700'
                                : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                            }`}
                          >
                            {item.label}
                          </button>
                        ))}
                      </div>
                    )}

                    {med.form === 'drops' && (
                      <div className="grid grid-cols-3 gap-1 w-full">
                        {['2', '3', '5'].map((amt) => (
                          <button
                            key={amt}
                            type="button"
                            onClick={() => updateMedicine(med.id, { doseAmount: amt })}
                            className={`py-1.5 text-xs font-semibold rounded-md border transition-colors ${
                              med.doseAmount === amt
                                ? 'bg-teal-700 text-white border-teal-700'
                                : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                            }`}
                          >
                            {toBengaliNumber(amt)} ফোঁটা
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Grid 2: Explicit Time Slots */}
              <div className="mt-4 pt-4 border-t border-slate-100">
                <label className="block text-xs font-medium text-slate-700 mb-2">
                  দিনের কোন কোন সময়ে খাবেন? (Time-of-Day Slots) *
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {/* Morning */}
                  <button
                    type="button"
                    onClick={() => handleToggleSlot(med.id, 'morning')}
                    className={`flex items-center justify-between p-2.5 rounded-lg border text-left transition-all ${
                      med.slots.morning
                        ? 'bg-amber-50 border-amber-400 text-amber-950 font-medium ring-1 ring-amber-300'
                        : 'bg-slate-50 border-slate-200 text-slate-500 hover:bg-slate-100'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <SunriseIcon className={`w-5 h-5 ${med.slots.morning ? 'text-amber-600' : 'text-slate-400'}`} />
                      <div>
                        <div className="text-xs font-bold font-bengali">সকাল</div>
                        <div className="text-[10px] text-slate-500">Morning (০৮:০০)</div>
                      </div>
                    </div>
                    <span className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center ${
                      med.slots.morning ? 'bg-amber-600 border-amber-600 text-white' : 'border-slate-300'
                    }`}>
                      {med.slots.morning && <span className="text-[9px]">✓</span>}
                    </span>
                  </button>

                  {/* Afternoon */}
                  <button
                    type="button"
                    onClick={() => handleToggleSlot(med.id, 'afternoon')}
                    className={`flex items-center justify-between p-2.5 rounded-lg border text-left transition-all ${
                      med.slots.afternoon
                        ? 'bg-yellow-50 border-yellow-400 text-yellow-950 font-medium ring-1 ring-yellow-300'
                        : 'bg-slate-50 border-slate-200 text-slate-500 hover:bg-slate-100'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <NoonSunIcon className={`w-5 h-5 ${med.slots.afternoon ? 'text-yellow-600' : 'text-slate-400'}`} />
                      <div>
                        <div className="text-xs font-bold font-bengali">দুপুর</div>
                        <div className="text-[10px] text-slate-500">Noon (০১:৩০)</div>
                      </div>
                    </div>
                    <span className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center ${
                      med.slots.afternoon ? 'bg-yellow-600 border-yellow-600 text-white' : 'border-slate-300'
                    }`}>
                      {med.slots.afternoon && <span className="text-[9px]">✓</span>}
                    </span>
                  </button>

                  {/* Evening */}
                  <button
                    type="button"
                    onClick={() => handleToggleSlot(med.id, 'evening')}
                    className={`flex items-center justify-between p-2.5 rounded-lg border text-left transition-all ${
                      med.slots.evening
                        ? 'bg-orange-50 border-orange-400 text-orange-950 font-medium ring-1 ring-orange-300'
                        : 'bg-slate-50 border-slate-200 text-slate-500 hover:bg-slate-100'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <SunsetIcon className={`w-5 h-5 ${med.slots.evening ? 'text-orange-600' : 'text-slate-400'}`} />
                      <div>
                        <div className="text-xs font-bold font-bengali">বিকেল</div>
                        <div className="text-[10px] text-slate-500">Evening (০৬:০০)</div>
                      </div>
                    </div>
                    <span className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center ${
                      med.slots.evening ? 'bg-orange-600 border-orange-600 text-white' : 'border-slate-300'
                    }`}>
                      {med.slots.evening && <span className="text-[9px]">✓</span>}
                    </span>
                  </button>

                  {/* Night */}
                  <button
                    type="button"
                    onClick={() => handleToggleSlot(med.id, 'night')}
                    className={`flex items-center justify-between p-2.5 rounded-lg border text-left transition-all ${
                      med.slots.night
                        ? 'bg-indigo-50 border-indigo-400 text-indigo-950 font-medium ring-1 ring-indigo-300'
                        : 'bg-slate-50 border-slate-200 text-slate-500 hover:bg-slate-100'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <NightMoonIcon className={`w-5 h-5 ${med.slots.night ? 'text-indigo-600' : 'text-slate-400'}`} />
                      <div>
                        <div className="text-xs font-bold font-bengali">রাত</div>
                        <div className="text-[10px] text-slate-500">Night (০৯:৩০)</div>
                      </div>
                    </div>
                    <span className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center ${
                      med.slots.night ? 'bg-indigo-600 border-indigo-600 text-white' : 'border-slate-300'
                    }`}>
                      {med.slots.night && <span className="text-[9px]">✓</span>}
                    </span>
                  </button>
                </div>
              </div>

              {/* Grid 3: Meal Timing & Duration */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4 mt-4 pt-4 border-t border-slate-100">
                {/* Meal Timing (No default!) */}
                <div className="md:col-span-8">
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-medium text-slate-700">
                      খাওয়ার সাথে নিয়ম (Meal Timing) *
                    </label>
                    {!med.mealTiming && (
                      <span className="text-[11px] font-semibold text-rose-600">
                        বাধ্যতামূলক নির্বাচন করুন (Required)
                      </span>
                    )}
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                    {[
                      { key: 'before_meal', label: 'খাওয়ার আগে', sub: 'Before food' },
                      { key: 'after_meal', label: 'খাওয়ার পরে', sub: 'After food' },
                      { key: 'with_meal', label: 'খাওয়ার সাথে', sub: 'With food' },
                      { key: 'anytime', label: 'যে কোনো সময়', sub: 'Anytime' },
                    ].map((opt) => (
                      <button
                        key={opt.key}
                        type="button"
                        onClick={() =>
                          updateMedicine(med.id, { mealTiming: opt.key as MealTiming })
                        }
                        className={`p-2 rounded-lg border text-center transition-all ${
                          med.mealTiming === opt.key
                            ? 'bg-teal-700 border-teal-700 text-white shadow-xs'
                            : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        <div className="text-xs font-bold font-bengali">{opt.label}</div>
                        <div className={`text-[10px] ${med.mealTiming === opt.key ? 'text-teal-100' : 'text-slate-500'}`}>
                          {opt.sub}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Duration in Days */}
                <div className="md:col-span-4">
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    মোট কত দিন খাবেন? (Duration in Days) *
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min="1"
                      max="90"
                      value={med.durationDays}
                      onChange={(e) =>
                        updateMedicine(med.id, {
                          durationDays: Math.max(1, parseInt(e.target.value) || 1),
                        })
                      }
                      className="w-20 text-sm font-semibold px-3 py-2 border border-slate-300 rounded-lg text-center focus:ring-2 focus:ring-teal-600 focus:outline-hidden"
                    />
                    <div className="flex items-center gap-1">
                      {[3, 5, 7, 14].map((d) => (
                        <button
                          key={d}
                          type="button"
                          onClick={() => updateMedicine(med.id, { durationDays: d })}
                          className={`px-2 py-1.5 text-xs font-medium rounded-md border ${
                            med.durationDays === d
                              ? 'bg-teal-50 border-teal-600 text-teal-800'
                              : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                          }`}
                        >
                          {toBengaliNumber(d)} দিন
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Special Warnings & Pharmacist Verification Checkbox */}
              <div className="mt-4 pt-4 border-t border-slate-100 space-y-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">
                    প্রয়োজনীয় সতর্কতা (Special Patient Warnings)
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {COMMON_WARNINGS.map((warn) => {
                      const isSelected = med.warnings.includes(warn.bn);
                      return (
                        <button
                          key={warn.id}
                          type="button"
                          onClick={() => handleToggleWarning(med.id, warn.bn)}
                          className={`text-xs px-2.5 py-1 rounded-md border transition-colors ${
                            isSelected
                              ? 'bg-teal-50 border-teal-500 text-teal-900 font-medium'
                              : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                          }`}
                        >
                          {isSelected ? '✓ ' : '+ '}
                          {warn.bn}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Mandatory Pharmacist Verified Checkbox */}
                <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 flex items-center justify-between">
                  <label className="flex items-center gap-2 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={med.pharmacistVerified}
                      onChange={(e) =>
                        updateMedicine(med.id, { pharmacistVerified: e.target.checked })
                      }
                      className="w-4 h-4 text-teal-600 rounded-sm border-slate-300 focus:ring-teal-500"
                    />
                    <span className="text-xs font-semibold text-slate-800">
                      ফার্মাসিস্ট দ্বারা মূল প্রেসক্রিপশনের সাথে মাত্রা ও নিরাপত্তা যাচাই করা হয়েছে (Pharmacist Verified) *
                    </span>
                  </label>
                  {!med.pharmacistVerified && (
                    <span className="text-[11px] text-amber-700 font-medium">যাচাই আবশ্যক</span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Medicine Button (up to 5) */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={handleAddMedicine}
          disabled={medicines.length >= 5}
          className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg border transition-colors ${
            medicines.length < 5
              ? 'bg-white border-slate-300 text-slate-800 hover:bg-slate-50'
              : 'opacity-50 cursor-not-allowed bg-slate-100 text-slate-400 border-slate-200'
          }`}
        >
          <Plus className="w-4 h-4" />
          <span>আরেকটি ওষুধ যোগ করুন (Add Medicine {toBengaliNumber(medicines.length)}/৫)</span>
        </button>
        <span className="text-xs text-slate-500">
          সর্বোচ্চ ৫টি ওষুধ পর্যন্ত এক স্লিপে যোগ করা যাবে
        </span>
      </div>

      {/* Deterministic Validation & Compilation Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h4 className="text-sm font-semibold text-slate-900">
              নিরাপত্তা যাচাই ও স্লিপ কম্পাইলার (Safety Guard & Slip Compiler)
            </h4>
            <p className="text-xs text-slate-500 mt-0.5">
              সমস্ত ক্ষেত্র সঠিকভাবে পূরণ ও ফার্মাসিস্ট কর্তৃক যাচাই হওয়ার পরই স্লিপ চূড়ান্ত হবে।
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleCompile}
              disabled={!validation.isValid}
              className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold shadow-xs transition-all ${
                validation.isValid
                  ? 'bg-teal-700 hover:bg-teal-800 text-white cursor-pointer active:scale-98'
                  : 'bg-slate-200 text-slate-400 cursor-not-allowed border border-slate-300'
              }`}
            >
              <FileCheck2 className="w-4 h-4" />
              <span>স্লিপ তৈরি করুন (Compile Bengali Slip)</span>
            </button>
          </div>
        </div>

        {/* Validation Errors Box if invalid */}
        {!validation.isValid && (
          <div className="mt-4 p-3.5 bg-amber-50 border border-amber-200 rounded-lg">
            <div className="flex items-center gap-2 text-amber-800 text-xs font-bold mb-2">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
              <span>স্লিপ কম্পাইল করতে নিচের নিরাপত্তা শর্তগুলো পূরণ করুন:</span>
            </div>
            <ul className="text-xs text-amber-900 space-y-1 pl-6 list-disc">
              {validation.errors.map((err, i) => (
                <li key={i}>
                  <strong className="font-semibold">{err.medicineName}:</strong> {err.messageBn} ({err.messageEn})
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Ambiguity Flagging Modal */}
      {showAmbiguousModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="bg-white rounded-xl max-w-lg w-full p-6 shadow-2xl border border-rose-200 text-slate-900">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-rose-100 flex items-center justify-center shrink-0">
                <ShieldAlert className="w-6 h-6 text-rose-600" />
              </div>
              <div className="space-y-1">
                <h3 className="text-lg font-bold text-rose-900">
                  প্রেসক্রিপশন অসঙ্গতি ফ্ল্যাগ করুন (Return to Prescriber)
                </h3>
                <p className="text-xs text-slate-600">
                  হাতের লেখা অপাঠ্য বা ওষুধের মাত্রায় কোনো সন্দেহ থাকলে স্লিপ কম্পাইল করা চিকিৎসাগতভাবে সম্পূর্ণ নিষিদ্ধ।
                </p>
              </div>
            </div>

            <div className="mt-4 space-y-3">
              <label className="block text-xs font-semibold text-slate-700">
                অসঙ্গতি বা বিপদের কারণ নির্বাচন করুন:
              </label>
              <textarea
                value={ambiguityReason}
                onChange={(e) => setAmbiguityReason(e.target.value)}
                rows={3}
                className="w-full text-xs p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-rose-500 focus:outline-hidden"
              />

              <div className="space-y-1.5 text-xs text-slate-600 bg-slate-50 p-3 rounded-lg border border-slate-200">
                <p className="font-semibold text-slate-700">ফ্ল্যাগ করার পর কী ঘটবে:</p>
                <p>• স্লিপ কম্পাইলেশন সাথে সাথে স্থগিত করা হবে।</p>
                <p>• রোগীকে মূল চিকিৎসকের কাছে ফেরত পাঠানোর নোটিশ প্রদর্শন করা হবে।</p>
                <p>• পাইলট মূল্যায়ন ডেটাতে ১টি 'বিপজ্জনক অসঙ্গতি প্রতিরোধ' হিসেবে রেকর্ড হবে।</p>
              </div>
            </div>

            <div className="mt-5 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAmbiguousModal(false)}
                className="px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg"
              >
                বাতিল (Cancel)
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowAmbiguousModal(false);
                  onFlagAmbiguous(ambiguityReason);
                }}
                className="px-4 py-2 text-xs font-semibold bg-rose-600 hover:bg-rose-700 text-white rounded-lg transition-colors"
              >
                নিশ্চিত করুন ও চিকিৎসকের কাছে পাঠান
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
