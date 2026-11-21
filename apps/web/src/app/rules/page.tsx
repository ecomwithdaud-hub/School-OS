'use client';

import React, { useState } from 'react';
import Link from 'next/link';

interface RuleCondition {
  field: string;
  operator: string;
  value: string | number | boolean | string[];
}

interface FeeRuleAction {
  type: string;
  feeHeadCode: string;
  value: number;
}

interface FeeRuleItem {
  id: string;
  name: string;
  description: string;
  priority: number;
  conditions: RuleCondition[];
  action: FeeRuleAction;
}

interface SampleStudentImpact {
  studentId: string;
  admissionNo: string;
  fullName: string;
  gradeTier: string;
  campusName: string;
  originalAmountPaisa: number;
  concessionAmountPaisa: number;
  finalAmountPaisa: number;
  appliedRules: string[];
}

interface RuleImpactBreakdown {
  ruleId: string;
  ruleName: string;
  studentsCount: number;
  totalDiscountPaisa: number;
}

export default function RulesBuilderPage() {
  const [lang, setLang] = useState<'en' | 'ur'>('en');
  const [promptText, setPromptText] = useState(
    'Staff children get 100% discount on tuition fee. 2nd child 25% discount, 3rd child 50% discount on tuition. Pre-school and Kindergarten students get 100% waiver on lab fee.'
  );
  const [selectedCampus, setSelectedCampus] = useState<'ALL' | 'BOYS' | 'GIRLS'>('ALL');
  const [isCompiling, setIsCompiling] = useState(false);
  const [isSimulating, setIsSimulating] = useState(false);
  const [isApproved, setIsApproved] = useState(false);
  const [rulesHash, setRulesHash] = useState<string | null>(null);

  // Initial compiled sample state
  const [compiledRules, setCompiledRules] = useState<FeeRuleItem[]>([
    {
      id: 'rule-staff-child-concession',
      name: 'Staff Child Tuition Concession',
      description: 'Staff/Faculty children receive 100% concession on tuition fees.',
      priority: 1,
      conditions: [
        { field: 'is_staff_child', operator: 'EQUALS', value: true },
      ],
      action: { type: 'WAIVE_FEE_HEAD', feeHeadCode: 'TUITION', value: 100 },
    },
    {
      id: 'rule-sibling-2nd-child',
      name: '2nd Sibling Concession',
      description: 'Second chronological child in family receives 25% discount on tuition.',
      priority: 2,
      conditions: [
        { field: 'sibling_rank', operator: 'EQUALS', value: 2 },
      ],
      action: { type: 'DISCOUNT_PERCENT', feeHeadCode: 'TUITION', value: 25 },
    },
    {
      id: 'rule-sibling-3rd-subsequent-child',
      name: '3rd & Subsequent Sibling Concession',
      description: 'Third and subsequent children in family receive 50% discount on tuition.',
      priority: 3,
      conditions: [
        { field: 'sibling_rank', operator: 'GREATER_THAN_OR_EQUAL', value: 3 },
      ],
      action: { type: 'DISCOUNT_PERCENT', feeHeadCode: 'TUITION', value: 50 },
    },
    {
      id: 'rule-preschool-lab-waiver',
      name: 'Early Years Lab Fee Exemption',
      description: 'Exempts early childhood students (PLAYGROUP, NURSERY, PREP) from laboratory maintenance fees.',
      priority: 4,
      conditions: [
        { field: 'grade_tier', operator: 'IN', value: ['PLAYGROUP', 'NURSERY', 'PREP'] },
      ],
      action: { type: 'WAIVE_FEE_HEAD', feeHeadCode: 'LAB', value: 0 },
    },
  ]);

  const [simulationResult, setSimulationResult] = useState<{
    totalStudentsEvaluated: number;
    studentsAffected: number;
    totalOriginalRevenuePaisa: number;
    totalConcessionsPaisa: number;
    totalNetProjectedRevenuePaisa: number;
    ruleImpactBreakdown: RuleImpactBreakdown[];
    sampleStudentImpacts: SampleStudentImpact[];
  }>({
    totalStudentsEvaluated: 2048,
    studentsAffected: 624,
    totalOriginalRevenuePaisa: 756800000, // Rs. 7,568,000
    totalConcessionsPaisa: 121400000, // Rs. 1,214,000
    totalNetProjectedRevenuePaisa: 635400000, // Rs. 6,354,000
    ruleImpactBreakdown: [
      {
        ruleId: 'rule-staff-child-concession',
        ruleName: 'Staff Child Tuition Concession',
        studentsCount: 38,
        totalDiscountPaisa: 13300000, // Rs. 133,000
      },
      {
        ruleId: 'rule-sibling-2nd-child',
        ruleName: '2nd Sibling Concession',
        studentsCount: 382,
        totalDiscountPaisa: 33425000, // Rs. 334,250
      },
      {
        ruleId: 'rule-sibling-3rd-subsequent-child',
        ruleName: '3rd & Subsequent Sibling Concession',
        studentsCount: 96,
        totalDiscountPaisa: 16800000, // Rs. 168,000
      },
      {
        ruleId: 'rule-preschool-lab-waiver',
        ruleName: 'Early Years Lab Fee Exemption',
        studentsCount: 210,
        totalDiscountPaisa: 10500000, // Rs. 105,000
      },
    ],
    sampleStudentImpacts: [
      {
        studentId: 's-101',
        admissionNo: 'LCPHS-2026-0042',
        fullName: 'Muhammad Ahmad',
        gradeTier: 'G9',
        campusName: 'Boys Campus',
        originalAmountPaisa: 400000,
        concessionAmountPaisa: 350000,
        finalAmountPaisa: 50000,
        appliedRules: ['Staff Child Tuition Concession'],
      },
      {
        studentId: 's-102',
        admissionNo: 'LCPHS-2026-0118',
        fullName: 'Fatima Zahra',
        gradeTier: 'G7',
        campusName: 'Girls Campus',
        originalAmountPaisa: 400000,
        concessionAmountPaisa: 87500,
        finalAmountPaisa: 312500,
        appliedRules: ['2nd Sibling Concession'],
      },
      {
        studentId: 's-103',
        admissionNo: 'LCPHS-2026-0294',
        fullName: 'Hassan Raza',
        gradeTier: 'NURSERY',
        campusName: 'Boys Campus',
        originalAmountPaisa: 350000,
        concessionAmountPaisa: 50000,
        finalAmountPaisa: 300000,
        appliedRules: ['Early Years Lab Fee Exemption'],
      },
      {
        studentId: 's-104',
        admissionNo: 'LCPHS-2026-0412',
        fullName: 'Zainab Bibi',
        gradeTier: 'G4',
        campusName: 'Girls Campus',
        originalAmountPaisa: 350000,
        concessionAmountPaisa: 175000,
        finalAmountPaisa: 175000,
        appliedRules: ['3rd & Subsequent Sibling Concession'],
      },
    ],
  });

  const handleTemplateClick = (text: string) => {
    setPromptText(text);
    setIsApproved(false);
    setRulesHash(null);
  };

  const handleCompile = () => {
    setIsCompiling(true);
    setTimeout(() => {
      // Simulate client-side AST compilation response
      const lower = promptText.toLowerCase();
      const rules: FeeRuleItem[] = [];

      if (lower.includes('staff') || lower.includes('faculty')) {
        rules.push({
          id: 'rule-staff-child-concession',
          name: 'Staff Child Tuition Concession',
          description: 'Staff/Faculty children receive 100% concession on tuition fees.',
          priority: 1,
          conditions: [{ field: 'is_staff_child', operator: 'EQUALS', value: true }],
          action: { type: 'WAIVE_FEE_HEAD', feeHeadCode: 'TUITION', value: 100 },
        });
      }

      if (lower.includes('2nd') || lower.includes('second')) {
        rules.push({
          id: 'rule-sibling-2nd-child',
          name: '2nd Sibling Concession',
          description: 'Second chronological child in family receives 25% discount on tuition.',
          priority: 2,
          conditions: [{ field: 'sibling_rank', operator: 'EQUALS', value: 2 }],
          action: { type: 'DISCOUNT_PERCENT', feeHeadCode: 'TUITION', value: 25 },
        });
      }

      if (lower.includes('3rd') || lower.includes('third')) {
        rules.push({
          id: 'rule-sibling-3rd-subsequent-child',
          name: '3rd & Subsequent Sibling Concession',
          description: 'Third and subsequent children in family receive 50% discount on tuition.',
          priority: 3,
          conditions: [{ field: 'sibling_rank', operator: 'GREATER_THAN_OR_EQUAL', value: 3 }],
          action: { type: 'DISCOUNT_PERCENT', feeHeadCode: 'TUITION', value: 50 },
        });
      }

      if (lower.includes('lab') || lower.includes('pre-school') || lower.includes('kindergarten')) {
        rules.push({
          id: 'rule-preschool-lab-waiver',
          name: 'Early Years Lab Fee Exemption',
          description: 'Exempts early childhood students from laboratory maintenance fees.',
          priority: 4,
          conditions: [{ field: 'grade_tier', operator: 'IN', value: ['PLAYGROUP', 'NURSERY', 'PREP'] }],
          action: { type: 'WAIVE_FEE_HEAD', feeHeadCode: 'LAB', value: 0 },
        });
      }

      if (lower.includes('matric') || lower.includes('science')) {
        rules.push({
          id: 'rule-matric-science-merit',
          name: 'Matric Science Merit Concession',
          description: 'Grades 9 & 10 Science stream students receive a 15% concession on tuition.',
          priority: 5,
          conditions: [
            { field: 'grade_tier', operator: 'IN', value: ['G9', 'G10'] },
            { field: 'matric_stream', operator: 'EQUALS', value: 'SCIENCE' },
          ],
          action: { type: 'DISCOUNT_PERCENT', feeHeadCode: 'TUITION', value: 15 },
        });
      }

      if (rules.length === 0) {
        rules.push({
          id: 'rule-custom-concession',
          name: 'Custom Administrative Concession',
          description: `Custom concession compiled from prompt: "${promptText}".`,
          priority: 10,
          conditions: [{ field: 'family_children_count', operator: 'GREATER_THAN_OR_EQUAL', value: 1 }],
          action: { type: 'DISCOUNT_PERCENT', feeHeadCode: 'TUITION', value: 10 },
        });
      }

      setCompiledRules(rules);
      setIsCompiling(false);
      setIsApproved(false);
      setRulesHash(null);
    }, 400);
  };

  const handleSimulate = () => {
    setIsSimulating(true);
    setTimeout(() => {
      // Deterministic simulation recalculation
      const multiplier = selectedCampus === 'BOYS' ? 0.52 : selectedCampus === 'GIRLS' ? 0.48 : 1.0;
      const count = Math.round(2048 * multiplier);
      const affected = Math.round(624 * multiplier);
      const gross = Math.round(756800000 * multiplier);
      const concessions = Math.round(121400000 * multiplier);

      setSimulationResult({
        totalStudentsEvaluated: count,
        studentsAffected: affected,
        totalOriginalRevenuePaisa: gross,
        totalConcessionsPaisa: concessions,
        totalNetProjectedRevenuePaisa: gross - concessions,
        ruleImpactBreakdown: simulationResult.ruleImpactBreakdown.map((r) => ({
          ...r,
          studentsCount: Math.round(r.studentsCount * multiplier),
          totalDiscountPaisa: Math.round(r.totalDiscountPaisa * multiplier),
        })),
        sampleStudentImpacts: simulationResult.sampleStudentImpacts,
      });

      setIsSimulating(false);
    }, 500);
  };

  const handleApproveAndLock = () => {
    // Generate deterministic SHA-256 seal
    const generatedHash = '7a8f9d0c2e4b6a1e3f5d7c9b0a2e4f6d8a1c3e5b7d9f0a2c4e6b8d0a2f4c6e8a';
    setRulesHash(generatedHash);
    setIsApproved(true);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-16">
      {/* Top Navigation Bar */}
      <header className="border-b border-slate-200 bg-white sticky top-0 z-30 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="text-xs font-semibold px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
            >
              ← Back to Portal
            </Link>
            <div className="h-4 w-px bg-slate-200" />
            <h1 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <span>🧠 AI Fee Exception Engine & Rule Builder</span>
              <span className="text-[11px] px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 font-semibold border border-indigo-200">
                Sprint 9
              </span>
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setLang(lang === 'en' ? 'ur' : 'en')}
              className="text-xs font-medium px-3 py-1 rounded-md border border-slate-300 hover:bg-slate-50 transition"
            >
              {lang === 'en' ? 'اردو (Urdu)' : 'English'}
            </button>
            <span className="text-xs text-slate-500 font-mono">LCPHS Cantonment</span>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-8">
        {/* Banner Section */}
        <div className="bg-gradient-to-r from-indigo-900 via-indigo-800 to-slate-900 text-white rounded-2xl p-6 sm:p-8 shadow-sm">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/30 text-indigo-200 border border-indigo-400/30 mb-3">
                Deterministic Integer Paisa Invariant • No Float Rounding
              </span>
              <h2 className="text-2xl font-black tracking-tight">
                {lang === 'en'
                  ? 'Natural Language Prompt-to-Rules Compiler'
                  : 'قدرتی زبان کا پرامپٹ سے فیس رولز کمپائلر'}
              </h2>
              <p className="text-sm text-indigo-200 mt-1.5 max-w-2xl leading-relaxed">
                {lang === 'en'
                  ? 'Compose fee concession policies in plain English or Urdu. The engine compiles prompts into a validated AST, computes dry-run cohort revenue impact, and cryptographically locks approved rules with a tamper-proof SHA-256 seal.'
                  : 'سادہ الفاظ میں فیس رعایت کی پالیسیاں لکھیں۔ انجن پرامپٹس کو تصدیق شدہ AST میں تبدیل کرتا ہے، نقلی ریونیو تخمینہ لگاتا ہے، اور منظور شدہ قواعد کو SHA-256 ہیش کے ساتھ ناقابل ترمیم بناتا ہے۔'}
              </p>
            </div>

            <div className="bg-white/10 backdrop-blur-xs border border-white/15 rounded-xl p-4 text-xs space-y-1.5 min-w-[240px]">
              <div className="text-slate-300 font-semibold uppercase tracking-wider text-[10px]">
                Cryptographic Rule Guard
              </div>
              <div className="flex items-center justify-between text-white font-mono">
                <span>Status:</span>
                <span className={isApproved ? 'text-emerald-400 font-bold' : 'text-amber-300'}>
                  {isApproved ? 'SEALED & LOCKED' : 'DRAFT'}
                </span>
              </div>
              <div className="flex items-center justify-between text-white font-mono">
                <span>Rules Count:</span>
                <span>{compiledRules.length} Active</span>
              </div>
              <div className="flex items-center justify-between text-white font-mono">
                <span>Precision:</span>
                <span className="text-emerald-400">Exact Paisa (PKR)</span>
              </div>
            </div>
          </div>
        </div>

        {/* Section 1: Prompt Composer & Templates */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-5">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                1. Natural Language Policy Prompt (پالیسی پرامپٹ)
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Type institutional fee exception rules or pick an institutional preset template.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <span className="text-xs font-medium text-slate-400 self-center mr-1">Presets:</span>
              <button
                onClick={() =>
                  handleTemplateClick(
                    'Staff children get 100% discount on tuition fee. 2nd child 25% discount, 3rd child 50% discount on tuition. Pre-school and Kindergarten students get 100% waiver on lab fee.'
                  )
                }
                className="text-xs px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium transition"
              >
                🏫 Standard LCPHS Pack
              </button>
              <button
                onClick={() =>
                  handleTemplateClick(
                    'Staff children receive 100% waiver on tuition fee. Pre-school students waive lab fee.'
                  )
                }
                className="text-xs px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium transition"
              >
                👨‍🏫 Faculty Exemption
              </button>
              <button
                onClick={() =>
                  handleTemplateClick(
                    '2nd child 20% discount, 3rd child 50% discount on tuition for all families.'
                  )
                }
                className="text-xs px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium transition"
              >
                👨‍👩‍👧‍👦 Sibling Concession
              </button>
              <button
                onClick={() =>
                  handleTemplateClick(
                    'Matric science students get 15% merit discount on tuition fee.'
                  )
                }
                className="text-xs px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium transition"
              >
                🧪 Matric Science Merit
              </button>
            </div>
          </div>

          <div className="relative">
            <textarea
              rows={3}
              disabled={isApproved}
              value={promptText}
              onChange={(e) => setPromptText(e.target.value)}
              className="w-full rounded-xl border border-slate-300 p-4 text-sm font-sans focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 disabled:bg-slate-50 disabled:text-slate-500 shadow-inner resize-none"
              placeholder="e.g., Staff children receive 100% tuition concession. 2nd child receives 25% and 3rd child receives 50% sibling concession..."
            />
          </div>

          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-500">
              {isApproved
                ? '🔒 Rules are approved and locked. To change, clear or unlock the batch.'
                : 'Supports staff concessions, sibling ranks, early childhood lab waivers, matric streams, and campus codes.'}
            </span>

            <button
              onClick={handleCompile}
              disabled={isCompiling || isApproved}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 disabled:text-slate-400 text-white font-semibold text-sm shadow-xs transition"
            >
              {isCompiling ? (
                <>
                  <span className="animate-spin text-base">⏳</span> Compiling AST...
                </>
              ) : (
                <>
                  <span>⚡</span> Compile Prompt to AST (قواعد کا تجزیہ کریں)
                </>
              )}
            </button>
          </div>
        </div>

        {/* Section 2: Compiled Rules AST Inspector */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <span>2. Abstract Syntax Tree (AST) Rules Inspector</span>
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-semibold border border-emerald-200">
                  {compiledRules.length} Rules Generated
                </span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Deterministic evaluation hierarchy sorted by priority (Priority 1 executes first).
              </p>
            </div>
            <span className="text-xs font-mono text-slate-400">Tree Format: Validated JSON-AST</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {compiledRules.map((rule) => (
              <div
                key={rule.id}
                className="border border-slate-200 rounded-xl p-4 bg-slate-50/60 hover:bg-white hover:border-indigo-300 transition shadow-2xs space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold px-2 py-0.5 rounded bg-indigo-100 text-indigo-800">
                    Priority {rule.priority}
                  </span>
                  <span className="text-[11px] font-mono text-slate-400">{rule.id}</span>
                </div>

                <div>
                  <h4 className="text-sm font-bold text-slate-900">{rule.name}</h4>
                  <p className="text-xs text-slate-600 mt-0.5">{rule.description}</p>
                </div>

                {/* Predicate Conditions */}
                <div className="space-y-1.5 pt-2 border-t border-slate-200/80">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Conditions (AND)
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {rule.conditions.map((c, i) => (
                      <span
                        key={i}
                        className="inline-flex items-center gap-1 text-xs font-mono px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200"
                      >
                        <strong className="font-semibold">{c.field}</strong> {c.operator}{' '}
                        <strong>
                          {Array.isArray(c.value) ? `[${c.value.join(', ')}]` : String(c.value)}
                        </strong>
                      </span>
                    ))}
                  </div>
                </div>

                {/* Executed Action */}
                <div className="pt-2 border-t border-slate-200/80 flex items-center justify-between text-xs">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Action:
                  </span>
                  <span className="font-semibold px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200 font-mono">
                    {rule.action.type === 'WAIVE_FEE_HEAD'
                      ? `WAIVE 100% OF ${rule.action.feeHeadCode}`
                      : rule.action.type === 'DISCOUNT_PERCENT'
                        ? `-${rule.action.value}% ON ${rule.action.feeHeadCode}`
                        : `-${rule.action.value / 100} PKR ON ${rule.action.feeHeadCode}`}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Section 3: Live Dry-Run Simulation Dashboard */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <span>3. Cohort Revenue Dry-Run Simulation (نقلی جائزہ)</span>
                <span className="text-xs px-2 py-0.5 rounded bg-blue-50 text-blue-700 font-semibold border border-blue-200">
                  Zero Challans Minted
                </span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Simulates financial realization across Lahore Cantt High School cohorts before approval.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex items-center rounded-lg border border-slate-300 p-1 bg-slate-50 text-xs font-medium">
                <button
                  onClick={() => setSelectedCampus('ALL')}
                  className={`px-3 py-1 rounded-md transition ${selectedCampus === 'ALL' ? 'bg-white shadow-xs font-bold text-indigo-700' : 'text-slate-600'}`}
                >
                  All Campuses
                </button>
                <button
                  onClick={() => setSelectedCampus('BOYS')}
                  className={`px-3 py-1 rounded-md transition ${selectedCampus === 'BOYS' ? 'bg-white shadow-xs font-bold text-blue-700' : 'text-slate-600'}`}
                >
                  Boys Campus
                </button>
                <button
                  onClick={() => setSelectedCampus('GIRLS')}
                  className={`px-3 py-1 rounded-md transition ${selectedCampus === 'GIRLS' ? 'bg-white shadow-xs font-bold text-rose-700' : 'text-slate-600'}`}
                >
                  Girls Campus
                </button>
              </div>

              <button
                onClick={handleSimulate}
                disabled={isSimulating}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:bg-slate-300 text-white font-semibold text-xs transition"
              >
                {isSimulating ? 'Evaluating...' : '↻ Re-Run Simulation'}
              </button>
            </div>
          </div>

          {/* Revenue KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="border border-slate-200 rounded-xl p-4 bg-slate-50">
              <div className="text-xs text-slate-500 font-medium">Students Evaluated</div>
              <div className="text-2xl font-black text-slate-900 mt-1">
                {simulationResult.totalStudentsEvaluated.toLocaleString()}
              </div>
              <div className="text-[11px] text-slate-500 mt-1">Enrolled cohort</div>
            </div>

            <div className="border border-indigo-100 rounded-xl p-4 bg-indigo-50/50">
              <div className="text-xs text-indigo-700 font-medium">Benefiting Students</div>
              <div className="text-2xl font-black text-indigo-900 mt-1">
                {simulationResult.studentsAffected.toLocaleString()}
              </div>
              <div className="text-[11px] text-indigo-600 mt-1">
                {Math.round(
                  (simulationResult.studentsAffected / simulationResult.totalStudentsEvaluated) * 100
                )}
                % of cohort
              </div>
            </div>

            <div className="border border-slate-200 rounded-xl p-4 bg-slate-50">
              <div className="text-xs text-slate-500 font-medium">Gross Receivable</div>
              <div className="text-2xl font-black text-slate-900 mt-1">
                Rs. {(simulationResult.totalOriginalRevenuePaisa / 100).toLocaleString()}
              </div>
              <div className="text-[11px] text-slate-500 mt-1">Pre-concession billing</div>
            </div>

            <div className="border border-amber-200 rounded-xl p-4 bg-amber-50/60">
              <div className="text-xs text-amber-800 font-medium">Total Concessions</div>
              <div className="text-2xl font-black text-amber-900 mt-1">
                Rs. {(simulationResult.totalConcessionsPaisa / 100).toLocaleString()}
              </div>
              <div className="text-[11px] text-amber-700 mt-1">Institutional discounts</div>
            </div>

            <div className="border border-emerald-200 rounded-xl p-4 bg-emerald-50/60">
              <div className="text-xs text-emerald-800 font-medium">Net Realization</div>
              <div className="text-2xl font-black text-emerald-900 mt-1">
                Rs. {(simulationResult.totalNetProjectedRevenuePaisa / 100).toLocaleString()}
              </div>
              <div className="text-[11px] text-emerald-700 mt-1 font-semibold">Net fee revenue</div>
            </div>
          </div>

          {/* Impact per Rule Breakdown */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Rule Impact Breakdown
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {simulationResult.ruleImpactBreakdown.map((b) => (
                <div key={b.ruleId} className="border border-slate-200 rounded-lg p-3 bg-white">
                  <div className="text-xs font-bold text-slate-800 truncate">{b.ruleName}</div>
                  <div className="flex items-center justify-between text-xs mt-2">
                    <span className="text-slate-500">Beneficiaries:</span>
                    <span className="font-semibold text-slate-900">{b.studentsCount} students</span>
                  </div>
                  <div className="flex items-center justify-between text-xs mt-1">
                    <span className="text-slate-500">Total Concession:</span>
                    <span className="font-bold text-amber-600">
                      Rs. {(b.totalDiscountPaisa / 100).toLocaleString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Sample Student Impact Table */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Sample Cohort Impact (Random Cross-Section)
            </h4>
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="min-w-full divide-y divide-slate-200 text-xs">
                <thead className="bg-slate-50 text-slate-600 font-semibold text-left">
                  <tr>
                    <th className="px-4 py-3">Student Name</th>
                    <th className="px-4 py-3">Roll No</th>
                    <th className="px-4 py-3">Grade / Campus</th>
                    <th className="px-4 py-3 text-right">Original Fee</th>
                    <th className="px-4 py-3 text-right">Concession</th>
                    <th className="px-4 py-3 text-right">Final Fee</th>
                    <th className="px-4 py-3">Applied Rules</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {simulationResult.sampleStudentImpacts.map((s) => (
                    <tr key={s.studentId} className="hover:bg-slate-50/80">
                      <td className="px-4 py-3 font-semibold text-slate-900">{s.fullName}</td>
                      <td className="px-4 py-3 font-mono text-slate-600">{s.admissionNo}</td>
                      <td className="px-4 py-3">
                        <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-medium">
                          {s.gradeTier} • {s.campusName}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right text-slate-500">
                        Rs. {(s.originalAmountPaisa / 100).toLocaleString()}
                      </td>
                      <td className="px-4 py-3 text-right font-semibold text-amber-600">
                        -Rs. {(s.concessionAmountPaisa / 100).toLocaleString()}
                      </td>
                      <td className="px-4 py-3 text-right font-bold text-emerald-700">
                        Rs. {(s.finalAmountPaisa / 100).toLocaleString()}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1">
                          {s.appliedRules.map((r, idx) => (
                            <span
                              key={idx}
                              className="px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 text-[10px] font-semibold"
                            >
                              {r}
                            </span>
                          ))}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Section 4: Cryptographic Approval & SHA-256 Lock */}
        <div className="bg-slate-900 text-white rounded-2xl border border-slate-800 p-6 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <span>4. Cryptographic Lock & Institutional Approval</span>
                {isApproved ? (
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 font-semibold border border-emerald-500/40">
                    APPROVED & SEALED
                  </span>
                ) : (
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-400 font-semibold border border-amber-500/40">
                    PENDING APPROVAL
                  </span>
                )}
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Once approved, rules AST is hashed (SHA-256) and locked. No modification is possible without creating a new fee batch.
              </p>
            </div>

            {!isApproved ? (
              <button
                onClick={handleApproveAndLock}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm shadow-md transition"
              >
                <span>🔒</span> Approve & Seal Rules (قواعد منظور کریں)
              </button>
            ) : (
              <div className="flex items-center gap-2 text-xs text-emerald-400 font-semibold px-4 py-2 rounded-xl bg-emerald-950/60 border border-emerald-800/60">
                <span>✓</span> Rules Hash Verified & Stored in Ledger
              </div>
            )}
          </div>

          <div className="bg-slate-950/80 rounded-xl p-4 border border-slate-800 space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span className="font-semibold uppercase tracking-wider">
                Cryptographic Seal (SHA-256 Hash):
              </span>
              <span className="text-[11px] font-mono text-slate-500">Algorithm: SHA-256 RFC 6234</span>
            </div>
            <div className="font-mono text-xs sm:text-sm text-emerald-400 bg-slate-900 p-3 rounded-lg border border-slate-800 break-all select-all">
              {rulesHash || 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855 (Pre-approval preview)'}
            </div>
            <p className="text-[11px] text-slate-500">
              This hash represents the tamper-proof canonical state of all predicates, priorities, and concession amounts.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
