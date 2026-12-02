import React, { useState } from 'react';
import { MedicineEntry, MedicineForm, MealTiming, PatientSlip } from '../types/prescription';
import { MOCK_PRESCRIPTIONS } from '../data/mockPrescriptions';
import { evaluateDeterministicChecks } from '../utils/validator';
import {
  getAllowedDosesForForm,
  SPECIAL_SAFETY_FLAGS,
  toBengaliNumber,
} from '../utils/bengali';
import { SunriseIcon, NoonSunIcon, SunsetIcon, NightMoonIcon } from './VisualIcons';
import {
  Plus,
  Trash2,
  CheckCircle2,
  XCircle,
  FileCheck2,
  ShieldAlert,
  AlertOctagon,
  Printer,
  RotateCcw,
} from 'lucide-react';

interface PharmacistCompilerProps {
  onCompileSlip: (slip: PatientSlip, durationSec: number) => void;
  onAmbiguousIntercepted: () => void;
}

const createEmptyMedicine = (): MedicineEntry => ({
  id: `med-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
  name: '',
  nameBn: '',
  form: 'tablet',
  doseAmount: '1',
  doseUnit: 'ট্যাবলেট',
  slots: { morning: false, afternoon: false, evening: false, night: false },
  mealTiming: '',
  durationDays: 5,
  warnings: [],
  pharmacistVerified: false,
});

export const PharmacistCompiler: React.FC<PharmacistCompilerProps> = ({
  onCompileSlip,
  onAmbiguousIntercepted,
}) => {
  const [startTime, setStartTime] = useState<number>(() => Date.now());
  const [activeCaseId, setActiveCaseId] = useState<string>('case-a-adult');
  const [patientAgeGroup, setPatientAgeGroup] = useState<'adult' | 'pediatric' | 'elderly'>('adult');

  // Preload Case A structure initially (with pharmacistVerified unchecked so pharmacist explicitly verifies, or ready to inspect)
  const [medicines, setMedicines] = useState<MedicineEntry[]>(() =>
    MOCK_PRESCRIPTIONS[0].medicines.map((m, idx) => ({
      ...m,
      id: `med-init-${idx}`,
      pharmacistVerified: false,
    }))
  );
  const [globalVerified, setGlobalVerified] = useState<boolean>(false);

  // Ambiguous Safety Hard-Block State
  const [isAmbiguousFlagged, setIsAmbiguousFlagged] = useState<boolean>(false);
  const [ambiguityReason, setAmbiguityReason] = useState<string>('');
  const [ambiguityFields, setAmbiguityFields] = useState<string[]>([]);
  const [showFlagModal, setShowFlagModal] = useState<boolean>(false);
  const [customFlagReason, setCustomFlagReason] = useState<string>(
    'Illegible frequency shorthand / unclear dose or missing meal rule on physical prescription. Return to prescriber for clarification.'
  );

  // Live 7-check deterministic evaluation
  const validation = evaluateDeterministicChecks(medicines, isAmbiguousFlagged, globalVerified);

  const handleLoadCase = (mockId: string) => {
    const mock = MOCK_PRESCRIPTIONS.find((m) => m.id === mockId);
    if (!mock) return;

    setActiveCaseId(mock.id);
    setPatientAgeGroup(mock.patientAgeGroup);
    setStartTime(Date.now());

    const loadedMeds: MedicineEntry[] = mock.medicines.map((m, idx) => ({
      ...m,
      id: `med-${Date.now()}-${idx}`,
    }));
    setMedicines(loadedMeds);

    if (mock.isAmbiguous && mock.ambiguityDetails) {
      setIsAmbiguousFlagged(true);
      setAmbiguityReason(mock.ambiguityDetails.reason);
      setAmbiguityFields(mock.ambiguityDetails.flaggedFields);
      setGlobalVerified(false);
      onAmbiguousIntercepted();
    } else {
      setIsAmbiguousFlagged(false);
      setAmbiguityReason('');
      setAmbiguityFields([]);
      setGlobalVerified(false);
    }
  };

  const handleClearAmbiguity = () => {
    setIsAmbiguousFlagged(false);
    setAmbiguityReason('');
    setAmbiguityFields([]);
  };

  const handleTriggerAmbiguityFlag = () => {
    setIsAmbiguousFlagged(true);
    setAmbiguityReason(customFlagReason.trim() || 'Ambiguous or illegible prescription flagged by pharmacist.');
    setAmbiguityFields([
      'Pharmacist-flagged clinical ambiguity',
      'Prescriber clarification required prior to dispensing',
    ]);
    setGlobalVerified(false);
    setShowFlagModal(false);
    onAmbiguousIntercepted();
  };

  const handleAddMedicine = () => {
    if (medicines.length >= 5) return;
    setMedicines([...medicines, createEmptyMedicine()]);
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

        if (patch.form) {
          const allowed = getAllowedDosesForForm(patch.form);
          const isCurrentDoseAllowed = allowed.some((d) => d.value === updated.doseAmount);
          if (!isCurrentDoseAllowed) {
            // Default to middle/standard option for the selected form
            updated.doseAmount =
              patch.form === 'syrup' ? '5' : patch.form === 'drops' ? '2' : '1';
          }
          updated.doseUnit =
            patch.form === 'tablet'
              ? 'ট্যাবলেট'
              : patch.form === 'capsule'
              ? 'ক্যাপসুল'
              : patch.form === 'syrup'
              ? 'মি.লি.'
              : 'ফোঁটা';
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

  const handleToggleWarning = (medId: string, flagLabel: string) => {
    const med = medicines.find((m) => m.id === medId);
    if (!med) return;
    const exists = med.warnings.includes(flagLabel);
    updateMedicine(medId, {
      warnings: exists
        ? med.warnings.filter((w) => w !== flagLabel)
        : [...med.warnings, flagLabel],
    });
  };

  const handleCompile = () => {
    if (!validation.isValid) return;

    const compilationTimeSec = Math.max(1, (Date.now() - startTime) / 1000);
    const serialNum = Math.floor(1000 + Math.random() * 9000);

    const slip: PatientSlip = {
      id: `slip-${Date.now()}`,
      slipNumber: `MS-DEMO-${serialNum}`,
      createdAt: Date.now(),
      patientAgeGroup,
      medicines: medicines.map((m) => ({ ...m, pharmacistVerified: true })),
      isAmbiguous: false,
      teachBackStatus: 'pending',
      teachBackAttempts: 0,
    };

    onCompileSlip(slip, compilationTimeSec);
  };

  return (
    <div className="space-y-6">
      {/* Top Quick-Load Bar */}
      <section className="bg-white border border-[#CBD5E1] rounded-lg p-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="text-sm font-semibold text-[#0B2545] whitespace-nowrap">
            Load Fictional OPD Case:
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {MOCK_PRESCRIPTIONS.map((mock) => {
              const isSelected = activeCaseId === mock.id;
              const isBlockCase = mock.isAmbiguous;
              return (
                <button
                  key={mock.id}
                  type="button"
                  onClick={() => handleLoadCase(mock.id)}
                  className={`px-3.5 py-2 rounded-md text-xs font-semibold border transition-colors cursor-pointer ${
                    isBlockCase
                      ? isSelected
                        ? 'bg-[#B91C1C] text-white border-[#B91C1C]'
                        : 'bg-[#FEF2F2] text-[#B91C1C] border-[#FCA5A5] hover:bg-red-100'
                      : isSelected
                      ? 'bg-[#0B2545] text-white border-[#0B2545]'
                      : 'bg-slate-50 text-slate-800 border-[#CBD5E1] hover:bg-slate-100'
                  }`}
                >
                  {mock.shortLabel}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Deterministic Hard-Block Banner */}
      {isAmbiguousFlagged && (
        <section
          role="alert"
          className="bg-[#FEF2F2] border-2 border-[#B91C1C] rounded-lg p-5 text-slate-900"
        >
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="w-11 h-11 rounded-lg bg-[#B91C1C] text-white flex items-center justify-center shrink-0">
                <AlertOctagon className="w-6 h-6" />
              </div>
              <div className="space-y-1.5">
                <div className="text-xs font-bold uppercase tracking-wider text-[#B91C1C]">
                  Deterministic Safety Hard-Block Active
                </div>
                <h2 className="text-lg font-bold text-[#991B1B]">
                  COMPILATION BLOCKED — RETURN TO PRESCRIBER FOR CLARIFICATION
                </h2>
                <p className="text-sm text-slate-800 font-medium leading-relaxed">
                  {ambiguityReason}
                </p>
                {ambiguityFields.length > 0 && (
                  <ul className="pt-1 text-xs text-[#991B1B] space-y-1 list-disc pl-5 font-medium">
                    {ambiguityFields.map((field, i) => (
                      <li key={i}>{field}</li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0 no-print">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md text-xs font-semibold bg-[#B91C1C] hover:bg-red-800 text-white cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Clarification Note</span>
              </button>
              <button
                type="button"
                onClick={handleClearAmbiguity}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md text-xs font-semibold bg-white border border-[#FCA5A5] text-[#B91C1C] hover:bg-red-50 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Clear Block & Resume Entry</span>
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Main 2-Column Workspace: Left Form (8 cols) + Right Live Deterministic Validation Panel (4 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Structured Pharmacist Entry */}
        <div className="lg:col-span-8 space-y-5">
          {/* Patient Cohort Header Strip */}
          <div className="bg-white border border-[#CBD5E1] rounded-lg px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="text-sm font-semibold text-[#0B2545]">
                Structured Medicine Entries ({toBengaliNumber(medicines.length)}/৫)
              </span>
              <span className="text-xs text-slate-500 ml-2">
                Supports 1–5 medicines per slip
              </span>
            </div>

            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-md">
              {[
                { key: 'adult', label: 'Adult (প্রাপ্তবয়স্ক)' },
                { key: 'pediatric', label: 'Pediatric (শিশু)' },
                { key: 'elderly', label: 'Elderly (প্রবীণ)' },
              ].map((group) => (
                <button
                  key={group.key}
                  type="button"
                  onClick={() =>
                    setPatientAgeGroup(group.key as 'adult' | 'pediatric' | 'elderly')
                  }
                  className={`px-2.5 py-1 text-xs font-semibold rounded transition-colors cursor-pointer ${
                    patientAgeGroup === group.key
                      ? 'bg-white text-[#0B2545] shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {group.label}
                </button>
              ))}
            </div>
          </div>

          {/* Medicine Cards */}
          {medicines.map((med, index) => {
            const allowedDoses = getAllowedDosesForForm(med.form);

            return (
              <div
                key={med.id}
                className="bg-white border border-[#CBD5E1] rounded-lg p-5 space-y-5"
              >
                {/* Card Header */}
                <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                  <div className="flex items-center gap-2.5">
                    <span className="w-7 h-7 rounded bg-[#0B2545] text-white text-xs font-bold flex items-center justify-center font-bengali">
                      {toBengaliNumber(index + 1)}
                    </span>
                    <h3 className="text-base font-bold text-[#0B2545]">
                      Medicine #{index + 1}{' '}
                      <span className="font-bengali font-semibold text-slate-600">
                        (ওষুধ #{toBengaliNumber(index + 1)})
                      </span>
                    </h3>
                  </div>

                  {medicines.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveMedicine(med.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-[#B91C1C] hover:bg-[#FEF2F2] rounded border border-transparent hover:border-[#FCA5A5] transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Remove</span>
                    </button>
                  )}
                </div>

                {/* Row 1: Medicine Name (EN + Optional BN) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Medicine Name (English) *
                    </label>
                    <input
                      type="text"
                      value={med.name}
                      onChange={(e) => updateMedicine(med.id, { name: e.target.value })}
                      placeholder="e.g., Paracetamol 500mg Tablet"
                      className="w-full text-sm px-3 py-2 border border-[#CBD5E1] rounded-md focus:ring-2 focus:ring-[#0F766E] focus:border-[#0F766E] focus:outline-hidden"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5 font-bengali">
                      Bengali Display Name (বাংলা নাম — ঐচ্ছিক)
                    </label>
                    <input
                      type="text"
                      value={med.nameBn || ''}
                      onChange={(e) => updateMedicine(med.id, { nameBn: e.target.value })}
                      placeholder="যেমন: প্যারাসিটামল ৫০০ মি.গ্রা."
                      className="w-full text-sm px-3 py-2 border border-[#CBD5E1] rounded-md font-bengali focus:ring-2 focus:ring-[#0F766E] focus:border-[#0F766E] focus:outline-hidden"
                    />
                  </div>
                </div>

                {/* Row 2: Dosage Form + Dynamically Constrained Dose per Intake */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                  <div className="md:col-span-5">
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Dosage Form (ওষুধের ধরন) *
                    </label>
                    <select
                      value={med.form}
                      onChange={(e) =>
                        updateMedicine(med.id, { form: e.target.value as MedicineForm })
                      }
                      className="w-full text-sm px-3 py-2 border border-[#CBD5E1] rounded-md bg-white font-medium focus:ring-2 focus:ring-[#0F766E] focus:outline-hidden cursor-pointer"
                    >
                      <option value="tablet">Tablet (ট্যাবলেট)</option>
                      <option value="capsule">Capsule (ক্যাপসুল)</option>
                      <option value="syrup">Syrup (সিরাপ)</option>
                      <option value="drops">Drops (ড্রপস)</option>
                    </select>
                  </div>

                  <div className="md:col-span-7">
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Dose per Intake (প্রতিবারের মাত্রা — Form-Constrained) *
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {allowedDoses.map((opt) => {
                        const active = med.doseAmount === opt.value;
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() => updateMedicine(med.id, { doseAmount: opt.value })}
                            className={`py-2 px-2 rounded-md border text-xs font-semibold transition-colors cursor-pointer ${
                              active
                                ? 'bg-[#0F766E] text-white border-[#0F766E]'
                                : 'bg-slate-50 text-slate-800 border-[#CBD5E1] hover:bg-slate-100'
                            }`}
                          >
                            <div>{opt.label}</div>
                            <div
                              className={`text-[11px] font-bengali ${
                                active ? 'text-teal-100' : 'text-slate-500'
                              }`}
                            >
                              {opt.labelBn}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Row 3: Explicit Time Slots (4 Tactile Toggles) */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-2">
                    Explicit Time Slots (কখন খাবেন — ≥১টি আবশ্যক, কোনো সংক্ষিপ্ত রূপ নয়) *
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {[
                      {
                        key: 'morning' as const,
                        bn: 'সকাল',
                        en: 'Morning',
                        icon: SunriseIcon,
                      },
                      {
                        key: 'afternoon' as const,
                        bn: 'দুপুর',
                        en: 'Afternoon',
                        icon: NoonSunIcon,
                      },
                      {
                        key: 'evening' as const,
                        bn: 'বিকেল',
                        en: 'Evening',
                        icon: SunsetIcon,
                      },
                      {
                        key: 'night' as const,
                        bn: 'রাত',
                        en: 'Night',
                        icon: NightMoonIcon,
                      },
                    ].map((slot) => {
                      const IconComp = slot.icon;
                      const isActive = med.slots[slot.key];
                      return (
                        <button
                          key={slot.key}
                          type="button"
                          onClick={() => handleToggleSlot(med.id, slot.key)}
                          aria-pressed={isActive}
                          className={`flex items-center gap-2.5 p-2.5 rounded-md border text-left transition-colors cursor-pointer ${
                            isActive
                              ? 'bg-[#0B2545] border-[#0B2545] text-white'
                              : 'bg-slate-50 border-[#CBD5E1] text-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          <IconComp
                            className={`w-5 h-5 shrink-0 ${
                              isActive ? 'text-teal-300' : 'text-slate-500'
                            }`}
                          />
                          <div>
                            <div className="text-sm font-bold font-bengali leading-tight">
                              {slot.bn}
                            </div>
                            <div
                              className={`text-[11px] ${
                                isActive ? 'text-slate-300' : 'text-slate-500'
                              }`}
                            >
                              {slot.en}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Row 4: Meal Relation (No Default Pre-Selected) + Duration */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-4 pt-1">
                  <div className="md:col-span-8">
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-xs font-semibold text-slate-700">
                        Meal Relation (খাওয়ার নিয়ম — কোনোটাই পূর্বনির্বাচিত নয়) *
                      </label>
                      {!med.mealTiming && (
                        <span className="text-[11px] font-bold text-[#B91C1C]">
                          Selection Required
                        </span>
                      )}
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {[
                        { key: 'before_meal', bn: 'খাওয়ার আগে', en: 'Before Food' },
                        { key: 'after_meal', bn: 'খাওয়ার পরে', en: 'After Food' },
                        { key: 'with_meal', bn: 'খাওয়ার সাথে', en: 'With Food' },
                        { key: 'anytime', bn: 'যেকোনো সময়', en: 'Any Time' },
                      ].map((opt) => {
                        const selected = med.mealTiming === opt.key;
                        return (
                          <button
                            key={opt.key}
                            type="button"
                            onClick={() =>
                              updateMedicine(med.id, { mealTiming: opt.key as MealTiming })
                            }
                            aria-pressed={selected}
                            className={`p-2 rounded-md border text-center transition-colors cursor-pointer ${
                              selected
                                ? 'bg-[#0F766E] border-[#0F766E] text-white'
                                : 'bg-slate-50 border-[#CBD5E1] text-slate-800 hover:bg-slate-100'
                            }`}
                          >
                            <div className="text-xs font-bold font-bengali">{opt.bn}</div>
                            <div
                              className={`text-[11px] ${
                                selected ? 'text-teal-100' : 'text-slate-500'
                              }`}
                            >
                              {opt.en}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="md:col-span-4">
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Duration in Days (১–৯০) *
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min={1}
                        max={90}
                        value={med.durationDays || ''}
                        onChange={(e) => {
                          const val = parseInt(e.target.value, 10);
                          updateMedicine(med.id, {
                            durationDays: isNaN(val) ? 0 : val,
                          });
                        }}
                        className="w-20 text-sm font-bold px-3 py-2 border border-[#CBD5E1] rounded-md text-center tabular-nums focus:ring-2 focus:ring-[#0F766E] focus:outline-hidden"
                      />
                      <div className="text-sm font-bold text-[#0B2545] font-bengali bg-slate-100 border border-[#CBD5E1] px-3 py-2 rounded-md">
                        {med.durationDays >= 1 ? `${toBengaliNumber(med.durationDays)} দিন` : '—'}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Row 5: Special Safety Flags */}
                <div className="pt-2 border-t border-slate-200">
                  <label className="block text-xs font-semibold text-slate-700 mb-2">
                    Special Safety Flags (ঐচ্ছিক সতর্কতা নির্দেশিকা)
                  </label>
                  <div className="flex flex-wrap gap-2.5">
                    {SPECIAL_SAFETY_FLAGS.map((flag) => {
                      const checked = med.warnings.includes(flag.label);
                      return (
                        <label
                          key={flag.id}
                          className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-md border text-xs font-medium cursor-pointer transition-colors ${
                            checked
                              ? 'bg-[#FFFBEB] border-[#FCD34D] text-[#B45309]'
                              : 'bg-slate-50 border-[#CBD5E1] text-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => handleToggleWarning(med.id, flag.label)}
                            className="w-4 h-4 accent-[#0F766E] rounded"
                          />
                          <span className="font-bengali">{flag.label}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}

          {/* Add Medicine Bar */}
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={handleAddMedicine}
              disabled={medicines.length >= 5}
              className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-md border transition-colors ${
                medicines.length < 5
                  ? 'bg-white border-[#CBD5E1] text-[#0B2545] hover:bg-slate-50 cursor-pointer'
                  : 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed'
              }`}
            >
              <Plus className="w-4 h-4" />
              <span>Add Another Medicine ({medicines.length}/5)</span>
            </button>
          </div>

          {/* Mandatory Pharmacist Verification Gate & Ambiguity Flag Button */}
          <div className="bg-white border border-[#CBD5E1] rounded-lg p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <label className="flex items-start gap-3 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={globalVerified}
                  onChange={(e) => setGlobalVerified(e.target.checked)}
                  disabled={isAmbiguousFlagged}
                  className="mt-0.5 w-5 h-5 accent-[#0F766E] rounded cursor-pointer"
                />
                <span className="text-sm font-semibold text-[#0B2545] leading-snug">
                  I have verified every entry against the original physical prescription (Pharmacy Practice Regulations 2015, Reg. 9.3).
                </span>
              </label>
            </div>

            <div className="pt-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-slate-600">
                If handwriting, dose, or frequency is unclear, block compilation immediately:
              </span>
              <button
                type="button"
                onClick={() => setShowFlagModal(true)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-md text-xs font-bold bg-[#B91C1C] hover:bg-red-800 text-white transition-colors cursor-pointer"
              >
                <ShieldAlert className="w-4 h-4" />
                <span>Flag Prescription as Ambiguous / Illegible</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Live Deterministic Validation Panel */}
        <aside className="lg:col-span-4 lg:sticky lg:top-24 bg-white border border-[#CBD5E1] rounded-lg p-5 space-y-4">
          <div className="pb-3 border-b border-slate-200">
            <h3 className="text-base font-bold text-[#0B2545]">
              Deterministic Safety Validation
            </h3>
            <p className="text-xs text-slate-600 mt-0.5">
              All 7 rule-based checks must pass before slip compilation.
            </p>
          </div>

          <ul className="space-y-2.5">
            {validation.checks.map((check) => (
              <li
                key={check.id}
                className={`flex items-start gap-2.5 p-2.5 rounded-md border text-xs ${
                  check.passed
                    ? 'bg-[#F0FDF4] border-[#86EFAC] text-[#15803D]'
                    : 'bg-slate-50 border-[#CBD5E1] text-slate-700'
                }`}
              >
                {check.passed ? (
                  <CheckCircle2 className="w-4 h-4 text-[#15803D] shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="w-4 h-4 text-[#B91C1C] shrink-0 mt-0.5" />
                )}
                <div>
                  <div className="font-bold">
                    {check.labelEn}{' '}
                    <span className="font-bengali font-semibold">({check.labelBn})</span>
                  </div>
                  {check.detail && (
                    <div className="text-[11px] opacity-90 mt-0.5">{check.detail}</div>
                  )}
                </div>
              </li>
            ))}
          </ul>

          <div className="pt-2">
            <button
              type="button"
              onClick={handleCompile}
              disabled={!validation.isValid}
              className={`w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-md text-sm font-bold transition-colors ${
                validation.isValid
                  ? 'bg-[#0B2545] hover:bg-[#071A33] text-white cursor-pointer'
                  : 'bg-slate-200 text-slate-500 cursor-not-allowed border border-[#CBD5E1]'
              }`}
            >
              <FileCheck2 className="w-4 h-4" />
              <span>Compile Bengali Slip</span>
            </button>
          </div>
        </aside>
      </div>

      {/* Modal to Flag Ambiguity Manually */}
      {showFlagModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="bg-white border-2 border-[#B91C1C] rounded-lg max-w-lg w-full p-6 space-y-4">
            <div className="flex items-start gap-3">
              <ShieldAlert className="w-6 h-6 text-[#B91C1C] shrink-0 mt-0.5" />
              <div>
                <h3 className="text-base font-bold text-[#991B1B]">
                  Flag Prescription as Ambiguous / Illegible
                </h3>
                <p className="text-xs text-slate-600 mt-1">
                  This will immediately block compilation and instruct the patient/counter staff to return to the prescriber for clarification.
                </p>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Reason for Prescriber Clarification:
              </label>
              <textarea
                rows={3}
                value={customFlagReason}
                onChange={(e) => setCustomFlagReason(e.target.value)}
                className="w-full text-sm p-3 border border-[#CBD5E1] rounded-md focus:ring-2 focus:ring-[#B91C1C] focus:outline-hidden"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowFlagModal(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-700 border border-[#CBD5E1] rounded-md hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleTriggerAmbiguityFlag}
                className="px-4 py-2 text-xs font-bold bg-[#B91C1C] hover:bg-red-800 text-white rounded-md cursor-pointer"
              >
                Block Compilation
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
