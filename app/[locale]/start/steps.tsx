/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

export type StepId =
  | 'audience'
  | 'projectType'
  | 'projectTypeOther'
  | 'goal'
  | 'scope'
  | 'platform'
  | 'budget'
  | 'timeline'
  | 'website'
  | 'contact';

export type TechLevel = 'beginner' | 'some' | 'confident';

export type Option = {value: string};

export type OptionGroup = {groupKey: string; options: Option[]};

export type StepDef = {
  id: StepId;
  answerKey: keyof ProjectAnswers;
  type: 'single' | 'multi' | 'text' | 'email' | 'phone' | 'url' | 'number';
  options?: Option[];
  optionGroups?: OptionGroup[];
  required?: boolean;
  showIf?: (a: ProjectAnswers) => boolean;
};

export type ProjectAnswers = {
  // audience
  techLevel?: TechLevel;
  // project
  projectType?: string;
  projectTypeOther?: string;
  goal?: string;
  scope?: string[];
  platform?: string[];
  budget?: string;
  timeline?: string;
  // contact
  website?: string;
  name?: string;
  email?: string;
  phone?: string;
};

/* ------------------------------------------------------------------ */
/*  Project type groups — structure only; copy lives in messages/*.json */
/* ------------------------------------------------------------------ */

const PROJECT_TYPE_GROUPS: OptionGroup[] = [
  {
    groupKey: 'business',
    options: [
      {value: 'local-shop'},
      {value: 'booking'},
      {value: 'invoicing'},
      {value: 'loyalty'},
    ],
  },
  {
    groupKey: 'money',
    options: [
      {value: 'fintech'},
      {value: 'mpesa'},
      {value: 'sacco'},
      {value: 'payroll'},
    ],
  },
  {
    groupKey: 'education',
    options: [
      {value: 'school-portal'},
      {value: 'lms'},
      {value: 'school-fees'},
      {value: 'exam-bank'},
    ],
  },
  {
    groupKey: 'farming',
    options: [
      {value: 'agritech'},
      {value: 'farm-market'},
      {value: 'livestock'},
      {value: 'solar'},
      {value: 'water'},
    ],
  },
  {
    groupKey: 'community',
    options: [
      {value: 'health'},
      {value: 'transport'},
      {value: 'property'},
      {value: 'events'},
      {value: 'ngo'},
    ],
  },
  {
    groupKey: 'other',
    options: [{value: 'other'}],
  },
];

/* ------------------------------------------------------------------ */
/*  Steps                                                              */
/* ------------------------------------------------------------------ */

export const STEPS: StepDef[] = [
  // ─── 1. AUDIENCE ───────────────────────────────────────────────
  {
    id: 'audience',
    answerKey: 'techLevel',
    type: 'single',
    required: true,
    options: [{value: 'beginner'}, {value: 'some'}, {value: 'confident'}],
  },

  // ─── 2. PROJECT TYPE ───────────────────────────────────────────
  {
    id: 'projectType',
    answerKey: 'projectType',
    type: 'single',
    required: true,
    optionGroups: PROJECT_TYPE_GROUPS,
  },
  {
    id: 'projectTypeOther',
    answerKey: 'projectTypeOther',
    type: 'text',
    required: true,
    showIf: (a) => a.projectType === 'other',
  },

  // ─── 3. GOAL ───────────────────────────────────────────────────
  {
    id: 'goal',
    answerKey: 'goal',
    type: 'single',
    required: true,
    options: [
      {value: 'new-product'},
      {value: 'grow'},
      {value: 'save-time'},
      {value: 'reach'},
      {value: 'organize'},
      {value: 'other-goal'},
    ],
  },

  // ─── 4. SCOPE ──────────────────────────────────────────────────
  {
    id: 'scope',
    answerKey: 'scope',
    type: 'multi',
    required: true,
    options: [
      {value: 'design'},
      {value: 'frontend'},
      {value: 'backend'},
      {value: 'mobile'},
      {value: 'payments'},
      {value: 'data'},
      {value: 'hosting'},
      {value: 'support'},
    ],
  },

  // ─── 5. PLATFORM ───────────────────────────────────────────────
  {
    id: 'platform',
    answerKey: 'platform',
    type: 'multi',
    required: true,
    options: [
      {value: 'web'},
      {value: 'android'},
      {value: 'ios'},
      {value: 'ussd'},
      {value: 'whatsapp'},
      {value: 'offline'},
    ],
  },

  // ─── 6. BUDGET ─────────────────────────────────────────────────
  {
    id: 'budget',
    answerKey: 'budget',
    type: 'single',
    required: true,
    options: [
      {value: 'lt-50k'},
      {value: '50-200k'},
      {value: '200-500k'},
      {value: 'gt-500k'},
      {value: 'unsure'},
    ],
  },

  // ─── 7. TIMELINE ───────────────────────────────────────────────
  {
    id: 'timeline',
    answerKey: 'timeline',
    type: 'single',
    required: true,
    options: [
      {value: 'asap'},
      {value: '1-3mo'},
      {value: '3-6mo'},
      {value: 'flex'},
    ],
  },

  // ─── 8. WEBSITE (optional) ─────────────────────────────────────
  {
    id: 'website',
    answerKey: 'website',
    type: 'url',
    required: false,
  },

  // ─── 9. CONTACT ────────────────────────────────────────────────
  {
    id: 'contact',
    answerKey: 'name',
    type: 'text',
    required: true,
  },
];

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

export function visibleSteps(answers: ProjectAnswers): StepDef[] {
  return STEPS.filter((s) => !s.showIf || s.showIf(answers));
}