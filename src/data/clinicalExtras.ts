export interface PackageComparisonRow {
  label: string;
  category: string;
  coverage: Record<string, string | boolean>;
}

export const COMPARISON_ROWS: PackageComparisonRow[] = [
  {
    label: 'Complete Hemogram (CBC + ESR)',
    category: 'Blood & Anemia',
    coverage: {
      'pkg-wellness-basic': '20 Params',
      'pkg-diabetes-care': '24 Params',
      'pkg-heart-care': '24 Params',
      'pkg-full-body-84': '26 Params',
      'pkg-womens-wellness': '24 Params',
      'pkg-senior-complete': '26 Params',
    },
  },
  {
    label: 'Fasting Blood Sugar (FBS)',
    category: 'Diabetes',
    coverage: {
      'pkg-wellness-basic': true,
      'pkg-diabetes-care': true,
      'pkg-heart-care': true,
      'pkg-full-body-84': true,
      'pkg-womens-wellness': true,
      'pkg-senior-complete': true,
    },
  },
  {
    label: 'HbA1c (3-Month Avg Sugar)',
    category: 'Diabetes',
    coverage: {
      'pkg-wellness-basic': false,
      'pkg-diabetes-care': true,
      'pkg-heart-care': true,
      'pkg-full-body-84': true,
      'pkg-womens-wellness': false,
      'pkg-senior-complete': true,
    },
  },
  {
    label: 'Fasting Insulin & HOMA-IR',
    category: 'Diabetes',
    coverage: {
      'pkg-wellness-basic': false,
      'pkg-diabetes-care': true,
      'pkg-heart-care': false,
      'pkg-full-body-84': false,
      'pkg-womens-wellness': false,
      'pkg-senior-complete': false,
    },
  },
  {
    label: 'Complete Lipid Profile',
    category: 'Heart',
    coverage: {
      'pkg-wellness-basic': false,
      'pkg-diabetes-care': true,
      'pkg-heart-care': '9 Params',
      'pkg-full-body-84': '8 Params',
      'pkg-womens-wellness': '8 Params',
      'pkg-senior-complete': '9 Params',
    },
  },
  {
    label: 'Advanced Cardiac (hs-CRP & Apo-B)',
    category: 'Heart',
    coverage: {
      'pkg-wellness-basic': false,
      'pkg-diabetes-care': false,
      'pkg-heart-care': true,
      'pkg-full-body-84': false,
      'pkg-womens-wellness': false,
      'pkg-senior-complete': 'hs-CRP',
    },
  },
  {
    label: 'Liver Function Test (LFT)',
    category: 'Organs',
    coverage: {
      'pkg-wellness-basic': 'Basic (5)',
      'pkg-diabetes-care': 'Enzymes',
      'pkg-heart-care': '10 Params',
      'pkg-full-body-84': '11 Params',
      'pkg-womens-wellness': '11 Params',
      'pkg-senior-complete': '12 Params',
    },
  },
  {
    label: 'Kidney Function + eGFR + Electrolytes',
    category: 'Organs',
    coverage: {
      'pkg-wellness-basic': 'Basic (4)',
      'pkg-diabetes-care': '11 Params',
      'pkg-heart-care': '9 Params',
      'pkg-full-body-84': '11 Params',
      'pkg-womens-wellness': '9 Params',
      'pkg-senior-complete': '10 Params',
    },
  },
  {
    label: 'Thyroid Profile (T3, T4, TSH)',
    category: 'Thyroid',
    coverage: {
      'pkg-wellness-basic': true,
      'pkg-diabetes-care': false,
      'pkg-heart-care': false,
      'pkg-full-body-84': true,
      'pkg-womens-wellness': 'Free FT3/FT4',
      'pkg-senior-complete': 'Free FT3/FT4',
    },
  },
  {
    label: 'Vitamin D (25-Hydroxy)',
    category: 'Vitamins',
    coverage: {
      'pkg-wellness-basic': false,
      'pkg-diabetes-care': false,
      'pkg-heart-care': false,
      'pkg-full-body-84': true,
      'pkg-womens-wellness': true,
      'pkg-senior-complete': true,
    },
  },
  {
    label: 'Vitamin B12 (Cyanocobalamin)',
    category: 'Vitamins',
    coverage: {
      'pkg-wellness-basic': false,
      'pkg-diabetes-care': false,
      'pkg-heart-care': false,
      'pkg-full-body-84': true,
      'pkg-womens-wellness': true,
      'pkg-senior-complete': true,
    },
  },
  {
    label: 'Iron Studies & Ferritin',
    category: 'Vitamins',
    coverage: {
      'pkg-wellness-basic': false,
      'pkg-diabetes-care': false,
      'pkg-heart-care': false,
      'pkg-full-body-84': 'Serum Iron',
      'pkg-womens-wellness': 'Full Panel',
      'pkg-senior-complete': 'Full Panel',
    },
  },
  {
    label: 'Calcium & Bone Health',
    category: 'Bone',
    coverage: {
      'pkg-wellness-basic': false,
      'pkg-diabetes-care': false,
      'pkg-heart-care': false,
      'pkg-full-body-84': true,
      'pkg-womens-wellness': true,
      'pkg-senior-complete': 'Ca + Phos',
    },
  },
  {
    label: 'Urine Routine / Microalbumin',
    category: 'Urine',
    coverage: {
      'pkg-wellness-basic': false,
      'pkg-diabetes-care': 'Microalbumin',
      'pkg-heart-care': false,
      'pkg-full-body-84': 'Routine (18)',
      'pkg-womens-wellness': 'Routine (8)',
      'pkg-senior-complete': 'Routine (18)',
    },
  },
];

export interface NoExtraPrickAddon {
  testId: string;
  name: string;
  addonPrice: number;
  mrp: number;
  reason: string;
  tatHours: number;
  fastingRequired: boolean;
  sampleType: string;
}

export const NO_EXTRA_PRICK_ADDONS: NoExtraPrickAddon[] = [
  {
    testId: 'test-vit-d',
    name: 'Vitamin D (25-Hydroxy) — Add-on',
    addonPrice: 699,
    mrp: 1400,
    reason: 'Checks bone & immunity reserves using the same serum vial',
    tatHours: 12,
    fastingRequired: false,
    sampleType: 'Same Serum Draw (No Extra Prick)',
  },
  {
    testId: 'test-vit-b12',
    name: 'Vitamin B12 — Add-on',
    addonPrice: 499,
    mrp: 1050,
    reason: 'Screens fatigue, energy & nerve health on existing blood draw',
    tatHours: 8,
    fastingRequired: false,
    sampleType: 'Same Serum Draw (No Extra Prick)',
  },
  {
    testId: 'test-hba1c',
    name: 'HbA1c (3-Mo Average Sugar) — Add-on',
    addonPrice: 340,
    mrp: 550,
    reason: 'Adds 90-day glycemic average via same EDTA tube',
    tatHours: 6,
    fastingRequired: false,
    sampleType: 'Same EDTA Draw (No Extra Prick)',
  },
  {
    testId: 'test-iron',
    name: 'Iron Studies & Ferritin — Add-on',
    addonPrice: 650,
    mrp: 1200,
    reason: 'Pairs iron store reserves with CBC using zero extra needle pricks',
    tatHours: 8,
    fastingRequired: false,
    sampleType: 'Same Serum Draw (No Extra Prick)',
  },
];

export interface SmartBiomarker {
  name: string;
  category: string;
  value: number;
  unit: string;
  minRef: number;
  maxRef: number;
  scaleMin: number;
  scaleMax: number;
  status: 'Optimal' | 'Borderline' | 'Attention';
  note: string;
  history: Array<{ label: string; value: number }>;
}

export interface SmartReportDetail {
  bookingId: string;
  ageGender: string;
  nablId: string;
  barcode: string;
  signedBy: string;
  verifiedAt: string;
  doctorSummary: string;
  actionItems: string[];
  biomarkers: SmartBiomarker[];
}

export const SMART_REPORT_DETAILS: Record<string, SmartReportDetail> = {
  'HHL-2026-4821': {
    bookingId: 'HHL-2026-4821',
    ageGender: '34 Y / Female',
    nablId: 'NABL MC-4812 • ISO 15189:2022',
    barcode: 'HHL8841209',
    signedBy: 'Dr. Kavitha Rao, MD (Pathology) • Reg. KMC-68421',
    verifiedAt: 'Today, 01:05 PM',
    doctorSummary:
      'Overall hematology, glycemic control (HbA1c), and thyroid function are well within optimal clinical ranges. Vitamin D (25-OH) is mildly insufficient at 24.8 ng/mL — common among indoor Bengaluru professionals — and responds well to morning sunlight and physician-guided cholecalciferol supplementation.',
    actionItems: [
      'Discuss Vitamin D3 supplementation (typically 60,000 IU weekly for 8 weeks) with a clinician.',
      'Maintain balanced protein & iron intake; hemoglobin improved steadily over the past 12 months.',
      'Recommended follow-up screening: 6 months for Vitamin D re-check.',
    ],
    biomarkers: [
      {
        name: 'Hemoglobin',
        category: 'Complete Hemogram',
        value: 13.6,
        unit: 'g/dL',
        minRef: 12.0,
        maxRef: 15.5,
        scaleMin: 9.0,
        scaleMax: 17.5,
        status: 'Optimal',
        note: 'Healthy oxygen-carrying red cell reserve; steady improvement since 2025.',
        history: [
          { label: 'Nov 25', value: 12.4 },
          { label: 'May 26', value: 13.1 },
          { label: 'Nov 26', value: 13.6 },
        ],
      },
      {
        name: 'HbA1c (Glycosylated Hb)',
        category: 'Diabetes Screen',
        value: 5.4,
        unit: '%',
        minRef: 4.0,
        maxRef: 5.6,
        scaleMin: 3.8,
        scaleMax: 8.5,
        status: 'Optimal',
        note: 'Non-diabetic 3-month blood sugar average (<5.7% normal cutoff).',
        history: [
          { label: 'Nov 25', value: 5.7 },
          { label: 'May 26', value: 5.5 },
          { label: 'Nov 26', value: 5.4 },
        ],
      },
      {
        name: 'TSH Ultrasensitive',
        category: 'Thyroid Profile',
        value: 2.42,
        unit: 'µIU/mL',
        minRef: 0.35,
        maxRef: 4.94,
        scaleMin: 0.1,
        scaleMax: 7.0,
        status: 'Optimal',
        note: 'Balanced pituitary thyroid stimulation with zero subclinical drift.',
        history: [
          { label: 'Nov 25', value: 2.95 },
          { label: 'May 26', value: 2.61 },
          { label: 'Nov 26', value: 2.42 },
        ],
      },
      {
        name: 'Vitamin D (25-Hydroxy)',
        category: 'Vitamins & Bone',
        value: 24.8,
        unit: 'ng/mL',
        minRef: 30.0,
        maxRef: 100.0,
        scaleMin: 10.0,
        scaleMax: 100.0,
        status: 'Attention',
        note: 'Insufficient range (20–29 ng/mL). Optimal target is 30–60 ng/mL.',
        history: [
          { label: 'Nov 25', value: 18.2 },
          { label: 'May 26', value: 21.4 },
          { label: 'Nov 26', value: 24.8 },
        ],
      },
    ],
  },
  'HHL-2026-4990': {
    bookingId: 'HHL-2026-4990',
    ageGender: '46 Y / Male',
    nablId: 'NABL MC-4812 • ISO 15189:2022',
    barcode: 'HHL8841518',
    signedBy: 'Dr. Arvind Shenoy, MD (Biochemistry) • Reg. KMC-72109',
    verifiedAt: 'Today, 12:18 PM',
    doctorSummary:
      'Glycemic tracking shows strong improvement from borderline pre-diabetes down to 5.6%. LDL cholesterol is slightly above the ideal <100 mg/dL target at 118 mg/dL alongside mildly elevated hs-CRP, making dietary fiber, omega-3 intake, and regular Zone-2 cardio beneficial.',
    actionItems: [
      'Aim for 150 minutes/week of brisk aerobic activity and limit refined trans fats.',
      'Re-check Fasting Lipid Profile and hs-CRP after 12 weeks of lifestyle adjustment.',
      'Continue monitoring HbA1c quarterly to keep values below 5.7%.',
    ],
    biomarkers: [
      {
        name: 'HbA1c',
        category: 'Glycemic Control',
        value: 5.6,
        unit: '%',
        minRef: 4.0,
        maxRef: 5.6,
        scaleMin: 4.0,
        scaleMax: 8.5,
        status: 'Borderline',
        note: 'Right at upper normal threshold (5.7% begins pre-diabetic range).',
        history: [
          { label: 'Nov 25', value: 6.1 },
          { label: 'May 26', value: 5.8 },
          { label: 'Nov 26', value: 5.6 },
        ],
      },
      {
        name: 'LDL Cholesterol (Direct)',
        category: 'Lipid Profile',
        value: 118,
        unit: 'mg/dL',
        minRef: 40,
        maxRef: 100,
        scaleMin: 30,
        scaleMax: 190,
        status: 'Attention',
        note: 'Mildly above optimal <100 mg/dL preventive cardiac target.',
        history: [
          { label: 'Nov 25', value: 136 },
          { label: 'May 26', value: 126 },
          { label: 'Nov 26', value: 118 },
        ],
      },
      {
        name: 'HDL Cholesterol',
        category: 'Lipid Profile',
        value: 49,
        unit: 'mg/dL',
        minRef: 40,
        maxRef: 80,
        scaleMin: 20,
        scaleMax: 90,
        status: 'Optimal',
        note: 'Protective HDL fraction within healthy adult male target.',
        history: [
          { label: 'Nov 25', value: 42 },
          { label: 'May 26', value: 46 },
          { label: 'Nov 26', value: 49 },
        ],
      },
      {
        name: 'hs-CRP (Cardiac Inflammation)',
        category: 'Cardiac Risk',
        value: 1.9,
        unit: 'mg/L',
        minRef: 0.1,
        maxRef: 1.0,
        scaleMin: 0.1,
        scaleMax: 5.0,
        status: 'Borderline',
        note: 'Moderate cardiovascular risk band (1.0–3.0 mg/L); <1.0 mg/L is optimal.',
        history: [
          { label: 'Nov 25', value: 2.8 },
          { label: 'May 26', value: 2.3 },
          { label: 'Nov 26', value: 1.9 },
        ],
      },
    ],
  },
};

export interface DoctorLeader {
  id: string;
  name: string;
  initials: string;
  credentials: string;
  role: string;
  experience: string;
  regNo: string;
  focus: string;
}

export const MEDICAL_BOARD: DoctorLeader[] = [
  {
    id: 'doc-1',
    name: 'Dr. Kavitha Rao',
    initials: 'KR',
    credentials: 'MBBS, MD (Pathology)',
    role: 'Chief Laboratory Director & Hematopathologist',
    experience: '18+ Years Experience',
    regNo: 'KMC Reg. 68421',
    focus: 'Peripheral blood morphology, anemia differentials & dual-signature diagnostic QC.',
  },
  {
    id: 'doc-2',
    name: 'Dr. Arvind Shenoy',
    initials: 'AS',
    credentials: 'MBBS, MD (Biochemistry)',
    role: 'Head of Clinical Biochemistry & Quality Assurance',
    experience: '15+ Years Experience',
    regNo: 'KMC Reg. 72109',
    focus: 'Automated CLIA/HPLC calibration, HbA1c NGSP accuracy & Bio-Rad EQAS audits.',
  },
  {
    id: 'doc-3',
    name: 'Dr. Meenakshi Iyer',
    initials: 'MI',
    credentials: 'MBBS, MD (Microbiology)',
    role: 'Lead Molecular Diagnostics & Cold-Chain Audits',
    experience: '12+ Years Experience',
    regNo: 'KMC Reg. 81044',
    focus: 'Fever serology, sterile sample integrity & 2–8°C phlebotomy transport protocols.',
  },
];

export interface BengaluruHub {
  id: string;
  name: string;
  address: string;
  pincode: string;
  pickupEta: string;
  hours: string;
  accessibilityTags: string[];
  pincodesServed: string;
  mapsUrl: string;
}

export const BENGALURU_HUBS: BengaluruHub[] = [
  {
    id: 'hub-indiranagar',
    name: 'Indiranagar Flagship Diagnostic Hub',
    address: 'No. 42, 100 Feet Road, HAL 2nd Stage, Indiranagar, Bengaluru 560038',
    pincode: '560038',
    pickupEta: '20–30 min home pickup',
    hours: '6:30 AM – 9:00 PM (Daily)',
    accessibilityTags: ['Wheelchair Friendly', 'Parking Available', 'Senior Lounge'],
    pincodesServed: '560038, 560008, 560017, 560071, 560075',
    mapsUrl: 'https://maps.google.com/?q=100+Feet+Road+Indiranagar+Bengaluru+560038',
  },
  {
    id: 'hub-koramangala',
    name: 'Koramangala 6th Block Collection Hub',
    address: 'No. 18, 80 Feet Road, 6th Block, Koramangala, Bengaluru 560095',
    pincode: '560095',
    pickupEta: '25–35 min home pickup',
    hours: '6:30 AM – 8:30 PM (Daily)',
    accessibilityTags: ['Pediatric Phlebotomist', 'Parking Available'],
    pincodesServed: '560034, 560095, 560047, 560030',
    mapsUrl: 'https://maps.google.com/?q=80+Feet+Road+Koramangala+Bengaluru+560095',
  },
  {
    id: 'hub-hsr',
    name: 'HSR Layout Sector 2 Dispatch Center',
    address: 'No. 214, 27th Main Road, Sector 2, HSR Layout, Bengaluru 560102',
    pincode: '560102',
    pickupEta: '25–35 min home pickup',
    hours: '6:30 AM – 8:30 PM (Daily)',
    accessibilityTags: ['Wheelchair Friendly', 'Senior Priority Desk'],
    pincodesServed: '560102, 560103, 560068, 560100',
    mapsUrl: 'https://maps.google.com/?q=27th+Main+Road+HSR+Layout+Bengaluru+560102',
  },
  {
    id: 'hub-whitefield',
    name: 'Whitefield ITPL Main Rd Lab Hub',
    address: 'Ground Floor, Sigma Arcade, ITPL Main Road, Whitefield, Bengaluru 560066',
    pincode: '560066',
    pickupEta: '30–40 min home pickup',
    hours: '6:30 AM – 8:30 PM (Daily)',
    accessibilityTags: ['Corporate Express Desk', 'Parking Available'],
    pincodesServed: '560066, 560037, 560048',
    mapsUrl: 'https://maps.google.com/?q=ITPL+Main+Road+Whitefield+Bengaluru+560066',
  },
  {
    id: 'hub-jayanagar',
    name: 'Jayanagar 4th Block Family Center',
    address: 'No. 119, 11th Main Road, 4th Block, Jayanagar, Bengaluru 560011',
    pincode: '560011',
    pickupEta: '30–40 min home pickup',
    hours: '6:30 AM – 8:00 PM (Daily)',
    accessibilityTags: ['Senior Lounge', 'Wheelchair Friendly'],
    pincodesServed: '560011, 560004, 560076, 560078',
    mapsUrl: 'https://maps.google.com/?q=4th+Block+Jayanagar+Bengaluru+560011',
  },
];

export const NABL_CERT_DATA = {
  certificateNo: 'MC-4812',
  standard: 'ISO 15189:2022',
  validThrough: '31 October 2028',
  eqasPartners: 'Bio-Rad Unity Interlab (USA) & CMC Vellore EQAS',
  scopes: [
    'Clinical Biochemistry (CLIA, Spectrophotometry, ISE)',
    'Hematology & Coagulation (5-Part Differential, ESR)',
    'Clinical Pathology & Urinalysis',
    'Immunology & Endocrine Hormone Assays',
  ],
};
