# MatraSetu (মাত্রাসেতু)

**Pharmacist-Verified, Offline-First Bengali Medication Instruction & Teach-Back System**  
*Submission Prototype — Seva First Innovation Challenge 2026 (Eastern Region · Healthcare)*

- **Live Offline-First Demo:** `https://barnikbasu.github.io/matrasetu/`
- **Development Cost:** ₹0 (Open-Source PWA · Zero Cloud Backend · Zero Paid APIs · Zero Patient PII)
- **Status:** Functional Prototype using `SIMULATED DEMO DATA` only

---

## 1. Documented Local Problem
Outpatient prescriptions across West Bengal routinely rely on abbreviated English clinical shorthand (`BD`, `TDS`, `AC/PC`), creating a comprehension barrier at the point of dispensing.
- A 2025 observational study at **IPGMER, Kolkata** (*Das, Kotal, & Chatterjee, Indian Journal of Pharmacology, 2025; n = 380 OPD patients*) documented **36.84%** poor overall prescription understanding, with only **40%** demonstrating good or excellent comprehension of medication frequency.
- Prior Indian pharmaceutical-pictogram studies further show that standalone symbols are frequently misinterpreted unless paired with verbal explanation and verification.

## 2. Core Workflow (4 Deterministic Stages)
1. **Structured Pharmacist Entry:** A registered pharmacist reviews the original physical prescription and enters validated fields (medicine, compatible form/dose, explicit time slots, meal rule, duration).
2. **Deterministic Safety Compiler:** Hard-blocks compilation if required fields are missing or if the pharmacist flags an ambiguous/illegible prescription for prescriber clarification.
3. **Bengali Visual, Audio & A5 Print Slip:** Generates a monochrome-printable A5 schedule with inline SVG dosage/time icons, Bengali numerals, and modular offline Bengali audio playback.
4. **Interactive 3-Step Teach-Back:** Prompts the pharmacist to verify patient comprehension of *timing*, *dose + meal relation*, and *duration* before unlocking the verified handover seal.

## 3. Clinical Safety Boundaries & Regulatory Alignment
- **Aligned with:** India's *Pharmacy Practice Regulations, 2015* — **Regulation 9.1(d)** (checking patient understanding) and **Regulation 9.3(a)** (pharmacist counselling on dose, route, and duration).
- **What MatraSetu Explicitly Refuses to Do:** No AI/OCR handwriting recognition, no automatic expansion of ambiguous abbreviations, no dose calculation, no diagnosis/prescribing, and zero storage or transmission of patient-identifying data (PII).

## 4. Tech Stack & Architecture
- **Frontend:** React, TypeScript, Vite, Tailwind CSS (`Poppins` + `Noto Sans Bengali`)
- **Offline Layer:** Relative-path Service Worker (`./sw.js`), Web App Manifest, `localStorage` anonymous pilot metrics
- **Audio & Print:** Sequential HTML5 Audio clip stitching (`./audio/*.mp3`) with real-time visual fallback; `@media print` monochrome A5 layout
- **Hosting:** GitHub Pages via GitHub Actions (₹0 recurring cost)

## 5. Eastern Region Scalability
Because clinical schedule rules are decoupled from language dictionaries and modular voice clips, expanding MatraSetu to **Hindi, Maithili, Bhojpuri, and Santhali** across West Bengal, Bihar, and Jharkhand requires only translating fixed phrase templates and recording ~16–20 short audio clips per language—with zero changes to core validation logic.

---
*Disclaimer: This repository demonstrates a communication and comprehension-verification aid using fictional outpatient scenarios. It is not a clinical decision support, diagnostic, or prescribing system.*
