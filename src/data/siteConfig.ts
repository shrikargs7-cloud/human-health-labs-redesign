export interface PincodeZone {
  pincode: string;
  locality: string;
  pickupWindow: string;
  hub: string;
}

export const SITE_CONFIG = {
  brandName: 'Human Health Labs',
  shortName: 'HHL',
  tagline: 'Precision Diagnostics & 30-Min Home Collection',
  primaryPhone: '+91 70220 16377',
  secondaryPhone: '+91 89047 19890',
  whatsappNumber: '917022016377',
  email: 'support@humanhealthlabs.in',
  hours: 'Mon – Sun: 6:30 AM – 9:00 PM',
  city: 'Bengaluru',
  address: 'No. 42, 100 Feet Road, HAL 2nd Stage, Indiranagar, Bengaluru, Karnataka 560038',
  accreditation: 'NABL Accredited Partner Labs (ISO 15189:2022)',
  freeHomeCollectionMin: 599,
  homeCollectionFee: 99,
} as const;

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${SITE_CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

export const BENGALURU_PINCODES: Record<string, PincodeZone> = {
  '560001': { pincode: '560001', locality: 'MG Road & Shivajinagar', pickupWindow: '30–40 mins', hub: 'Central Bengaluru Hub' },
  '560004': { pincode: '560004', locality: 'Basavanagudi & Lalbagh', pickupWindow: '30–45 mins', hub: 'South Bengaluru Hub' },
  '560008': { pincode: '560008', locality: 'Ulsoor & Halasuru', pickupWindow: '25–35 mins', hub: 'Indiranagar Hub' },
  '560011': { pincode: '560011', locality: 'Jayanagar', pickupWindow: '30–40 mins', hub: 'South Bengaluru Hub' },
  '560017': { pincode: '560017', locality: 'Old Airport Road & HAL', pickupWindow: '25–35 mins', hub: 'Indiranagar Hub' },
  '560025': { pincode: '560025', locality: 'Richmond Town & Langford', pickupWindow: '30–40 mins', hub: 'Central Bengaluru Hub' },
  '560034': { pincode: '560034', locality: 'Koramangala', pickupWindow: '25–35 mins', hub: 'Koramangala Hub' },
  '560037': { pincode: '560037', locality: 'Marathahalli & Kundalahalli', pickupWindow: '30–45 mins', hub: 'Whitefield Hub' },
  '560038': { pincode: '560038', locality: 'Indiranagar', pickupWindow: '20–30 mins', hub: 'Indiranagar Hub' },
  '560043': { pincode: '560043', locality: 'Kalyan Nagar & HRBR Layout', pickupWindow: '30–45 mins', hub: 'North-East Hub' },
  '560048': { pincode: '560048', locality: 'Mahadevapura & Hoodi', pickupWindow: '30–45 mins', hub: 'Whitefield Hub' },
  '560055': { pincode: '560055', locality: 'Malleshwaram', pickupWindow: '30–45 mins', hub: 'North-West Hub' },
  '560066': { pincode: '560066', locality: 'Whitefield', pickupWindow: '30–40 mins', hub: 'Whitefield Hub' },
  '560068': { pincode: '560068', locality: 'Bommanahalli & Hongasandra', pickupWindow: '35–45 mins', hub: 'HSR Hub' },
  '560071': { pincode: '560071', locality: 'Domlur & EGL', pickupWindow: '20–30 mins', hub: 'Indiranagar Hub' },
  '560075': { pincode: '560075', locality: 'New Thippasandra', pickupWindow: '20–30 mins', hub: 'Indiranagar Hub' },
  '560076': { pincode: '560076', locality: 'Bannerghatta Road & BTM', pickupWindow: '30–45 mins', hub: 'South Bengaluru Hub' },
  '560078': { pincode: '560078', locality: 'JP Nagar', pickupWindow: '30–45 mins', hub: 'South Bengaluru Hub' },
  '560095': { pincode: '560095', locality: 'Koramangala 5th–8th Block', pickupWindow: '25–35 mins', hub: 'Koramangala Hub' },
  '560100': { pincode: '560100', locality: 'Electronic City', pickupWindow: '35–50 mins', hub: 'Electronic City Hub' },
  '560102': { pincode: '560102', locality: 'HSR Layout', pickupWindow: '25–35 mins', hub: 'HSR Hub' },
  '560103': { pincode: '560103', locality: 'Bellandur & Ecospace', pickupWindow: '30–40 mins', hub: 'HSR Hub' },
};

export interface PincodeLookupResult {
  valid: boolean;
  serviceable: boolean;
  message: string;
  zone?: PincodeZone;
}

export function checkBengaluruPincode(raw: string): PincodeLookupResult {
  const cleaned = raw.replace(/\D/g, '').slice(0, 6);
  if (cleaned.length !== 6) {
    return {
      valid: false,
      serviceable: false,
      message: 'Enter a 6-digit Bengaluru pincode (e.g. 560038).',
    };
  }

  const exact = BENGALURU_PINCODES[cleaned];
  if (exact) {
    return {
      valid: true,
      serviceable: true,
      zone: exact,
      message: `30-min home collection active in ${exact.locality} (${exact.pickupWindow}).`,
    };
  }

  if (cleaned.startsWith('560')) {
    const genericZone: PincodeZone = {
      pincode: cleaned,
      locality: `Bengaluru (${cleaned})`,
      pickupWindow: '30–45 mins',
      hub: 'Bengaluru Metro Dispatch',
    };
    return {
      valid: true,
      serviceable: true,
      zone: genericZone,
      message: `Home sample collection available in Bengaluru ${cleaned} (30–45 min pickup).`,
    };
  }

  return {
    valid: true,
    serviceable: false,
    message: `Pincode ${cleaned} is outside our 30-min Bengaluru metro pickup zone — request callback via WhatsApp.`,
  };
}
