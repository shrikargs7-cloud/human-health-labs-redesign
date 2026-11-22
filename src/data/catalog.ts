export type TestCategory =
  | 'Full Body'
  | 'Diabetes'
  | 'Heart'
  | 'Thyroid'
  | 'Vitamins'
  | 'Liver & Kidney'
  | 'Hormones'
  | 'Blood & CBC'
  | 'Senior & Women';

export interface ParameterGroup {
  groupName: string;
  count: number;
  items: string[];
}

export interface HealthPackage {
  id: string;
  name: string;
  tagline: string;
  category: TestCategory;
  parametersCount: number;
  price: number;
  mrp: number;
  discountPct: number;
  tatHours: number;
  fastingRequired: boolean;
  fastingHours?: string;
  sampleTypes: string[];
  recommendedFor: string;
  badge?: string;
  featured?: boolean;
  parameterGroups: ParameterGroup[];
}

export interface DiagnosticTest {
  id: string;
  code: string;
  name: string;
  shortDescription: string;
  category: TestCategory;
  price: number;
  mrp: number;
  tatHours: number;
  fastingRequired: boolean;
  fastingNote: string;
  sampleType: string;
  popular?: boolean;
  parametersIncluded: string[];
}

export interface HealthConcernItem {
  id: TestCategory;
  label: string;
  subtitle: string;
  iconKey:
    | 'activity'
    | 'droplet'
    | 'heart'
    | 'shield'
    | 'sun'
    | 'stethoscope'
    | 'sparkles'
    | 'testtube';
}

export const HEALTH_CONCERNS: HealthConcernItem[] = [
  { id: 'Full Body', label: 'Full Body', subtitle: 'Preventive checkups', iconKey: 'activity' },
  { id: 'Diabetes', label: 'Diabetes', subtitle: 'HbA1c & glucose', iconKey: 'droplet' },
  { id: 'Heart', label: 'Heart & Lipid', subtitle: 'Cholesterol & CRP', iconKey: 'heart' },
  { id: 'Thyroid', label: 'Thyroid', subtitle: 'TSH, T3, T4 & Free', iconKey: 'shield' },
  { id: 'Vitamins', label: 'Vitamins', subtitle: 'Vit D, B12 & Iron', iconKey: 'sun' },
  { id: 'Liver & Kidney', label: 'Liver & Kidney', subtitle: 'LFT, KFT & Urine', iconKey: 'stethoscope' },
  { id: 'Hormones', label: 'Hormones', subtitle: 'PCOS, AMH & PSA', iconKey: 'sparkles' },
  { id: 'Blood & CBC', label: 'Blood & Fever', subtitle: 'CBC, ESR & Dengue', iconKey: 'testtube' },
];

export const HEALTH_PACKAGES: HealthPackage[] = [
  {
    id: 'pkg-full-body-84',
    name: 'Comprehensive Full Body Checkup',
    tagline: 'Complete annual preventive screening across 9 vital organ systems',
    category: 'Full Body',
    parametersCount: 84,
    price: 1999,
    mrp: 3500,
    discountPct: 43,
    tatHours: 8,
    fastingRequired: true,
    fastingHours: '10–12 hrs overnight fasting',
    sampleTypes: ['Blood (EDTA + Serum + Fluoride)', 'Urine Midstream'],
    recommendedFor: 'Adults 21+ for annual baseline screening & metabolic health',
    badge: 'Most Popular',
    featured: true,
    parameterGroups: [
      {
        groupName: 'Complete Hemogram (CBC + ESR)',
        count: 26,
        items: ['Hemoglobin', 'RBC, WBC & Platelets', 'Differential Leucocyte Count', 'MCV, MCH, MCHC', 'ESR'],
      },
      {
        groupName: 'Liver & Kidney Profiles (LFT + KFT)',
        count: 22,
        items: ['SGOT (AST) & SGPT (ALT)', 'Total/Direct Bilirubin', 'Albumin & Globulin', 'Serum Creatinine & BUN', 'Uric Acid & Electrolytes'],
      },
      {
        groupName: 'Lipid & Diabetes Screen',
        count: 14,
        items: ['Total Cholesterol', 'HDL & LDL Cholesterol', 'Triglycerides', 'HbA1c', 'Fasting Blood Glucose'],
      },
      {
        groupName: 'Thyroid, Vitamins & Urine Routine',
        count: 22,
        items: ['TSH, T3 & T4', 'Vitamin D (25-OH)', 'Vitamin B12', 'Serum Iron', 'Complete Urine Microscopy'],
      },
    ],
  },
  {
    id: 'pkg-wellness-basic',
    name: 'Wellness Basic Checkup',
    tagline: 'Essential blood, sugar, liver, kidney & thyroid check for young adults',
    category: 'Full Body',
    parametersCount: 36,
    price: 899,
    mrp: 1600,
    discountPct: 44,
    tatHours: 6,
    fastingRequired: true,
    fastingHours: '8–10 hrs overnight fasting',
    sampleTypes: ['Blood (EDTA + Serum + Fluoride)'],
    recommendedFor: 'First-time preventive screening & routine 6-month check',
    badge: 'Starter Value',
    parameterGroups: [
      {
        groupName: 'Complete Blood Count (CBC)',
        count: 20,
        items: ['Hemoglobin', 'Total Leukocyte Count', 'Platelet Count', 'PCV & RBC Indices'],
      },
      {
        groupName: 'Glucose & Thyroid Screen',
        count: 4,
        items: ['Fasting Blood Sugar', 'TSH Ultrasensitive', 'Total T3', 'Total T4'],
      },
      {
        groupName: 'Basic Liver & Kidney',
        count: 12,
        items: ['SGOT & SGPT', 'Total Bilirubin', 'Serum Creatinine', 'Blood Urea', 'Uric Acid'],
      },
    ],
  },
  {
    id: 'pkg-diabetes-care',
    name: 'Diabetes Care Panel',
    tagline: 'Deep glycemic control, insulin resistance, kidney & lipid protection',
    category: 'Diabetes',
    parametersCount: 52,
    price: 1299,
    mrp: 2200,
    discountPct: 41,
    tatHours: 6,
    fastingRequired: true,
    fastingHours: '10–12 hrs overnight fasting',
    sampleTypes: ['Blood (EDTA + Fluoride + Serum)', 'Spot Urine'],
    recommendedFor: 'Pre-diabetic & diabetic individuals tracking 3-month control',
    badge: 'Doctor Pick',
    parameterGroups: [
      {
        groupName: 'Glycemic & Insulin Control',
        count: 5,
        items: ['HbA1c', 'Estimated Average Glucose', 'Fasting Blood Sugar', 'Fasting Insulin', 'HOMA-IR Index'],
      },
      {
        groupName: 'Renal Microalbumin & KFT',
        count: 11,
        items: ['Urine Microalbumin/Creatinine Ratio', 'Serum Creatinine', 'eGFR', 'BUN', 'Sodium & Potassium'],
      },
      {
        groupName: 'Lipid & Complete Hemogram',
        count: 36,
        items: ['Full Lipid Profile (8)', 'CBC (24)', 'Liver Enzymes (SGOT/SGPT)'],
      },
    ],
  },
  {
    id: 'pkg-heart-care',
    name: 'Heart & Lipid Care',
    tagline: 'Cardiac risk markers, Apo-B, hs-CRP, homocysteine & cholesterol ratios',
    category: 'Heart',
    parametersCount: 62,
    price: 1599,
    mrp: 2800,
    discountPct: 43,
    tatHours: 8,
    fastingRequired: true,
    fastingHours: '10–12 hrs overnight fasting',
    sampleTypes: ['Blood (Serum + EDTA + Fluoride)'],
    recommendedFor: 'Sedentary professionals, hypertension & family history of cardiac care',
    badge: 'Cardiac Focus',
    parameterGroups: [
      {
        groupName: 'Advanced Cardiac Risk Markers',
        count: 6,
        items: ['High-Sensitivity CRP (hs-CRP)', 'Apolipoprotein A1 & B', 'Apo B / Apo A1 Ratio', 'Lipoprotein(a)'],
      },
      {
        groupName: 'Complete Lipid Profile',
        count: 9,
        items: ['Total Cholesterol', 'HDL, LDL & VLDL', 'Triglycerides', 'Non-HDL Cholesterol', 'TC/HDL Ratio'],
      },
      {
        groupName: 'Metabolic, Electrolytes & CBC',
        count: 47,
        items: ['HbA1c & Fasting Glucose', 'KFT & Electrolytes', 'Liver Function', 'Complete Blood Count'],
      },
    ],
  },
  {
    id: 'pkg-womens-wellness',
    name: "Women's Preventive Wellness",
    tagline: 'Tailored iron stores, thyroid balance, calcium, vitamins & hormone screen',
    category: 'Senior & Women',
    parametersCount: 74,
    price: 2199,
    mrp: 3900,
    discountPct: 44,
    tatHours: 12,
    fastingRequired: true,
    fastingHours: '8–10 hrs overnight fasting',
    sampleTypes: ['Blood (EDTA + Serum + Fluoride)', 'Urine Midstream'],
    recommendedFor: 'Women 20–55 monitoring fatigue, thyroid, bone & iron health',
    badge: 'Women Care',
    parameterGroups: [
      {
        groupName: 'Anemia & Micronutrients',
        count: 8,
        items: ['Serum Iron', 'TIBC & Transferrin Saturation', 'Ferritin', 'Vitamin D (25-OH)', 'Vitamin B12', 'Calcium'],
      },
      {
        groupName: 'Thyroid & Reproductive Baseline',
        count: 6,
        items: ['Free T3 & Free T4', 'Ultrasensitive TSH', 'FSH & LH', 'Prolactin'],
      },
      {
        groupName: 'CBC, LFT, KFT, Lipid & Urine',
        count: 60,
        items: ['Complete Hemogram (24)', 'LFT (11)', 'KFT (9)', 'Lipid Profile (8)', 'Urine Routine (8)'],
      },
    ],
  },
  {
    id: 'pkg-senior-complete',
    name: 'Senior Citizen Complete Care',
    tagline: 'Comprehensive 92-parameter geriatric health, bone, cardiac & vitamin panel',
    category: 'Senior & Women',
    parametersCount: 92,
    price: 2799,
    mrp: 4999,
    discountPct: 44,
    tatHours: 12,
    fastingRequired: true,
    fastingHours: '10–12 hrs overnight fasting',
    sampleTypes: ['Blood (EDTA + Serum + Fluoride)', 'Urine Midstream'],
    recommendedFor: 'Parents & seniors 55+ with gentle morning home sample collection',
    badge: 'Best Value',
    parameterGroups: [
      {
        groupName: 'Cardiac, Bone & Electrolyte Panel',
        count: 14,
        items: ['hs-CRP', 'Calcium & Phosphorus', 'Vitamin D & B12', 'Sodium, Potassium & Chloride', 'Lipid Profile'],
      },
      {
        groupName: 'Diabetes, Thyroid & Iron',
        count: 12,
        items: ['HbA1c', 'Fasting Glucose', 'TSH, FT3, FT4', 'Iron, TIBC & Ferritin'],
      },
      {
        groupName: 'Full Organ Function & Hemogram',
        count: 66,
        items: ['CBC + ESR (26)', 'Comprehensive LFT (12)', 'KFT with eGFR (10)', 'Complete Urine Exam (18)'],
      },
    ],
  },
];

export const DIAGNOSTIC_TESTS: DiagnosticTest[] = [
  {
    id: 'test-cbc',
    code: 'HHL-CBC01',
    name: 'CBC (Complete Blood Count)',
    shortDescription: 'Evaluates red blood cells, white blood cells, hemoglobin, and platelets for infection or anemia.',
    category: 'Blood & CBC',
    price: 320,
    mrp: 450,
    tatHours: 6,
    fastingRequired: false,
    fastingNote: 'No fasting required',
    sampleType: '2 mL EDTA Whole Blood',
    popular: true,
    parametersIncluded: ['Hemoglobin', 'RBC Count', 'WBC Total & Differential', 'Platelet Count', 'MCV / MCH / MCHC'],
  },
  {
    id: 'test-cbc-retic-esr',
    code: 'HHL-CBC02',
    name: 'CBC + Retic + Peripheral Smear + ESR',
    shortDescription: 'Extended hematology profile pairing CBC with reticulocyte count, blood film morphology, and ESR.',
    category: 'Blood & CBC',
    price: 620,
    mrp: 850,
    tatHours: 6,
    fastingRequired: false,
    fastingNote: 'No fasting required',
    sampleType: '3 mL EDTA Whole Blood',
    popular: true,
    parametersIncluded: ['Complete Blood Count (24)', 'Reticulocyte Count', 'Peripheral Smear Review', 'ESR (Westergren)'],
  },
  {
    id: 'test-hba1c',
    code: 'HHL-DIA01',
    name: 'HbA1c (Glycosylated Hemoglobin)',
    shortDescription: 'Measures 3-month average blood glucose control using HPLC NGSP-certified methodology.',
    category: 'Diabetes',
    price: 380,
    mrp: 550,
    tatHours: 6,
    fastingRequired: false,
    fastingNote: 'No fasting required (anytime sample)',
    sampleType: '2 mL EDTA Whole Blood',
    popular: true,
    parametersIncluded: ['HbA1c %', 'Estimated Average Glucose (eAG)'],
  },
  {
    id: 'test-fbs',
    code: 'HHL-DIA02',
    name: 'Fasting Blood Sugar (FBS)',
    shortDescription: 'Baseline plasma glucose measurement taken after overnight fasting to screen for diabetes.',
    category: 'Diabetes',
    price: 120,
    mrp: 200,
    tatHours: 4,
    fastingRequired: true,
    fastingNote: '8–10 hrs overnight fasting (water allowed)',
    sampleType: '2 mL Fluoride Plasma',
    popular: true,
    parametersIncluded: ['Fasting Plasma Glucose'],
  },
  {
    id: 'test-thyroid-total',
    code: 'HHL-THY01',
    name: 'Thyroid Profile Total (T3, T4, TSH)',
    shortDescription: 'Core screening for hypothyroidism and hyperthyroidism measuring total hormones and pituitary TSH.',
    category: 'Thyroid',
    price: 490,
    mrp: 750,
    tatHours: 6,
    fastingRequired: false,
    fastingNote: 'No fasting required',
    sampleType: '3 mL Serum (SST)',
    popular: true,
    parametersIncluded: ['Total Triiodothyronine (T3)', 'Total Thyroxine (T4)', 'TSH Ultrasensitive'],
  },
  {
    id: 'test-thyroid-free',
    code: 'HHL-THY02',
    name: 'Free Thyroid Profile (FT3, FT4, TSH)',
    shortDescription: 'Measures biologically active unbound thyroid hormones for accurate pregnancy and therapy monitoring.',
    category: 'Thyroid',
    price: 690,
    mrp: 1050,
    tatHours: 6,
    fastingRequired: false,
    fastingNote: 'No fasting required (take thyroid pill after draw if advised)',
    sampleType: '3 mL Serum (SST)',
    parametersIncluded: ['Free T3', 'Free T4', 'TSH Ultrasensitive'],
  },
  {
    id: 'test-lipid',
    code: 'HHL-HRT01',
    name: 'Lipid Profile Complete',
    shortDescription: 'Assesses cardiovascular cholesterol balance including HDL, LDL, VLDL, triglycerides, and risk ratios.',
    category: 'Heart',
    price: 420,
    mrp: 680,
    tatHours: 6,
    fastingRequired: true,
    fastingNote: '10–12 hrs fasting preferred',
    sampleType: '3 mL Serum (SST)',
    popular: true,
    parametersIncluded: ['Total Cholesterol', 'Triglycerides', 'HDL & LDL', 'VLDL & Non-HDL', 'Cholesterol/HDL Ratio'],
  },
  {
    id: 'test-vit-d',
    code: 'HHL-VIT01',
    name: 'Vitamin D (25-Hydroxy)',
    shortDescription: 'Checks total 25-OH Vitamin D stores vital for bone density, immunity, and muscle strength.',
    category: 'Vitamins',
    price: 799,
    mrp: 1400,
    tatHours: 12,
    fastingRequired: false,
    fastingNote: 'No fasting required',
    sampleType: '3 mL Serum (SST)',
    popular: true,
    parametersIncluded: ['25-Hydroxy Vitamin D Total'],
  },
  {
    id: 'test-vit-b12',
    code: 'HHL-VIT02',
    name: 'Vitamin B12 (Cyanocobalamin)',
    shortDescription: 'Detects B12 deficiency linked to fatigue, nerve tingling, memory fog, and vegetarian diets.',
    category: 'Vitamins',
    price: 599,
    mrp: 1050,
    tatHours: 8,
    fastingRequired: false,
    fastingNote: 'No fasting required',
    sampleType: '3 mL Serum (SST)',
    popular: true,
    parametersIncluded: ['Serum Vitamin B12'],
  },
  {
    id: 'test-lft',
    code: 'HHL-LIV01',
    name: 'Liver Function Test (LFT)',
    shortDescription: 'Evaluates liver enzymes, bilirubin clearance, and serum proteins to check hepatic wellness.',
    category: 'Liver & Kidney',
    price: 480,
    mrp: 750,
    tatHours: 6,
    fastingRequired: false,
    fastingNote: 'No fasting required',
    sampleType: '3 mL Serum (SST)',
    popular: true,
    parametersIncluded: ['SGOT (AST)', 'SGPT (ALT)', 'Alkaline Phosphatase', 'Bilirubin Total/Direct/Indirect', 'Total Protein & Albumin'],
  },
  {
    id: 'test-kft',
    code: 'HHL-KID01',
    name: 'Kidney Function Test (KFT / RFT)',
    shortDescription: 'Measures creatinine, urea, uric acid, and electrolytes to assess kidney filtration efficiency.',
    category: 'Liver & Kidney',
    price: 520,
    mrp: 820,
    tatHours: 6,
    fastingRequired: false,
    fastingNote: 'No fasting required',
    sampleType: '3 mL Serum (SST)',
    popular: true,
    parametersIncluded: ['Serum Creatinine', 'eGFR', 'Blood Urea Nitrogen (BUN)', 'Uric Acid', 'Na, K, Cl Electrolytes'],
  },
  {
    id: 'test-iron',
    code: 'HHL-VIT03',
    name: 'Iron Studies (Serum Iron, TIBC & Ferritin)',
    shortDescription: 'Comprehensive iron reserve and transport check to diagnose iron-deficiency anemia early.',
    category: 'Vitamins',
    price: 750,
    mrp: 1200,
    tatHours: 8,
    fastingRequired: false,
    fastingNote: 'Morning sample preferred; no strict fasting',
    sampleType: '3 mL Serum (SST)',
    parametersIncluded: ['Serum Iron', 'TIBC', 'Transferrin Saturation %', 'Serum Ferritin'],
  },
  {
    id: 'test-hscrp',
    code: 'HHL-HRT02',
    name: 'High-Sensitivity CRP (hs-CRP)',
    shortDescription: 'Detects low-grade vascular inflammation associated with long-term cardiovascular risk.',
    category: 'Heart',
    price: 550,
    mrp: 850,
    tatHours: 8,
    fastingRequired: false,
    fastingNote: 'No fasting required',
    sampleType: '2 mL Serum (SST)',
    parametersIncluded: ['hs-CRP Quantitative'],
  },
  {
    id: 'test-urine-routine',
    code: 'HHL-URN01',
    name: 'Urine Routine & Microscopy',
    shortDescription: 'Screens for urinary tract infections, sugar/protein leakage, crystals, and kidney sediments.',
    category: 'Liver & Kidney',
    price: 180,
    mrp: 280,
    tatHours: 4,
    fastingRequired: false,
    fastingNote: 'No fasting required (clean midstream sample)',
    sampleType: '20 mL Sterile Urine Container',
    parametersIncluded: ['Physical & Chemical Exam', 'Glucose & Ketones', 'Pus Cells & RBCs', 'Casts & Crystals'],
  },
  {
    id: 'test-urine-microalbumin',
    code: 'HHL-DIA03',
    name: '24-Hour Urinary Microalbumin',
    shortDescription: 'Early detection of diabetic kidney stress by quantifying tiny albumin traces over 24 hours.',
    category: 'Diabetes',
    price: 540,
    mrp: 800,
    tatHours: 12,
    fastingRequired: false,
    fastingNote: 'No fasting required (24-hr collection bottle supplied)',
    sampleType: '24-Hour Urine Collection',
    parametersIncluded: ['24-Hr Urine Albumin', 'Total Volume Calculation'],
  },
  {
    id: 'test-urine-creatinine',
    code: 'HHL-KID02',
    name: '24-Hour Urinary Creatinine',
    shortDescription: 'Measures daily urinary creatinine excretion for renal clearance and metabolic assessment.',
    category: 'Liver & Kidney',
    price: 300,
    mrp: 480,
    tatHours: 12,
    fastingRequired: false,
    fastingNote: 'No fasting required',
    sampleType: '24-Hour Urine Collection',
    parametersIncluded: ['24-Hr Urine Creatinine'],
  },
  {
    id: 'test-fasting-insulin',
    code: 'HHL-DIA04',
    name: 'Fasting Insulin',
    shortDescription: 'Identifies early insulin resistance and metabolic syndrome years before blood sugar spikes.',
    category: 'Diabetes',
    price: 580,
    mrp: 900,
    tatHours: 8,
    fastingRequired: true,
    fastingNote: '10–12 hrs overnight fasting required',
    sampleType: '2 mL Serum (SST)',
    parametersIncluded: ['Serum Insulin (Fasting)'],
  },
  {
    id: 'test-electrolytes',
    code: 'HHL-KID03',
    name: 'Serum Electrolytes (Na, K, Cl)',
    shortDescription: 'Checks sodium, potassium, and chloride balance vital for hydration, heart rhythm, and blood pressure.',
    category: 'Liver & Kidney',
    price: 360,
    mrp: 550,
    tatHours: 6,
    fastingRequired: false,
    fastingNote: 'No fasting required',
    sampleType: '2 mL Serum (SST)',
    parametersIncluded: ['Sodium (Na+)', 'Potassium (K+)', 'Chloride (Cl-)'],
  },
  {
    id: 'test-dengue',
    code: 'HHL-BLD03',
    name: 'Dengue Fever Panel (NS1 + IgM + IgG)',
    shortDescription: 'Rapid early-to-late phase dengue viral detection for acute fever evaluation.',
    category: 'Blood & CBC',
    price: 950,
    mrp: 1500,
    tatHours: 4,
    fastingRequired: false,
    fastingNote: 'No fasting required',
    sampleType: '3 mL Serum (SST)',
    parametersIncluded: ['Dengue NS1 Antigen', 'Dengue IgM Antibody', 'Dengue IgG Antibody'],
  },
  {
    id: 'test-uric-acid',
    code: 'HHL-KID04',
    name: 'Uric Acid (Serum)',
    shortDescription: 'Evaluates purine metabolism for joint pain, gout flare evaluation, and kidney stone risk.',
    category: 'Liver & Kidney',
    price: 210,
    mrp: 320,
    tatHours: 4,
    fastingRequired: false,
    fastingNote: 'No fasting required',
    sampleType: '2 mL Serum (SST)',
    parametersIncluded: ['Serum Uric Acid'],
  },
  {
    id: 'test-calcium',
    code: 'HHL-VIT04',
    name: 'Serum Calcium',
    shortDescription: 'Measures circulating blood calcium for bone mineralization, nerve signaling, and parathyroid health.',
    category: 'Vitamins',
    price: 220,
    mrp: 350,
    tatHours: 4,
    fastingRequired: false,
    fastingNote: 'No fasting required',
    sampleType: '2 mL Serum (SST)',
    parametersIncluded: ['Total Serum Calcium'],
  },
  {
    id: 'test-esr',
    code: 'HHL-BLD04',
    name: 'ESR (Erythrocyte Sedimentation Rate)',
    shortDescription: 'Non-specific inflammation indicator useful alongside CBC for fever and autoimmune monitoring.',
    category: 'Blood & CBC',
    price: 140,
    mrp: 220,
    tatHours: 4,
    fastingRequired: false,
    fastingNote: 'No fasting required',
    sampleType: '2 mL EDTA Whole Blood',
    parametersIncluded: ['ESR (1-Hour Automated)'],
  },
  {
    id: 'test-pcos-panel',
    code: 'HHL-HRM01',
    name: 'PCOD / PCOS Hormone Panel',
    shortDescription: 'Targeted endocrine evaluation covering LH, FSH, Testosterone, Prolactin, TSH, and DHEA-S.',
    category: 'Hormones',
    price: 1850,
    mrp: 2900,
    tatHours: 24,
    fastingRequired: true,
    fastingNote: 'Morning fasting sample recommended (Day 2–3 of cycle if advised)',
    sampleType: '4 mL Serum (SST)',
    parametersIncluded: ['LH & FSH', 'Total Testosterone', 'Prolactin', 'DHEA-S', 'TSH'],
  },
  {
    id: 'test-psa',
    code: 'HHL-HRM02',
    name: 'Prostate Specific Antigen (Total PSA)',
    shortDescription: 'Preventive prostate screening biomarker recommended annually for men over 45.',
    category: 'Hormones',
    price: 650,
    mrp: 1050,
    tatHours: 12,
    fastingRequired: false,
    fastingNote: 'No fasting required',
    sampleType: '3 mL Serum (SST)',
    parametersIncluded: ['Total PSA (CLIA)'],
  },
  {
    id: 'test-rf',
    code: 'HHL-BLD05',
    name: 'Rheumatoid Factor (RF Quantitative)',
    shortDescription: 'Quantifies rheumatoid autoantibodies in patients experiencing persistent joint stiffness or swelling.',
    category: 'Blood & CBC',
    price: 450,
    mrp: 700,
    tatHours: 8,
    fastingRequired: false,
    fastingNote: 'No fasting required',
    sampleType: '2 mL Serum (SST)',
    parametersIncluded: ['Rheumatoid Factor Quantitative (IU/mL)'],
  },
  {
    id: 'test-amh',
    code: 'HHL-HRM03',
    name: 'AMH (Anti-Mullerian Hormone)',
    shortDescription: 'Assesses ovarian reserve independently of menstrual cycle day using automated CLIA assay.',
    category: 'Hormones',
    price: 1650,
    mrp: 2450,
    tatHours: 24,
    fastingRequired: false,
    fastingNote: 'No fasting required',
    sampleType: '3 mL Serum (SST)',
    parametersIncluded: ['Anti-Mullerian Hormone (ng/mL)'],
  },
  {
    id: 'test-17ohp',
    code: 'HHL-HRM04',
    name: '17-OH Progesterone',
    shortDescription: 'Specialized adrenal steroid test evaluating congenital adrenal hyperplasia and androgen excess.',
    category: 'Hormones',
    price: 900,
    mrp: 1350,
    tatHours: 24,
    fastingRequired: false,
    fastingNote: 'Early morning blood draw recommended (8–10 AM)',
    sampleType: '3 mL Serum (SST)',
    parametersIncluded: ['17-Hydroxyprogesterone'],
  },
  {
    id: 'test-17-ketosteroids',
    code: 'HHL-HRM05',
    name: '17-Ketosteroids (24-Hr Urine)',
    shortDescription: 'Specialized 24-hour urinary steroid metabolite assay for adrenal and gonadal workups.',
    category: 'Hormones',
    price: 4450,
    mrp: 5600,
    tatHours: 48,
    fastingRequired: false,
    fastingNote: 'No fasting required; 24-hr preserved urine container provided',
    sampleType: '24-Hour Urine Collection',
    parametersIncluded: ['24-Hr Urinary 17-Ketosteroids'],
  },
];

export interface TestimonialItem {
  id: string;
  name: string;
  initials: string;
  locality: string;
  packageBooked: string;
  rating: number;
  quote: string;
  verifiedDate: string;
}

export const TESTIMONIALS: TestimonialItem[] = [
  {
    id: 'rev-1',
    name: 'Priya Subramanian',
    initials: 'PS',
    locality: 'Indiranagar, Bengaluru',
    packageBooked: 'Comprehensive Full Body Checkup',
    rating: 5,
    quote:
      'Booked the 7:00 AM fasting slot for my parents. Phlebotomist arrived right on time with sealed single-use vacutainers, and our signed PDF reports arrived on WhatsApp by 2:15 PM.',
    verifiedDate: 'Verified Patient • Oct 2026',
  },
  {
    id: 'rev-2',
    name: 'Rahul Kulkarni',
    initials: 'RK',
    locality: 'HSR Layout, Bengaluru',
    packageBooked: 'Heart & Lipid Care',
    rating: 5,
    quote:
      'I loved that every parameter and fasting instruction was clearly shown before checkout. No surprise fees, cold-chain transport box was visible at pickup, and my cardiologist appreciated the Apo-B breakdown.',
    verifiedDate: 'Verified Patient • Nov 2026',
  },
  {
    id: 'rev-3',
    name: 'Neha Mahajan',
    initials: 'NM',
    locality: 'Whitefield, Bengaluru',
    packageBooked: "Women's Preventive Wellness",
    rating: 5,
    quote:
      'Uploaded my gynecologist prescription and got a clear quote within 10 minutes. Home collection was gentle and painless, and the online sample tracker showed every step from pickup to MD pathologist sign-off.',
    verifiedDate: 'Verified Patient • Nov 2026',
  },
];

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const FAQS: FaqItem[] = [
  {
    id: 'faq-1',
    question: 'How fast is home sample collection across Bengaluru?',
    answer:
      'Once your slot is confirmed, a certified phlebotomist from the nearest Bengaluru hub reaches your doorstep within your selected window (as fast as 30 minutes for express slots in Indiranagar, Koramangala, HSR Layout, Whitefield, and Jayanagar). Home collection is free for orders ₹599 and above; orders under ₹599 carry a nominal ₹99 visit fee.',
  },
  {
    id: 'faq-2',
    question: 'Are the diagnostic labs NABL accredited and how are reports verified?',
    answer:
      'All samples are barcoded at your doorstep, transported in temperature-monitored 2–8°C cold-chain boxes, and processed exclusively at NABL-accredited (ISO 15189:2022) partner reference laboratories. Every report undergoes two-tier quality checks and MD Pathologist sign-off before digital release.',
  },
  {
    id: 'faq-3',
    question: 'What does fasting mean before a blood test — can I drink water?',
    answer:
      'For fasting packages (Lipid Profile, FBS, Fasting Insulin, Full Body Checkups), avoid food, tea, coffee, milk, and juices for 10–12 hours prior to collection. Plain drinking water is encouraged and helps make blood draws smoother and more comfortable.',
  },
  {
    id: 'faq-4',
    question: 'How and when will I receive my reports?',
    answer:
      'Routine blood and urine profiles (CBC, HbA1c, Thyroid, LFT, KFT, Lipid) are released digitally within 6–8 hours via encrypted PDF on WhatsApp, email, and our Report Tracker. Specialized hormone assays take 12–24 hours.',
  },
  {
    id: 'faq-5',
    question: 'Can I reschedule or cancel a booking without penalties?',
    answer:
      'Yes. You can reschedule or cancel free of charge any time up to 2 hours before your scheduled phlebotomist visit by calling +91 70220 16377 or messaging us on WhatsApp. Prepaid cancellations are refunded 100% within 3–5 business days.',
  },
];

export interface DemoReportRecord {
  bookingId: string;
  patientName: string;
  bookedDate: string;
  locality: string;
  items: string[];
  status: 'Sample Collected' | 'Lab Processing' | 'Report Ready';
  steps: Array<{
    title: string;
    detail: string;
    time: string;
    state: 'done' | 'current' | 'pending';
  }>;
  highlights?: Array<{
    biomarker: string;
    result: string;
    range: string;
    flag: 'Normal' | 'Attention';
  }>;
}

export const DEMO_REPORTS: Record<string, DemoReportRecord> = {
  'HHL-2026-4821': {
    bookingId: 'HHL-2026-4821',
    patientName: 'Ananya Deshmukh',
    bookedDate: 'Today, 07:15 AM',
    locality: 'Indiranagar (560038)',
    items: ['Comprehensive Full Body Checkup (84 Parameters)'],
    status: 'Report Ready',
    steps: [
      { title: 'Booking Confirmed', detail: 'Slot assigned to Indiranagar Hub', time: '06:42 AM', state: 'done' },
      { title: 'Home Sample Collected', detail: 'Barcoded EDTA, SST & Fluoride vials sealed', time: '07:18 AM', state: 'done' },
      { title: 'NABL Lab Processing', detail: 'Analyzed on automated Roche Cobas & Sysmex line', time: '09:40 AM', state: 'done' },
      { title: 'MD Pathologist Sign-off & Release', detail: 'Digital PDF signed by Dr. Kavitha Rao, MD', time: '01:05 PM', state: 'done' },
    ],
    highlights: [
      { biomarker: 'Hemoglobin', result: '13.6 g/dL', range: '12.0 – 15.5 g/dL', flag: 'Normal' },
      { biomarker: 'HbA1c', result: '5.4 %', range: '< 5.7 %', flag: 'Normal' },
      { biomarker: 'TSH Ultrasensitive', result: '2.42 µIU/mL', range: '0.35 – 4.94 µIU/mL', flag: 'Normal' },
      { biomarker: 'Vitamin D (25-OH)', result: '24.8 ng/mL', range: '30 – 100 ng/mL', flag: 'Attention' },
    ],
  },
  'HHL-2026-4990': {
    bookingId: 'HHL-2026-4990',
    patientName: 'Suresh Narayanan',
    bookedDate: 'Today, 06:50 AM',
    locality: 'Koramangala (560095)',
    items: ['Heart & Lipid Care (62 Parameters)', 'HbA1c'],
    status: 'Report Ready',
    steps: [
      { title: 'Booking Confirmed', detail: 'Slot assigned to Koramangala Hub', time: '06:15 AM', state: 'done' },
      { title: 'Home Sample Collected', detail: '10-hr fasting SST & EDTA vials sealed', time: '06:54 AM', state: 'done' },
      { title: 'NABL Lab Processing', detail: 'HPLC HbA1c & enzymatic lipid analysis completed', time: '09:30 AM', state: 'done' },
      { title: 'MD Pathologist Sign-off & Release', detail: 'Digital PDF signed by Dr. Arvind Shenoy, MD', time: '12:18 PM', state: 'done' },
    ],
    highlights: [
      { biomarker: 'HbA1c', result: '5.6 %', range: '< 5.7 %', flag: 'Normal' },
      { biomarker: 'LDL Cholesterol', result: '118 mg/dL', range: '< 100 mg/dL', flag: 'Attention' },
      { biomarker: 'HDL Cholesterol', result: '49 mg/dL', range: '40 – 80 mg/dL', flag: 'Normal' },
      { biomarker: 'hs-CRP', result: '1.9 mg/L', range: '< 1.0 mg/L', flag: 'Attention' },
    ],
  },
  'HHL-2026-5104': {
    bookingId: 'HHL-2026-5104',
    patientName: 'Karthik Venkataraman',
    bookedDate: 'Today, 08:30 AM',
    locality: 'HSR Layout (560102)',
    items: ['Thyroid Profile Total (T3, T4, TSH)', 'Vitamin B12 (Cyanocobalamin)'],
    status: 'Lab Processing',
    steps: [
      { title: 'Booking Confirmed', detail: 'Slot assigned to HSR Hub', time: '07:55 AM', state: 'done' },
      { title: 'Home Sample Collected', detail: 'Cold-chain pickup completed (Barcode #HHL90421)', time: '08:34 AM', state: 'done' },
      { title: 'NABL Lab Processing', detail: 'Chemiluminescence immunoassay in progress', time: 'ETA 02:30 PM', state: 'current' },
      { title: 'MD Pathologist Sign-off & Release', detail: 'Digital PDF delivered to WhatsApp & Email', time: 'Pending', state: 'pending' },
    ],
  },
};
