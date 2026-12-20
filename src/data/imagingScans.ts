export type ScanCategory = 'All' | 'MRI & CT' | 'Ultrasound & X-Ray' | 'Cardiac & Bone';

export interface ImagingScan {
  id: string;
  code: string;
  name: string;
  category: Exclude<ScanCategory, 'All'>;
  shortDescription: string;
  price: number;
  mrp: number;
  tatHours: number;
  fastingRequired: boolean;
  fastingNote: string;
  sampleType: string;
}

export const IMAGING_SCANS: ImagingScan[] = [
  {
    id: 'scan-mri-brain',
    code: 'HHL-MRI01',
    name: 'MRI Brain (Plain)',
    category: 'MRI & CT',
    shortDescription: 'High-resolution 1.5T MRI neuroimaging reported by a senior MD Radiologist.',
    price: 5500,
    mrp: 7500,
    tatHours: 24,
    fastingRequired: false,
    fastingNote: 'No fasting • Remove metal objects',
    sampleType: 'Centre Visit • 1.5T MRI',
  },
  {
    id: 'scan-ct-head',
    code: 'HHL-CT01',
    name: 'CT Head (Plain)',
    category: 'MRI & CT',
    shortDescription: 'Rapid multi-slice cranial CT scan for headaches, trauma, or sinus evaluation.',
    price: 1800,
    mrp: 2600,
    tatHours: 6,
    fastingRequired: false,
    fastingNote: 'No fasting required',
    sampleType: 'Centre Visit • Multi-Slice CT',
  },
  {
    id: 'scan-ct-chest',
    code: 'HHL-CT02',
    name: 'CT Chest (HRCT)',
    category: 'MRI & CT',
    shortDescription: 'High-resolution chest CT imaging for lung parenchyma, cough, or infection workups.',
    price: 3200,
    mrp: 4500,
    tatHours: 6,
    fastingRequired: false,
    fastingNote: 'No fasting required',
    sampleType: 'Centre Visit • HRCT Scan',
  },
  {
    id: 'scan-usg-abdomen',
    code: 'HHL-USG01',
    name: 'Ultrasound Whole Abdomen',
    category: 'Ultrasound & X-Ray',
    shortDescription: 'Complete liver, gallbladder, kidney, pancreas & pelvis ultrasound evaluation.',
    price: 1200,
    mrp: 1800,
    tatHours: 4,
    fastingRequired: true,
    fastingNote: '6–8 hrs fasting • Drink water before scan',
    sampleType: 'Centre Visit • USG',
  },
  {
    id: 'scan-xray-chest',
    code: 'HHL-XR01',
    name: 'Digital X-Ray Chest PA',
    category: 'Ultrasound & X-Ray',
    shortDescription: 'Low-dose digital chest radiograph with crisp DICOM film and radiologist report.',
    price: 350,
    mrp: 550,
    tatHours: 2,
    fastingRequired: false,
    fastingNote: 'No fasting required',
    sampleType: 'Centre Visit • Digital DR',
  },
  {
    id: 'scan-ecg',
    code: 'HHL-ECG01',
    name: 'ECG (12-Lead Resting)',
    category: 'Cardiac & Bone',
    shortDescription: 'Quick 10-minute heart rhythm tracing interpreted by a clinical cardiologist.',
    price: 300,
    mrp: 500,
    tatHours: 1,
    fastingRequired: false,
    fastingNote: 'No fasting required',
    sampleType: 'Centre Visit • 12-Lead ECG',
  },
  {
    id: 'scan-echo-2d',
    code: 'HHL-ECH01',
    name: '2D Echo with Color Doppler',
    category: 'Cardiac & Bone',
    shortDescription: 'Detailed ultrasound of heart chambers, valves, ejection fraction & blood flow.',
    price: 2200,
    mrp: 3200,
    tatHours: 4,
    fastingRequired: false,
    fastingNote: 'No fasting required',
    sampleType: 'Centre Visit • Echocardiography',
  },
  {
    id: 'scan-dexa',
    code: 'HHL-DX01',
    name: 'DEXA Bone Mineral Density',
    category: 'Cardiac & Bone',
    shortDescription: 'Dual-energy X-ray scan measuring spine and hip bone strength for osteoporosis.',
    price: 2400,
    mrp: 3500,
    tatHours: 6,
    fastingRequired: false,
    fastingNote: 'No fasting required',
    sampleType: 'Centre Visit • DEXA Scan',
  },
];
