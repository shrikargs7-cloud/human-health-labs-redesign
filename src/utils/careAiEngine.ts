import { DIAGNOSTIC_TESTS, HEALTH_PACKAGES } from '../data/catalog';
import { BENGALURU_HUBS } from '../data/clinicalExtras';
import { checkBengaluruPincode } from '../data/siteConfig';
import { CartItem, CartItemInput } from '../context/CartContext';

export interface AiActionLink {
  label: string;
  action: 'compare' | 'quiz' | 'rx' | 'cart' | 'tracker' | 'nabl';
}

export interface AiReply {
  text: string;
  recommendations: CartItemInput[];
  actions: AiActionLink[];
}

function pkgToInput(id: string): CartItemInput | null {
  const p = HEALTH_PACKAGES.find((item) => item.id === id);
  if (!p) return null;
  return {
    id: p.id,
    type: 'package',
    name: p.name,
    price: p.price,
    mrp: p.mrp,
    fastingRequired: p.fastingRequired,
    fastingNote: p.fastingHours,
    tatHours: p.tatHours,
    sampleType: p.sampleTypes.join(', '),
  };
}

function testToInput(id: string): CartItemInput | null {
  const t = DIAGNOSTIC_TESTS.find((item) => item.id === id);
  if (!t) return null;
  return {
    id: t.id,
    type: 'test',
    name: t.name,
    price: t.price,
    mrp: t.mrp,
    fastingRequired: t.fastingRequired,
    fastingNote: t.fastingNote,
    tatHours: t.tatHours,
    sampleType: t.sampleType,
  };
}

function compactInputs(items: Array<CartItemInput | null>): CartItemInput[] {
  return items.filter((item): item is CartItemInput => item !== null);
}

export function generateCareAiReply(rawInput: string, cartItems: CartItem[]): AiReply {
  const q = rawInput.trim().toLowerCase();

  // 1. Pincode / locality lookup
  const pinMatch = rawInput.match(/\b560\d{3}\b|\b\d{6}\b/);
  if (pinMatch) {
    const res = checkBengaluruPincode(pinMatch[0]);
    const matchingHub = BENGALURU_HUBS.find((h) => h.pincodesServed.includes(pinMatch[0]));
    return {
      text: matchingHub
        ? `${res.message} Your nearest lab dispatch is ${matchingHub.name} (${matchingHub.hours}). Orders ₹599+ qualify for free doorstep pickup.`
        : `${res.message} Orders ₹599+ receive free home sample pickup.`,
      recommendations: [],
      actions: [
        { label: 'Explore Health Packages', action: 'compare' },
        { label: 'Open Lab Cart', action: 'cart' },
      ],
    };
  }

  for (const hub of BENGALURU_HUBS) {
    const cityArea = hub.name.split(' ')[0].toLowerCase();
    if (q.includes(cityArea)) {
      return {
        text: `Yes! ${hub.name} serves ${hub.pincodesServed} with ${hub.pickupEta}. Walk-ins are also welcome daily (${hub.hours}) with ${hub.accessibilityTags.join(', ')}.`,
        recommendations: [],
        actions: [{ label: 'Open Lab Cart', action: 'cart' }],
      };
    }
  }

  // 2. Cart-aware fasting / preparation query
  if (q.includes('fast') || q.includes('water') || q.includes('coffee') || q.includes('my cart')) {
    if (cartItems.length === 0) {
      return {
        text: 'Your cart is currently empty. For fasting panels (Lipid Profile, FBS, Fasting Insulin, Full Body Checkups), avoid food, tea, coffee, or milk for 10–12 hours—plain water is always allowed. Tests like CBC, HbA1c, Thyroid, Vitamin D, and B12 require zero fasting.',
        recommendations: compactInputs([
          testToInput('test-cbc'),
          testToInput('test-thyroid-total'),
          testToInput('test-hba1c'),
        ]),
        actions: [{ label: 'Launch 30-Sec Checkup Finder', action: 'quiz' }],
      };
    }

    const fastingItems = cartItems.filter((i) => i.fastingRequired);
    if (fastingItems.length === 0) {
      return {
        text: `Good news: none of the ${cartItems.length} item(s) in your cart (${cartItems.map((i) => i.name).join(', ')}) require fasting! You can eat normally, drink water, and book any morning or evening slot.`,
        recommendations: [],
        actions: [{ label: 'Book Your Slot Now', action: 'cart' }],
      };
    }

    return {
      text: `Yes—${fastingItems.length} item(s) in your cart require 10–12 hours overnight fasting (${fastingItems.map((i) => i.name).join(', ')}). Drink plenty of plain water, skip tea/coffee/breakfast until after the draw, and pick our 6:30–8:30 AM morning slot.`,
      recommendations: [],
      actions: [{ label: 'Schedule Morning Slot', action: 'cart' }],
    };
  }

  // 3. Biomarker / smart report explanation
  if (q.includes('vitamin d') || q.includes('24.8') || q.includes('vit d')) {
    return {
      text: 'Vitamin D (25-OH) optimal target is 30–60 ng/mL (lab normal 30–100 ng/mL). A level between 20–29 ng/mL (such as 24.8 ng/mL) indicates mild insufficiency—very common indoors—which can affect energy, bone mineralization, and immunity. Discuss supplementation with your doctor and re-test after 12 weeks.',
      recommendations: compactInputs([testToInput('test-vit-d'), testToInput('test-calcium')]),
      actions: [{ label: 'Open Smart Report Tracker', action: 'tracker' }],
    };
  }

  if (q.includes('hba1c') || q.includes('sugar') || q.includes('diabet') || q.includes('glucose')) {
    return {
      text: 'HbA1c reflects your 90-day average blood glucose (<5.7% Normal, 5.7–6.4% Pre-diabetic, ≥6.5% Diabetic range) and requires zero fasting. For complete metabolic insight, pairing HbA1c with Fasting Glucose and Fasting Insulin spots insulin resistance early.',
      recommendations: compactInputs([
        pkgToInput('pkg-diabetes-care'),
        testToInput('test-hba1c'),
        testToInput('test-fasting-insulin'),
      ]),
      actions: [{ label: 'Compare Health Packages', action: 'compare' }],
    };
  }

  if (q.includes('ldl') || q.includes('cholesterol') || q.includes('hs-crp') || q.includes('heart') || q.includes('cardiac')) {
    return {
      text: 'For preventive cardiac health, doctors generally target LDL <100 mg/dL, protective HDL ≥40 mg/dL, and hs-CRP <1.0 mg/L. Our Heart & Lipid Care package includes Apo-B, hs-CRP, and Full Lipid Profile in a single fasting visit.',
      recommendations: compactInputs([
        pkgToInput('pkg-heart-care'),
        testToInput('test-lipid'),
        testToInput('test-hscrp'),
      ]),
      actions: [{ label: 'Open Package Comparison', action: 'compare' }],
    };
  }

  if (q.includes('tsh') || q.includes('thyroid') || q.includes('weight')) {
    return {
      text: 'TSH (normal ~0.35–4.94 µIU/mL) checks pituitary thyroid balance. If you are monitoring existing thyroid medication, pregnancy, or unexplained weight/mood shifts, Free Thyroid Profile (FT3, FT4, TSH) gives higher accuracy than total hormones.',
      recommendations: compactInputs([
        testToInput('test-thyroid-free'),
        testToInput('test-thyroid-total'),
      ]),
      actions: [{ label: 'Launch 30-Sec Checkup Finder', action: 'quiz' }],
    };
  }

  // 4. Symptom & demographic intents
  if (
    q.includes('tired') ||
    q.includes('fatigue') ||
    q.includes('hair') ||
    q.includes('weak') ||
    q.includes('anemia') ||
    q.includes('woman') ||
    q.includes('women')
  ) {
    return {
      text: 'Persistent fatigue, hair fall, or low stamina are most commonly linked to Iron/Ferritin depletion, Hemoglobin (CBC), Vitamin D, Vitamin B12, or Thyroid imbalance. These can all be drawn together in one morning visit:',
      recommendations: compactInputs([
        pkgToInput('pkg-womens-wellness'),
        testToInput('test-iron'),
        testToInput('test-vit-d'),
      ]),
      actions: [{ label: 'Take 30-Sec Checkup Finder', action: 'quiz' }],
    };
  }

  if (
    q.includes('parent') ||
    q.includes('senior') ||
    q.includes('60') ||
    q.includes('mother') ||
    q.includes('father') ||
    q.includes('family')
  ) {
    return {
      text: 'For parents or seniors 55+, our Senior Citizen Complete Care covers 92 parameters (Cardiac hs-CRP, Bone Calcium, Vitamin D & B12, HbA1c, Thyroid, Liver & Kidney). Tip: you can add multiple family members in one doorstep visit to unlock an automatic 10% Family Discount!',
      recommendations: compactInputs([
        pkgToInput('pkg-senior-complete'),
        pkgToInput('pkg-full-body-84'),
      ]),
      actions: [
        { label: 'Compare Packages', action: 'compare' },
        { label: 'Open Family Cart', action: 'cart' },
      ],
    };
  }

  if (q.includes('fever') || q.includes('dengue') || q.includes('platelet')) {
    return {
      text: 'For acute fever screening, doctors typically check CBC (Platelets + WBC) and Dengue NS1 Antigen + IgM/IgG. Both tests require zero fasting and deliver digital reports in 4–6 hours.',
      recommendations: compactInputs([testToInput('test-dengue'), testToInput('test-cbc')]),
      actions: [{ label: 'Open Lab Cart', action: 'cart' }],
    };
  }

  if (q.includes('pcos') || q.includes('pcod') || q.includes('hormone') || q.includes('amh')) {
    return {
      text: 'For PCOS/hormonal balance or fertility reserve workups, our PCOD / PCOS Hormone Panel (LH, FSH, Testosterone, Prolactin, DHEA-S, TSH) and AMH assay are processed on automated CLIA platforms.',
      recommendations: compactInputs([testToInput('test-pcos-panel'), testToInput('test-amh')]),
      actions: [{ label: 'Upload Prescription', action: 'rx' }],
    };
  }

  if (q.includes('liver') || q.includes('kidney') || q.includes('urine') || q.includes('creatinine')) {
    return {
      text: 'You can screen hepatic and renal health individually with LFT (₹480) and KFT with eGFR (₹520), or combine them inside Wellness Basic Checkup (36 parameters, ₹899).',
      recommendations: compactInputs([
        testToInput('test-lft'),
        testToInput('test-kft'),
        pkgToInput('pkg-wellness-basic'),
      ]),
      actions: [{ label: 'Compare Packages', action: 'compare' }],
    };
  }

  if (q.includes('compare') || q.includes('difference') || q.includes('which package') || q.includes('full body')) {
    return {
      text: 'Our Comprehensive Full Body Checkup (84 parameters, ₹1,999) is our top choice because it adds HbA1c, Vitamin D, Vitamin B12, Serum Iron, and Urine Routine on top of Wellness Basic. Open our side-by-side Comparison Matrix or take the 30-second finder:',
      recommendations: compactInputs([
        pkgToInput('pkg-full-body-84'),
        pkgToInput('pkg-wellness-basic'),
        pkgToInput('pkg-senior-complete'),
      ]),
      actions: [
        { label: 'Compare Packages Side-by-Side', action: 'compare' },
        { label: 'Launch 30-Sec Checkup Finder', action: 'quiz' },
      ],
    };
  }

  if (q.includes('nabl') || q.includes('cert') || q.includes('accurate') || q.includes('doctor')) {
    return {
      text: 'All samples are processed exclusively at NABL-accredited partner labs (ISO 15189:2022, Cert. MC-4812) with 2–8°C barcoded cold-chain transport and dual MD Pathologist sign-off.',
      recommendations: [],
      actions: [
        { label: 'View NABL Certificate & Sample Report', action: 'nabl' },
        { label: 'Track Demo Smart Report', action: 'tracker' },
      ],
    };
  }

  if (q.includes('prescription') || q.includes('rx')) {
    return {
      text: 'You can upload a photo or PDF of your doctor’s prescription directly—our clinical coordinator maps every test code and shares an upfront quote within 10 minutes.',
      recommendations: [],
      actions: [{ label: 'Upload Prescription Now', action: 'rx' }],
    };
  }

  // Fallback search across catalog by keyword
  const keywordMatches = [
    ...HEALTH_PACKAGES.filter(
      (p) => p.name.toLowerCase().includes(q) || p.tagline.toLowerCase().includes(q)
    ).map((p) => pkgToInput(p.id)),
    ...DIAGNOSTIC_TESTS.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.shortDescription.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q)
    ).map((t) => testToInput(t.id)),
  ];

  const compactMatches = compactInputs(keywordMatches).slice(0, 3);
  if (compactMatches.length > 0) {
    return {
      text: `Here are the closest diagnostic matches I found for "${rawInput.trim()}":`,
      recommendations: compactMatches,
      actions: [{ label: 'Compare All Packages', action: 'compare' }],
    };
  }

  return {
    text: 'I can help you pick tests by symptoms (fatigue, diabetes, thyroid, heart, senior checkup), check fasting prep for your cart, verify any Bengaluru pincode (e.g. 560038), or explain lab biomarkers like Vitamin D or HbA1c.',
    recommendations: compactInputs([
      pkgToInput('pkg-full-body-84'),
      testToInput('test-cbc'),
      testToInput('test-thyroid-total'),
    ]),
    actions: [
      { label: 'Take 30-Sec Checkup Finder', action: 'quiz' },
      { label: 'Compare Packages', action: 'compare' },
    ],
  };
}
