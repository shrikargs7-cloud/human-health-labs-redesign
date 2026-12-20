export type CatalogItemType = 'package' | 'test' | 'scan';

export interface PricedCatalogEntry {
  id: string;
  type: CatalogItemType;
  name: string;
  category?: string;
  price: number;
  mrp: number;
  fastingRequired: boolean;
  tatHours: number;
  sampleType: string;
  centreVisitOnly?: boolean;
  addonPrice?: number;
  addonName?: string;
}

export const FREE_HOME_COLLECTION_MIN = 599;
export const HOME_COLLECTION_FEE = 99;

export const TIME_SLOTS = [
  { id: 'slot-1', label: '6:30 – 7:30 AM', fastingTag: true, defaultCapacity: 6 },
  { id: 'slot-2', label: '7:30 – 8:30 AM', fastingTag: true, defaultCapacity: 6 },
  { id: 'slot-3', label: '8:30 – 10:00 AM', fastingTag: false, defaultCapacity: 6 },
  { id: 'slot-4', label: '10:00 – 12:00 PM', fastingTag: false, defaultCapacity: 6 },
  { id: 'slot-5', label: '2:00 – 4:00 PM', fastingTag: false, defaultCapacity: 6 },
  { id: 'slot-6', label: '5:00 – 7:00 PM', fastingTag: false, defaultCapacity: 6 },
] as const;

export const HUB_MAP: Record<string, { id: string; name: string; pincode: string; address: string }> = {
  'hub-indiranagar': {
    id: 'hub-indiranagar',
    name: 'Indiranagar Flagship Diagnostic Hub',
    pincode: '560038',
    address: 'No. 42, 100 Feet Road, HAL 2nd Stage, Indiranagar, Bengaluru 560038',
  },
  'hub-koramangala': {
    id: 'hub-koramangala',
    name: 'Koramangala 6th Block Collection Hub',
    pincode: '560095',
    address: 'No. 18, 80 Feet Road, 6th Block, Koramangala, Bengaluru 560095',
  },
  'hub-hsr': {
    id: 'hub-hsr',
    name: 'HSR Layout Sector 2 Dispatch Center',
    pincode: '560102',
    address: 'No. 214, 27th Main Road, Sector 2, HSR Layout, Bengaluru 560102',
  },
  'hub-whitefield': {
    id: 'hub-whitefield',
    name: 'Whitefield ITPL Main Rd Lab Hub',
    pincode: '560066',
    address: 'Ground Floor, Sigma Arcade, ITPL Main Road, Whitefield, Bengaluru 560066',
  },
  'hub-jayanagar': {
    id: 'hub-jayanagar',
    name: 'Jayanagar 4th Block Family Center',
    pincode: '560011',
    address: 'No. 119, 11th Main Road, 4th Block, Jayanagar, Bengaluru 560011',
  },
};

export function resolveHubIdForPincode(pincode: string): string {
  const clean = pincode.replace(/\D/g, '').slice(0, 6);
  if (['560034', '560095', '560047', '560030'].includes(clean)) return 'hub-koramangala';
  if (['560102', '560103', '560068', '560100'].includes(clean)) return 'hub-hsr';
  if (['560066', '560037', '560048'].includes(clean)) return 'hub-whitefield';
  if (['560011', '560004', '560076', '560078'].includes(clean)) return 'hub-jayanagar';
  return 'hub-indiranagar';
}

export const CATALOG_ENTRIES: PricedCatalogEntry[] = [
  // 6 Packages
  { id: 'pkg-full-body-84', type: 'package', name: 'Comprehensive Full Body Checkup', category: 'Full Body', price: 1999, mrp: 3500, fastingRequired: true, tatHours: 8, sampleType: 'Blood (EDTA + Serum + Fluoride), Urine Midstream' },
  { id: 'pkg-wellness-basic', type: 'package', name: 'Wellness Basic Checkup', category: 'Full Body', price: 899, mrp: 1600, fastingRequired: true, tatHours: 6, sampleType: 'Blood (EDTA + Serum + Fluoride)' },
  { id: 'pkg-diabetes-care', type: 'package', name: 'Diabetes Care Panel', category: 'Diabetes', price: 1299, mrp: 2200, fastingRequired: true, tatHours: 6, sampleType: 'Blood (EDTA + Fluoride + Serum), Spot Urine' },
  { id: 'pkg-heart-care', type: 'package', name: 'Heart & Lipid Care', category: 'Heart', price: 1599, mrp: 2800, fastingRequired: true, tatHours: 8, sampleType: 'Blood (Serum + EDTA + Fluoride)' },
  { id: 'pkg-womens-wellness', type: 'package', name: "Women's Preventive Wellness", category: 'Senior & Women', price: 2199, mrp: 3900, fastingRequired: true, tatHours: 12, sampleType: 'Blood (EDTA + Serum + Fluoride), Urine Midstream' },
  { id: 'pkg-senior-complete', type: 'package', name: 'Senior Citizen Complete Care', category: 'Senior & Women', price: 2799, mrp: 4999, fastingRequired: true, tatHours: 12, sampleType: 'Blood (EDTA + Serum + Fluoride), Urine Midstream' },
  // 28 Individual Tests
  { id: 'test-cbc', type: 'test', name: 'CBC (Complete Blood Count)', category: 'Blood & CBC', price: 320, mrp: 450, fastingRequired: false, tatHours: 6, sampleType: '2 mL EDTA Whole Blood' },
  { id: 'test-cbc-retic-esr', type: 'test', name: 'CBC + Retic + Peripheral Smear + ESR', category: 'Blood & CBC', price: 620, mrp: 850, fastingRequired: false, tatHours: 6, sampleType: '3 mL EDTA Whole Blood' },
  { id: 'test-hba1c', type: 'test', name: 'HbA1c (Glycosylated Hemoglobin)', category: 'Diabetes', price: 380, mrp: 550, fastingRequired: false, tatHours: 6, sampleType: '2 mL EDTA Whole Blood', addonPrice: 340, addonName: 'HbA1c (3-Mo Average Sugar) — Add-on' },
  { id: 'test-fbs', type: 'test', name: 'Fasting Blood Sugar (FBS)', category: 'Diabetes', price: 120, mrp: 200, fastingRequired: true, tatHours: 4, sampleType: '2 mL Fluoride Plasma' },
  { id: 'test-thyroid-total', type: 'test', name: 'Thyroid Profile Total (T3, T4, TSH)', category: 'Thyroid', price: 490, mrp: 750, fastingRequired: false, tatHours: 6, sampleType: '3 mL Serum (SST)' },
  { id: 'test-thyroid-free', type: 'test', name: 'Free Thyroid Profile (FT3, FT4, TSH)', category: 'Thyroid', price: 690, mrp: 1050, fastingRequired: false, tatHours: 6, sampleType: '3 mL Serum (SST)' },
  { id: 'test-lipid', type: 'test', name: 'Lipid Profile Complete', category: 'Heart', price: 420, mrp: 680, fastingRequired: true, tatHours: 6, sampleType: '3 mL Serum (SST)' },
  { id: 'test-vit-d', type: 'test', name: 'Vitamin D (25-Hydroxy)', category: 'Vitamins', price: 799, mrp: 1400, fastingRequired: false, tatHours: 12, sampleType: '3 mL Serum (SST)', addonPrice: 699, addonName: 'Vitamin D (25-Hydroxy) — Add-on' },
  { id: 'test-vit-b12', type: 'test', name: 'Vitamin B12 (Cyanocobalamin)', category: 'Vitamins', price: 599, mrp: 1050, fastingRequired: false, tatHours: 8, sampleType: '3 mL Serum (SST)', addonPrice: 499, addonName: 'Vitamin B12 — Add-on' },
  { id: 'test-lft', type: 'test', name: 'Liver Function Test (LFT)', category: 'Liver & Kidney', price: 480, mrp: 750, fastingRequired: false, tatHours: 6, sampleType: '3 mL Serum (SST)' },
  { id: 'test-kft', type: 'test', name: 'Kidney Function Test (KFT / RFT)', category: 'Liver & Kidney', price: 520, mrp: 820, fastingRequired: false, tatHours: 6, sampleType: '3 mL Serum (SST)' },
  { id: 'test-iron', type: 'test', name: 'Iron Studies (Serum Iron, TIBC & Ferritin)', category: 'Vitamins', price: 750, mrp: 1200, fastingRequired: false, tatHours: 8, sampleType: '3 mL Serum (SST)', addonPrice: 650, addonName: 'Iron Studies & Ferritin — Add-on' },
  { id: 'test-hscrp', type: 'test', name: 'High-Sensitivity CRP (hs-CRP)', category: 'Heart', price: 550, mrp: 850, fastingRequired: false, tatHours: 8, sampleType: '2 mL Serum (SST)' },
  { id: 'test-urine-routine', type: 'test', name: 'Urine Routine & Microscopy', category: 'Liver & Kidney', price: 180, mrp: 280, fastingRequired: false, tatHours: 4, sampleType: '20 mL Sterile Urine Container' },
  { id: 'test-urine-microalbumin', type: 'test', name: '24-Hour Urinary Microalbumin', category: 'Diabetes', price: 540, mrp: 800, fastingRequired: false, tatHours: 12, sampleType: '24-Hour Urine Collection' },
  { id: 'test-urine-creatinine', type: 'test', name: '24-Hour Urinary Creatinine', category: 'Liver & Kidney', price: 300, mrp: 480, fastingRequired: false, tatHours: 12, sampleType: '24-Hour Urine Collection' },
  { id: 'test-fasting-insulin', type: 'test', name: 'Fasting Insulin', category: 'Diabetes', price: 580, mrp: 900, fastingRequired: true, tatHours: 8, sampleType: '2 mL Serum (SST)' },
  { id: 'test-electrolytes', type: 'test', name: 'Serum Electrolytes (Na, K, Cl)', category: 'Liver & Kidney', price: 360, mrp: 550, fastingRequired: false, tatHours: 6, sampleType: '2 mL Serum (SST)' },
  { id: 'test-dengue', type: 'test', name: 'Dengue Fever Panel (NS1 + IgM + IgG)', category: 'Blood & CBC', price: 950, mrp: 1500, fastingRequired: false, tatHours: 4, sampleType: '3 mL Serum (SST)' },
  { id: 'test-uric-acid', type: 'test', name: 'Uric Acid (Serum)', category: 'Liver & Kidney', price: 210, mrp: 320, fastingRequired: false, tatHours: 4, sampleType: '2 mL Serum (SST)' },
  { id: 'test-calcium', type: 'test', name: 'Serum Calcium', category: 'Vitamins', price: 220, mrp: 350, fastingRequired: false, tatHours: 4, sampleType: '2 mL Serum (SST)' },
  { id: 'test-esr', type: 'test', name: 'ESR (Erythrocyte Sedimentation Rate)', category: 'Blood & CBC', price: 140, mrp: 220, fastingRequired: false, tatHours: 4, sampleType: '2 mL EDTA Whole Blood' },
  { id: 'test-pcos-panel', type: 'test', name: 'PCOD / PCOS Hormone Panel', category: 'Hormones', price: 1850, mrp: 2900, fastingRequired: true, tatHours: 24, sampleType: '4 mL Serum (SST)' },
  { id: 'test-psa', type: 'test', name: 'Prostate Specific Antigen (Total PSA)', category: 'Hormones', price: 650, mrp: 1050, fastingRequired: false, tatHours: 12, sampleType: '3 mL Serum (SST)' },
  { id: 'test-rf', type: 'test', name: 'Rheumatoid Factor (RF Quantitative)', category: 'Blood & CBC', price: 450, mrp: 700, fastingRequired: false, tatHours: 8, sampleType: '2 mL Serum (SST)' },
  { id: 'test-amh', type: 'test', name: 'AMH (Anti-Mullerian Hormone)', category: 'Hormones', price: 1650, mrp: 2450, fastingRequired: false, tatHours: 24, sampleType: '3 mL Serum (SST)' },
  { id: 'test-17ohp', type: 'test', name: '17-OH Progesterone', category: 'Hormones', price: 900, mrp: 1350, fastingRequired: false, tatHours: 24, sampleType: '3 mL Serum (SST)' },
  { id: 'test-17-ketosteroids', type: 'test', name: '17-Ketosteroids (24-Hr Urine)', category: 'Hormones', price: 4450, mrp: 5600, fastingRequired: false, tatHours: 48, sampleType: '24-Hour Urine Collection' },
  // 8 Radiology & Imaging Scans (Centre Visit)
  { id: 'scan-mri-brain', type: 'scan', name: 'MRI Brain (Plain)', category: 'MRI & CT', price: 5500, mrp: 7500, fastingRequired: false, tatHours: 24, sampleType: 'Centre Visit • 1.5T MRI', centreVisitOnly: true },
  { id: 'scan-ct-head', type: 'scan', name: 'CT Head (Plain)', category: 'MRI & CT', price: 1800, mrp: 2600, fastingRequired: false, tatHours: 6, sampleType: 'Centre Visit • Multi-Slice CT', centreVisitOnly: true },
  { id: 'scan-ct-chest', type: 'scan', name: 'CT Chest (HRCT)', category: 'MRI & CT', price: 3200, mrp: 4500, fastingRequired: false, tatHours: 6, sampleType: 'Centre Visit • HRCT Scan', centreVisitOnly: true },
  { id: 'scan-usg-abdomen', type: 'scan', name: 'Ultrasound Whole Abdomen', category: 'Ultrasound & X-Ray', price: 1200, mrp: 1800, fastingRequired: true, tatHours: 4, sampleType: 'Centre Visit • USG', centreVisitOnly: true },
  { id: 'scan-xray-chest', type: 'scan', name: 'Digital X-Ray Chest PA', category: 'Ultrasound & X-Ray', price: 350, mrp: 550, fastingRequired: false, tatHours: 2, sampleType: 'Centre Visit • Digital DR', centreVisitOnly: true },
  { id: 'scan-ecg', type: 'scan', name: 'ECG (12-Lead Resting)', category: 'Cardiac & Bone', price: 300, mrp: 500, fastingRequired: false, tatHours: 1, sampleType: 'Centre Visit • 12-Lead ECG', centreVisitOnly: true },
  { id: 'scan-echo-2d', type: 'scan', name: '2D Echo with Color Doppler', category: 'Cardiac & Bone', price: 2200, mrp: 3200, fastingRequired: false, tatHours: 4, sampleType: 'Centre Visit • Echocardiography', centreVisitOnly: true },
  { id: 'scan-dexa', type: 'scan', name: 'DEXA Bone Mineral Density', category: 'Cardiac & Bone', price: 2400, mrp: 3500, fastingRequired: false, tatHours: 6, sampleType: 'Centre Visit • DEXA Scan', centreVisitOnly: true },
];

export const CATALOG_BY_ID: Record<string, PricedCatalogEntry> = Object.fromEntries(
  CATALOG_ENTRIES.map((e) => [e.id, e])
);

export interface RequestedOrderItem {
  id: string;
  memberId: string;
  memberName: string;
  memberRelation: string;
  name?: string;
}

export interface VerifiedOrderItem {
  id: string;
  type: CatalogItemType;
  name: string;
  memberId: string;
  memberName: string;
  memberRelation: string;
  price: number;
  mrp: number;
  fastingRequired: boolean;
  sampleType: string;
}

export interface CouponSpec {
  code: string;
  discountType: 'flat' | 'percent';
  discountValue: number;
  minOrder: number;
}

export function calculateVerifiedOrderTotals(
  requestedItems: RequestedOrderItem[],
  serviceType: 'home' | 'lab',
  paymentMode: 'online' | 'doorstep',
  options?: {
    catalogOverrides?: Record<string, PricedCatalogEntry>;
    coupon?: CouponSpec | null;
  }
) {
  const mergedCatalog: Record<string, PricedCatalogEntry> = {
    ...CATALOG_BY_ID,
    ...(options?.catalogOverrides || {}),
  };

  const verifiedItems: VerifiedOrderItem[] = [];
  let packagesSubtotal = 0;
  let pathologySubtotal = 0;
  let scansSubtotal = 0;

  for (const req of requestedItems) {
    const entry = mergedCatalog[req.id];
    if (!entry) {
      throw new Error(`Unknown diagnostic item ID: ${req.id}`);
    }
    const isBundledAddon =
      Boolean(entry.addonPrice) &&
      req.name === entry.addonName &&
      requestedItems.length >= 2;

    const unitPrice = isBundledAddon && entry.addonPrice ? entry.addonPrice : entry.price;
    const itemName = isBundledAddon && entry.addonName ? entry.addonName : entry.name;

    if (entry.type === 'package') packagesSubtotal += unitPrice;
    else if (entry.type === 'scan') scansSubtotal += unitPrice;
    else pathologySubtotal += unitPrice;

    verifiedItems.push({
      id: entry.id,
      type: entry.type,
      name: itemName,
      memberId: req.memberId,
      memberName: req.memberName.trim() || 'Self',
      memberRelation: req.memberRelation.trim() || 'Self',
      price: unitPrice,
      mrp: entry.mrp,
      fastingRequired: entry.fastingRequired,
      sampleType: entry.sampleType,
    });
  }

  const subtotal = verifiedItems.reduce((sum, item) => sum + item.price, 0);
  const mrpTotal = verifiedItems.reduce((sum, item) => sum + item.mrp, 0);
  const distinctMemberCount = new Set(verifiedItems.map((i) => i.memberId)).size;
  const familyDiscount = distinctMemberCount >= 2 ? Math.round(subtotal * 0.1) : 0;
  const subtotalAfterFamily = Math.max(0, subtotal - familyDiscount);

  let couponDiscount = 0;
  const coupon = options?.coupon;
  if (coupon && subtotalAfterFamily >= coupon.minOrder) {
    if (coupon.discountType === 'flat') {
      couponDiscount = Math.min(subtotalAfterFamily, Math.round(coupon.discountValue));
    } else {
      couponDiscount = Math.round((subtotalAfterFamily * coupon.discountValue) / 100);
    }
  }

  const subtotalAfterCoupon = Math.max(0, subtotalAfterFamily - couponDiscount);
  const onlineDiscount = paymentMode === 'online' ? Math.round(subtotalAfterCoupon * 0.05) : 0;
  const hasScan = verifiedItems.some((i) => i.type === 'scan');
  const collectionFee =
    serviceType === 'lab' || hasScan || subtotal >= FREE_HOME_COLLECTION_MIN
      ? 0
      : HOME_COLLECTION_FEE;
  const grandTotal = Math.max(0, subtotalAfterCoupon - onlineDiscount + collectionFee);
  const anyFastingRequired = verifiedItems.some((item) => item.fastingRequired);

  return {
    verifiedItems,
    subtotal,
    mrpTotal,
    packagesSubtotal,
    pathologySubtotal,
    scansSubtotal,
    hasScan,
    distinctMemberCount,
    familyDiscount,
    couponDiscount,
    onlineDiscount,
    collectionFee,
    grandTotal,
    anyFastingRequired,
  };
}
