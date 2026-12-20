import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { CONFIG } from './config.js';
import { hashPassword, UserRole, verifyPassword } from './auth.js';
import {
  CATALOG_BY_ID,
  CatalogItemType,
  CouponSpec,
  PricedCatalogEntry,
  TIME_SLOTS,
  VerifiedOrderItem,
} from './catalogPricing.js';

fs.mkdirSync(path.dirname(CONFIG.dbPath), { recursive: true });
fs.mkdirSync(path.join(CONFIG.uploadsDir, 'prescriptions'), { recursive: true });
fs.mkdirSync(path.join(CONFIG.uploadsDir, 'reports'), { recursive: true });
fs.mkdirSync(path.join(CONFIG.uploadsDir, 'samples'), { recursive: true });
fs.mkdirSync(path.join(CONFIG.uploadsDir, 'cash'), { recursive: true });

export const db = new DatabaseSync(CONFIG.dbPath);
db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA foreign_keys = ON;');

db.exec(`
  CREATE TABLE IF NOT EXISTS admin_users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'admin',
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS slot_capacity (
    slot_key TEXT PRIMARY KEY,
    date_key TEXT NOT NULL,
    time_slot TEXT NOT NULL,
    hub_id TEXT NOT NULL,
    capacity INTEGER NOT NULL DEFAULT 6,
    booked_count INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS bookings (
    booking_id TEXT PRIMARY KEY,
    patient_name TEXT NOT NULL,
    phone TEXT NOT NULL,
    email TEXT NOT NULL,
    service_type TEXT NOT NULL,
    hub_id TEXT NOT NULL,
    hub_name TEXT NOT NULL,
    pincode TEXT NOT NULL,
    address TEXT NOT NULL,
    date_key TEXT NOT NULL,
    date_label TEXT NOT NULL,
    time_slot TEXT NOT NULL,
    payment_mode TEXT NOT NULL,
    payment_status TEXT NOT NULL,
    payment_ref TEXT,
    subtotal INTEGER NOT NULL,
    family_discount INTEGER NOT NULL DEFAULT 0,
    online_discount INTEGER NOT NULL DEFAULT 0,
    collection_fee INTEGER NOT NULL DEFAULT 0,
    grand_total INTEGER NOT NULL,
    any_fasting_required INTEGER NOT NULL DEFAULT 0,
    six_month_reminder INTEGER NOT NULL DEFAULT 1,
    status TEXT NOT NULL DEFAULT 'Booking Confirmed',
    phlebotomist_name TEXT DEFAULT '',
    report_file_path TEXT DEFAULT '',
    report_file_name TEXT DEFAULT '',
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS booking_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    booking_id TEXT NOT NULL REFERENCES bookings(booking_id) ON DELETE CASCADE,
    item_id TEXT NOT NULL,
    item_type TEXT NOT NULL,
    item_name TEXT NOT NULL,
    member_name TEXT NOT NULL,
    member_relation TEXT NOT NULL,
    price INTEGER NOT NULL,
    mrp INTEGER NOT NULL,
    fasting_required INTEGER NOT NULL DEFAULT 0,
    sample_type TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS booking_events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    booking_id TEXT NOT NULL REFERENCES bookings(booking_id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    detail TEXT NOT NULL,
    event_time TEXT NOT NULL,
    state TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS prescriptions (
    id TEXT PRIMARY KEY,
    patient_name TEXT NOT NULL,
    phone TEXT NOT NULL,
    pincode TEXT NOT NULL,
    notes TEXT DEFAULT '',
    original_name TEXT NOT NULL,
    stored_path TEXT NOT NULL,
    mime_type TEXT NOT NULL,
    size_bytes INTEGER NOT NULL,
    status TEXT NOT NULL DEFAULT 'New',
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS callback_requests (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    message TEXT DEFAULT '',
    status TEXT NOT NULL DEFAULT 'New',
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS corporate_inquiries (
    id TEXT PRIMARY KEY,
    proposal_id TEXT UNIQUE NOT NULL,
    org_type TEXT NOT NULL,
    org_name TEXT NOT NULL,
    contact_name TEXT NOT NULL,
    phone TEXT NOT NULL,
    locality TEXT NOT NULL,
    headcount TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'New',
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS report_consultations (
    id TEXT PRIMARY KEY,
    booking_id TEXT NOT NULL,
    patient_name TEXT NOT NULL,
    slot_label TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'Scheduled',
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS notification_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    booking_id TEXT NOT NULL,
    channel TEXT NOT NULL,
    recipient TEXT NOT NULL,
    message TEXT NOT NULL,
    delivery_status TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS phlebotomists (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    hub_id TEXT NOT NULL,
    active INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS doctors (
    id TEXT PRIMARY KEY,
    referral_code TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    clinic_name TEXT NOT NULL,
    phone TEXT NOT NULL,
    city TEXT NOT NULL DEFAULT 'Bengaluru',
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    commission_enabled INTEGER NOT NULL DEFAULT 1,
    pct_packages REAL NOT NULL DEFAULT 15,
    pct_pathology REAL NOT NULL DEFAULT 20,
    pct_scans REAL NOT NULL DEFAULT 10,
    notes TEXT DEFAULT '',
    active INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS doctor_payouts (
    id TEXT PRIMARY KEY,
    doctor_id TEXT NOT NULL REFERENCES doctors(id) ON DELETE CASCADE,
    amount INTEGER NOT NULL,
    payment_mode TEXT NOT NULL,
    reference_note TEXT DEFAULT '',
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS coupons (
    code TEXT PRIMARY KEY,
    discount_type TEXT NOT NULL,
    discount_value REAL NOT NULL,
    min_order INTEGER NOT NULL DEFAULT 0,
    active INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS catalog_overrides (
    item_id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    category TEXT NOT NULL DEFAULT 'General',
    item_type TEXT NOT NULL DEFAULT 'test',
    price INTEGER NOT NULL,
    mrp INTEGER NOT NULL,
    tat_hours INTEGER NOT NULL DEFAULT 6,
    fasting_required INTEGER NOT NULL DEFAULT 0,
    sample_type TEXT NOT NULL DEFAULT 'Blood Sample',
    active INTEGER NOT NULL DEFAULT 1,
    updated_at TEXT NOT NULL
  );
`);

// Safe idempotent ALTER TABLE migrations for existing bookings rows
const existingCols = new Set(
  (db.prepare('PRAGMA table_info(bookings)').all() as Array<{ name: string }>).map((c) => c.name)
);

const bookingColumnAdditions: Array<[string, string]> = [
  ['phlebotomist_id', "TEXT DEFAULT ''"],
  ['sample_photo_path', "TEXT DEFAULT ''"],
  ['sample_photo_name', "TEXT DEFAULT ''"],
  ['cash_collected', 'INTEGER NOT NULL DEFAULT 0'],
  ['cash_photo_path', "TEXT DEFAULT ''"],
  ['cash_handover_status', "TEXT NOT NULL DEFAULT 'none'"],
  ['coupon_code', "TEXT DEFAULT ''"],
  ['coupon_discount', 'INTEGER NOT NULL DEFAULT 0'],
  ['doctor_id', "TEXT DEFAULT ''"],
  ['doctor_commission', 'INTEGER NOT NULL DEFAULT 0'],
];

for (const [col, def] of bookingColumnAdditions) {
  if (!existingCols.has(col)) {
    db.exec(`ALTER TABLE bookings ADD COLUMN ${col} ${def};`);
  }
}

function seedDefaults() {
  const now = new Date().toISOString();

  const adminRow = db
    .prepare('SELECT id FROM admin_users WHERE email = ?')
    .get(CONFIG.adminEmail) as { id: number } | undefined;
  if (!adminRow) {
    db.prepare(
      'INSERT INTO admin_users (email, password_hash, role, created_at) VALUES (?, ?, ?, ?)'
    ).run(CONFIG.adminEmail, hashPassword(CONFIG.adminPassword), 'admin', now);
  }

  const phlebCount = db.prepare('SELECT COUNT(*) as cnt FROM phlebotomists').get() as { cnt: number };
  if (phlebCount.cnt === 0) {
    db.prepare(
      'INSERT INTO phlebotomists (id, name, phone, email, password_hash, hub_id, active, created_at) VALUES (?, ?, ?, ?, ?, ?, 1, ?)'
    ).run(
      'phleb-ramesh',
      'Ramesh Kumar',
      '+91 98450 11223',
      'phlebo@humanhealthlabs.in',
      hashPassword('HHLPhlebo@2026'),
      'hub-indiranagar',
      now
    );
  }

  const docCount = db.prepare('SELECT COUNT(*) as cnt FROM doctors').get() as { cnt: number };
  if (docCount.cnt === 0) {
    db.prepare(`
      INSERT INTO doctors (
        id, referral_code, name, clinic_name, phone, city, email, password_hash,
        commission_enabled, pct_packages, pct_pathology, pct_scans, notes, active, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?, ?, 1, ?)
    `).run(
      'doc-sharma',
      'DOC-SHARMA',
      'Dr. Rajesh Sharma',
      'City Care Clinic',
      '+91 98801 44556',
      'Bengaluru',
      'dr.sharma@cityclinic.in',
      hashPassword('HHLDoctor@2026'),
      15,
      20,
      10,
      'Partner referral clinic — Indiranagar',
      now
    );
  }

  const couponCount = db.prepare('SELECT COUNT(*) as cnt FROM coupons').get() as { cnt: number };
  if (couponCount.cnt === 0) {
    const insertCoupon = db.prepare(
      'INSERT INTO coupons (code, discount_type, discount_value, min_order, active, created_at) VALUES (?, ?, ?, ?, 1, ?)'
    );
    insertCoupon.run('HHL100', 'flat', 100, 999, now);
    insertCoupon.run('HEALTH10', 'percent', 10, 599, now);
  }
}

seedDefaults();

// ============================================================================
// AUTHENTICATION HELPERS
// ============================================================================
export function authenticateAdmin(email: string, password: string) {
  const row = db
    .prepare('SELECT id, email, password_hash, role FROM admin_users WHERE email = ?')
    .get(email.trim().toLowerCase()) as
    | { id: number; email: string; password_hash: string; role: UserRole }
    | undefined;
  if (!row || !verifyPassword(password, row.password_hash)) return null;
  return { id: String(row.id), email: row.email, role: row.role };
}

export function listStaffUsers() {
  return db
    .prepare('SELECT id, email, role, created_at FROM admin_users ORDER BY id ASC')
    .all() as Array<{ id: number; email: string; role: string; created_at: string }>;
}

export function createStaffUser(email: string, password: string, role: 'admin' | 'dispatcher' | 'billing') {
  const cleanEmail = email.trim().toLowerCase();
  const createdAt = new Date().toISOString();
  db.prepare(
    'INSERT INTO admin_users (email, password_hash, role, created_at) VALUES (?, ?, ?, ?)'
  ).run(cleanEmail, hashPassword(password), role, createdAt);
  return db
    .prepare('SELECT id, email, role, created_at FROM admin_users WHERE email = ?')
    .get(cleanEmail);
}

export function authenticatePhlebotomist(email: string, password: string) {
  const row = db
    .prepare('SELECT * FROM phlebotomists WHERE email = ? AND active = 1')
    .get(email.trim().toLowerCase()) as Record<string, unknown> | undefined;
  if (!row || !verifyPassword(password, String(row.password_hash))) return null;
  return {
    id: String(row.id),
    name: String(row.name),
    phone: String(row.phone),
    email: String(row.email),
    hubId: String(row.hub_id),
  };
}

export function authenticateDoctor(email: string, password: string) {
  const row = db
    .prepare('SELECT * FROM doctors WHERE email = ? AND active = 1')
    .get(email.trim().toLowerCase()) as Record<string, unknown> | undefined;
  if (!row || !verifyPassword(password, String(row.password_hash))) return null;
  return {
    id: String(row.id),
    referralCode: String(row.referral_code),
    name: String(row.name),
    clinicName: String(row.clinic_name),
    phone: String(row.phone),
    email: String(row.email),
    city: String(row.city),
    commissionEnabled: Boolean(row.commission_enabled),
    pctPackages: Number(row.pct_packages),
    pctPathology: Number(row.pct_pathology),
    pctScans: Number(row.pct_scans),
  };
}

// ============================================================================
// CATALOG OVERRIDES & COUPONS
// ============================================================================
export function getCatalogOverridesMap(): Record<string, PricedCatalogEntry> {
  const rows = db
    .prepare('SELECT * FROM catalog_overrides WHERE active = 1')
    .all() as Array<Record<string, unknown>>;

  const map: Record<string, PricedCatalogEntry> = {};
  for (const r of rows) {
    const id = String(r.item_id);
    const base = CATALOG_BY_ID[id];
    const itemType = String(r.item_type) as CatalogItemType;
    map[id] = {
      id,
      type: itemType,
      name: String(r.name),
      category: String(r.category),
      price: Number(r.price),
      mrp: Number(r.mrp),
      tatHours: Number(r.tat_hours),
      fastingRequired: Boolean(r.fasting_required),
      sampleType: String(r.sample_type),
      centreVisitOnly: itemType === 'scan' || base?.centreVisitOnly,
      addonPrice: base?.addonPrice,
      addonName: base?.addonName,
    };
  }
  return map;
}

export function listCatalogOverrides() {
  return db.prepare('SELECT * FROM catalog_overrides ORDER BY updated_at DESC').all();
}

export function upsertCatalogOverride(input: {
  itemId: string;
  name: string;
  category: string;
  itemType: CatalogItemType;
  price: number;
  mrp: number;
  tatHours: number;
  fastingRequired: boolean;
  sampleType: string;
  active: boolean;
}) {
  const updatedAt = new Date().toISOString();
  db.prepare(`
    INSERT INTO catalog_overrides (item_id, name, category, item_type, price, mrp, tat_hours, fasting_required, sample_type, active, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(item_id) DO UPDATE SET
      name = excluded.name,
      category = excluded.category,
      item_type = excluded.item_type,
      price = excluded.price,
      mrp = excluded.mrp,
      tat_hours = excluded.tat_hours,
      fasting_required = excluded.fasting_required,
      sample_type = excluded.sample_type,
      active = excluded.active,
      updated_at = excluded.updated_at
  `).run(
    input.itemId.trim(),
    input.name.trim(),
    input.category.trim(),
    input.itemType,
    Math.round(input.price),
    Math.round(input.mrp),
    Math.round(input.tatHours),
    input.fastingRequired ? 1 : 0,
    input.sampleType.trim(),
    input.active ? 1 : 0,
    updatedAt
  );
  return db.prepare('SELECT * FROM catalog_overrides WHERE item_id = ?').get(input.itemId.trim());
}

export function listCoupons(activeOnly = false) {
  const sql = activeOnly
    ? 'SELECT code, discount_type, discount_value, min_order, active, created_at FROM coupons WHERE active = 1 ORDER BY code ASC'
    : 'SELECT code, discount_type, discount_value, min_order, active, created_at FROM coupons ORDER BY code ASC';
  return db.prepare(sql).all() as Array<{
    code: string;
    discount_type: 'flat' | 'percent';
    discount_value: number;
    min_order: number;
    active: number;
    created_at: string;
  }>;
}

export function getValidCoupon(rawCode: string): CouponSpec | null {
  const code = rawCode.trim().toUpperCase();
  if (!code) return null;
  const row = db
    .prepare('SELECT code, discount_type, discount_value, min_order FROM coupons WHERE code = ? AND active = 1')
    .get(code) as
    | { code: string; discount_type: 'flat' | 'percent'; discount_value: number; min_order: number }
    | undefined;
  if (!row) return null;
  return {
    code: row.code,
    discountType: row.discount_type,
    discountValue: Number(row.discount_value),
    minOrder: Number(row.min_order),
  };
}

export function upsertCoupon(input: {
  code: string;
  discountType: 'flat' | 'percent';
  discountValue: number;
  minOrder: number;
  active: boolean;
}) {
  const code = input.code.trim().toUpperCase();
  db.prepare(`
    INSERT INTO coupons (code, discount_type, discount_value, min_order, active, created_at)
    VALUES (?, ?, ?, ?, ?, ?)
    ON CONFLICT(code) DO UPDATE SET
      discount_type = excluded.discount_type,
      discount_value = excluded.discount_value,
      min_order = excluded.min_order,
      active = excluded.active
  `).run(
    code,
    input.discountType,
    input.discountValue,
    Math.round(input.minOrder),
    input.active ? 1 : 0,
    new Date().toISOString()
  );
  return db.prepare('SELECT * FROM coupons WHERE code = ?').get(code);
}

export function setCouponActive(code: string, active: boolean) {
  db.prepare('UPDATE coupons SET active = ? WHERE code = ?').run(active ? 1 : 0, code.trim().toUpperCase());
  return db.prepare('SELECT * FROM coupons WHERE code = ?').get(code.trim().toUpperCase());
}

// ============================================================================
// SLOT AVAILABILITY
// ============================================================================
export interface SlotAvailabilityItem {
  id: string;
  label: string;
  fastingTag: boolean;
  capacity: number;
  bookedCount: number;
  remaining: number;
  status: 'available' | 'filling_fast' | 'full';
}

export function makeSlotKey(dateKey: string, timeSlot: string, hubId: string) {
  return `${dateKey}::${hubId}::${timeSlot}`;
}

export function getSlotAvailability(dateKey: string, hubId: string): SlotAvailabilityItem[] {
  const rows = db
    .prepare('SELECT time_slot, capacity, booked_count FROM slot_capacity WHERE date_key = ? AND hub_id = ?')
    .all(dateKey, hubId) as Array<{ time_slot: string; capacity: number; booked_count: number }>;

  const rowMap = new Map(rows.map((r) => [r.time_slot, r]));

  return TIME_SLOTS.map((slot) => {
    const rec = rowMap.get(slot.label);
    const capacity = rec ? rec.capacity : slot.defaultCapacity;
    const bookedCount = rec ? rec.booked_count : 0;
    const remaining = Math.max(0, capacity - bookedCount);
    const status = remaining === 0 ? 'full' : remaining <= 2 ? 'filling_fast' : 'available';
    return {
      id: slot.id,
      label: slot.label,
      fastingTag: slot.fastingTag,
      capacity,
      bookedCount,
      remaining,
      status,
    };
  });
}

export function updateSlotCapacity(
  dateKey: string,
  timeSlot: string,
  hubId: string,
  capacity: number
) {
  const slotKey = makeSlotKey(dateKey, timeSlot, hubId);
  const existing = db
    .prepare('SELECT capacity, booked_count FROM slot_capacity WHERE slot_key = ?')
    .get(slotKey) as { capacity: number; booked_count: number } | undefined;

  const safeCap = Math.max(existing ? existing.booked_count : 0, Math.min(50, capacity));
  if (existing) {
    db.prepare('UPDATE slot_capacity SET capacity = ? WHERE slot_key = ?').run(safeCap, slotKey);
  } else {
    db.prepare(
      'INSERT INTO slot_capacity (slot_key, date_key, time_slot, hub_id, capacity, booked_count) VALUES (?, ?, ?, ?, ?, 0)'
    ).run(slotKey, dateKey, timeSlot, hubId, safeCap);
  }
  return getSlotAvailability(dateKey, hubId);
}

// ============================================================================
// DOCTOR REFERRALS & PAYOUTS
// ============================================================================
export function findDoctorByCode(rawCode: string) {
  const code = rawCode.trim().toUpperCase();
  if (!code) return null;
  const row = db
    .prepare('SELECT * FROM doctors WHERE referral_code = ? AND active = 1')
    .get(code) as Record<string, unknown> | undefined;
  if (!row) return null;
  return {
    id: String(row.id),
    referralCode: String(row.referral_code),
    name: String(row.name),
    commissionEnabled: Boolean(row.commission_enabled),
    pctPackages: Number(row.pct_packages),
    pctPathology: Number(row.pct_pathology),
    pctScans: Number(row.pct_scans),
  };
}

export function computeDoctorCommission(
  doc: ReturnType<typeof findDoctorByCode>,
  subtotals: { packagesSubtotal: number; pathologySubtotal: number; scansSubtotal: number }
): number {
  if (!doc || !doc.commissionEnabled) return 0;
  const comm =
    (subtotals.packagesSubtotal * doc.pctPackages) / 100 +
    (subtotals.pathologySubtotal * doc.pctPathology) / 100 +
    (subtotals.scansSubtotal * doc.pctScans) / 100;
  return Math.round(comm);
}

export function listDoctorsWithStats(range: 'today' | '7d' | '30d' | 'all' = 'all') {
  const doctors = db.prepare('SELECT * FROM doctors ORDER BY created_at DESC').all() as Array<Record<string, unknown>>;

  const now = Date.now();
  const minTs =
    range === 'today'
      ? new Date(new Date().toISOString().slice(0, 10)).getTime()
      : range === '7d'
        ? now - 7 * 86400000
        : range === '30d'
          ? now - 30 * 86400000
          : 0;

  return doctors.map((d) => {
    const id = String(d.id);
    const allBookings = db
      .prepare("SELECT booking_id, patient_name, grand_total, doctor_commission, status, created_at FROM bookings WHERE doctor_id = ? AND status != 'Cancelled'")
      .all(id) as Array<{
      booking_id: string;
      patient_name: string;
      grand_total: number;
      doctor_commission: number;
      status: string;
      created_at: string;
    }>;

    const filteredBookings = allBookings.filter((b) => new Date(b.created_at).getTime() >= minTs);
    const uniquePatients = new Set(filteredBookings.map((b) => b.patient_name.toLowerCase())).size;
    const businessValue = filteredBookings.reduce((s, b) => s + Number(b.grand_total), 0);
    const commissionEarned = filteredBookings.reduce((s, b) => s + Number(b.doctor_commission || 0), 0);

    const totalCommissionAllTime = allBookings.reduce((s, b) => s + Number(b.doctor_commission || 0), 0);
    const payouts = db
      .prepare('SELECT id, amount, payment_mode, reference_note, created_at FROM doctor_payouts WHERE doctor_id = ? ORDER BY created_at DESC')
      .all(id) as Array<{ id: string; amount: number; payment_mode: string; reference_note: string; created_at: string }>;
    const paidTotal = payouts.reduce((s, p) => s + Number(p.amount), 0);
    const payableNow = Math.max(0, totalCommissionAllTime - paidTotal);

    return {
      id,
      referralCode: String(d.referral_code),
      name: String(d.name),
      clinicName: String(d.clinic_name),
      phone: String(d.phone),
      city: String(d.city),
      email: String(d.email),
      commissionEnabled: Boolean(d.commission_enabled),
      pctPackages: Number(d.pct_packages),
      pctPathology: Number(d.pct_pathology),
      pctScans: Number(d.pct_scans),
      notes: String(d.notes || ''),
      active: Boolean(d.active),
      patientsReferred: uniquePatients,
      ordersCount: filteredBookings.length,
      businessValue,
      commissionEarned,
      paidTotal,
      payableNow,
      payouts,
    };
  });
}

export function createDoctor(input: {
  name: string;
  clinicName: string;
  phone: string;
  city: string;
  email: string;
  password: string;
  commissionEnabled: boolean;
  pctPackages: number;
  pctPathology: number;
  pctScans: number;
  notes?: string;
}) {
  const id = `doc-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`;
  const slug = input.name
    .replace(/^dr\.?\s*/i, '')
    .replace(/[^a-zA-Z0-9]/g, '')
    .slice(0, 8)
    .toUpperCase() || 'PARTNER';
  const referralCode = `DOC-${slug}-${Math.floor(10 + Math.random() * 89)}`;

  db.prepare(`
    INSERT INTO doctors (
      id, referral_code, name, clinic_name, phone, city, email, password_hash,
      commission_enabled, pct_packages, pct_pathology, pct_scans, notes, active, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)
  `).run(
    id,
    referralCode,
    input.name.trim(),
    input.clinicName.trim(),
    input.phone.trim(),
    input.city.trim(),
    input.email.trim().toLowerCase(),
    hashPassword(input.password),
    input.commissionEnabled ? 1 : 0,
    input.pctPackages,
    input.pctPathology,
    input.pctScans,
    (input.notes || '').trim(),
    new Date().toISOString()
  );

  return listDoctorsWithStats('all').find((d) => d.id === id) || null;
}

export function updateDoctorRates(
  id: string,
  input: {
    commissionEnabled: boolean;
    pctPackages: number;
    pctPathology: number;
    pctScans: number;
  }
) {
  db.prepare(
    'UPDATE doctors SET commission_enabled = ?, pct_packages = ?, pct_pathology = ?, pct_scans = ? WHERE id = ?'
  ).run(
    input.commissionEnabled ? 1 : 0,
    input.pctPackages,
    input.pctPathology,
    input.pctScans,
    id
  );
  return listDoctorsWithStats('all').find((d) => d.id === id) || null;
}

export function recordDoctorPayout(
  doctorId: string,
  amount: number,
  paymentMode: string,
  referenceNote: string
) {
  const id = `PAY-${Date.now().toString().slice(-6)}`;
  db.prepare(
    'INSERT INTO doctor_payouts (id, doctor_id, amount, payment_mode, reference_note, created_at) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(id, doctorId, Math.round(amount), paymentMode, referenceNote.trim(), new Date().toISOString());
  return listDoctorsWithStats('all').find((d) => d.id === doctorId) || null;
}

export function getDoctorDashboard(doctorId: string, range: 'today' | '7d' | '30d' | 'all' = 'all') {
  const stats = listDoctorsWithStats(range).find((d) => d.id === doctorId);
  if (!stats) return null;

  const orders = db
    .prepare('SELECT booking_id FROM bookings WHERE doctor_id = ? ORDER BY created_at DESC LIMIT 100')
    .all(doctorId) as Array<{ booking_id: string }>;

  const referredOrders = orders
    .map((o) => getBookingWithDetails(o.booking_id))
    .filter((b): b is NonNullable<typeof b> => Boolean(b))
    .map((b) => ({
      ...b,
      phone: b.phone.replace(/\d(?=\d{4})/g, '•'),
    }));

  return {
    doctor: stats,
    referredOrders,
  };
}

// ============================================================================
// PHLEBOTOMISTS & CASH RECONCILIATION
// ============================================================================
export function listPhlebotomists() {
  const rows = db
    .prepare('SELECT id, name, phone, email, hub_id, active, created_at FROM phlebotomists ORDER BY created_at DESC')
    .all() as Array<Record<string, unknown>>;

  return rows.map((p) => {
    const id = String(p.id);
    const agg = db
      .prepare(`
        SELECT
          COUNT(*) as assigned_count,
          COALESCE(SUM(CASE WHEN cash_handover_status = 'collected' THEN cash_collected ELSE 0 END), 0) as cash_in_hand,
          COALESCE(SUM(CASE WHEN cash_handover_status = 'handed_over' THEN cash_collected ELSE 0 END), 0) as cash_handed_over,
          COALESCE(SUM(CASE WHEN cash_handover_status = 'verified' THEN cash_collected ELSE 0 END), 0) as cash_verified
        FROM bookings WHERE phlebotomist_id = ?
      `)
      .get(id) as {
      assigned_count: number;
      cash_in_hand: number;
      cash_handed_over: number;
      cash_verified: number;
    };

    return {
      id,
      name: String(p.name),
      phone: String(p.phone),
      email: String(p.email),
      hubId: String(p.hub_id),
      active: Boolean(p.active),
      assignedCount: Number(agg.assigned_count),
      cashInHand: Number(agg.cash_in_hand),
      cashHandedOver: Number(agg.cash_handed_over),
      cashVerified: Number(agg.cash_verified),
    };
  });
}

export function createPhlebotomist(input: {
  name: string;
  phone: string;
  email: string;
  password: string;
  hubId: string;
}) {
  const id = `phleb-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`;
  db.prepare(
    'INSERT INTO phlebotomists (id, name, phone, email, password_hash, hub_id, active, created_at) VALUES (?, ?, ?, ?, ?, ?, 1, ?)'
  ).run(
    id,
    input.name.trim(),
    input.phone.trim(),
    input.email.trim().toLowerCase(),
    hashPassword(input.password),
    input.hubId,
    new Date().toISOString()
  );
  return listPhlebotomists().find((p) => p.id === id) || null;
}

export function listPhleboAssignments(phleboId: string, hubId: string) {
  const rows = db
    .prepare(
      `SELECT booking_id FROM bookings
       WHERE service_type = 'home'
         AND status != 'Cancelled'
         AND (phlebotomist_id = ? OR ((phlebotomist_id IS NULL OR phlebotomist_id = '') AND hub_id = ?))
       ORDER BY created_at DESC LIMIT 100`
    )
    .all(phleboId, hubId) as Array<{ booking_id: string }>;

  const bookings = rows
    .map((r) => getBookingWithDetails(r.booking_id))
    .filter((b): b is NonNullable<typeof b> => Boolean(b));

  const cashAgg = db
    .prepare(`
      SELECT
        COALESCE(SUM(CASE WHEN cash_handover_status = 'collected' THEN cash_collected ELSE 0 END), 0) as collected,
        COALESCE(SUM(CASE WHEN cash_handover_status = 'handed_over' THEN cash_collected ELSE 0 END), 0) as handed_over,
        COALESCE(SUM(CASE WHEN cash_handover_status = 'verified' THEN cash_collected ELSE 0 END), 0) as verified
      FROM bookings WHERE phlebotomist_id = ?
    `)
    .get(phleboId) as { collected: number; handed_over: number; verified: number };

  return {
    bookings,
    cashSummary: {
      cashInHand: Number(cashAgg.collected),
      handedOver: Number(cashAgg.handed_over),
      verified: Number(cashAgg.verified),
    },
  };
}

// ============================================================================
// BOOKINGS
// ============================================================================
export type BookingStage =
  | 'Booking Confirmed'
  | 'Phlebotomist Dispatched'
  | 'Sample Collected'
  | 'Lab Processing'
  | 'Report Ready'
  | 'Cancelled';

function buildStepsForBooking(
  booking: {
    service_type: string;
    hub_name: string;
    date_label: string;
    time_slot: string;
    status: string;
    phlebotomist_name: string;
    payment_mode: string;
    grand_total: number;
    items_count: number;
  },
  customEvents: Array<{ title: string; detail: string; event_time: string; state: string }>
) {
  if (customEvents.length > 0 && booking.status === 'Cancelled') {
    return customEvents.map((e) => ({
      title: e.title,
      detail: e.detail,
      time: e.event_time,
      state: e.state as 'done' | 'current' | 'pending',
    }));
  }

  const stageOrder: BookingStage[] = [
    'Booking Confirmed',
    'Phlebotomist Dispatched',
    'Sample Collected',
    'Lab Processing',
    'Report Ready',
  ];
  const idx = Math.max(0, stageOrder.indexOf(booking.status as BookingStage));
  const phlebNote = booking.phlebotomist_name
    ? `Assigned to ${booking.phlebotomist_name} (${booking.hub_name})`
    : `${booking.hub_name} • ${booking.date_label}, ${booking.time_slot}`;

  return [
    {
      title: 'Booking Confirmed',
      detail: `${booking.items_count} item(s) • ${booking.payment_mode === 'online' ? 'Paid Online (UPI/Card)' : 'Pay at Doorstep'} • ₹${booking.grand_total.toLocaleString('en-IN')}`,
      time: customEvents[0]?.event_time || 'Confirmed',
      state: 'done' as const,
    },
    {
      title: booking.service_type === 'home' ? 'Phlebotomist Dispatched' : 'Centre Check-in Ready',
      detail: phlebNote,
      time: idx >= 1 ? 'Active' : booking.time_slot,
      state: (idx >= 2 ? 'done' : idx === 1 ? 'done' : 'current') as 'done' | 'current' | 'pending',
    },
    {
      title: booking.service_type === 'home' ? 'Sample Collected & Barcoded' : 'Scan / Sample Completed',
      detail: booking.service_type === 'home' ? '2–8°C cold-chain transport sealed' : 'Performed at diagnostic centre',
      time: idx >= 2 ? 'Collected' : 'Pending',
      state: (idx >= 3 ? 'done' : idx === 2 ? 'done' : idx === 1 ? 'current' : 'pending') as
        | 'done'
        | 'current'
        | 'pending',
    },
    {
      title: 'NABL Lab Processing',
      detail: 'Automated barcoded analyzer run & dual QC',
      time: idx >= 4 ? 'Completed' : idx === 3 ? 'In Progress' : 'Pending',
      state: (idx >= 4 ? 'done' : idx === 3 ? 'current' : 'pending') as
        | 'done'
        | 'current'
        | 'pending',
    },
    {
      title: 'MD Pathologist Sign-off & Release',
      detail: 'Signed digital PDF delivered via WhatsApp & Email',
      time: idx >= 4 ? 'Ready' : 'Pending',
      state: (idx >= 4 ? 'done' : 'pending') as 'done' | 'current' | 'pending',
    },
  ];
}

export function createBookingTransactional(input: {
  patientName: string;
  phone: string;
  email: string;
  serviceType: 'home' | 'lab';
  hubId: string;
  hubName: string;
  pincode: string;
  address: string;
  dateKey: string;
  dateLabel: string;
  timeSlot: string;
  paymentMode: 'online' | 'doorstep';
  paymentStatus: 'paid' | 'pending';
  paymentRef?: string;
  subtotal: number;
  familyDiscount: number;
  couponCode?: string;
  couponDiscount?: number;
  onlineDiscount: number;
  collectionFee: number;
  grandTotal: number;
  doctorId?: string;
  doctorCommission?: number;
  anyFastingRequired: boolean;
  sixMonthReminder: boolean;
  items: VerifiedOrderItem[];
}) {
  const nowIso = new Date().toISOString();
  const timeDisplay = new Date().toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
  });
  const bookingId = `HHL-2026-${Math.floor(1000 + Math.random() * 9000)}`;
  const slotMeta = TIME_SLOTS.find((s) => s.label === input.timeSlot);
  const defaultCap = slotMeta ? slotMeta.defaultCapacity : 6;
  const slotKey = makeSlotKey(input.dateKey, input.timeSlot, input.hubId);

  db.exec('BEGIN IMMEDIATE');
  try {
    const slotRow = db
      .prepare('SELECT capacity, booked_count FROM slot_capacity WHERE slot_key = ?')
      .get(slotKey) as { capacity: number; booked_count: number } | undefined;

    if (slotRow) {
      if (slotRow.booked_count >= slotRow.capacity) {
        throw new Error('SLOT_FULL');
      }
      db.prepare('UPDATE slot_capacity SET booked_count = booked_count + 1 WHERE slot_key = ?').run(
        slotKey
      );
    } else {
      db.prepare(
        'INSERT INTO slot_capacity (slot_key, date_key, time_slot, hub_id, capacity, booked_count) VALUES (?, ?, ?, ?, ?, 1)'
      ).run(slotKey, input.dateKey, input.timeSlot, input.hubId, defaultCap);
    }

    db.prepare(`
      INSERT INTO bookings (
        booking_id, patient_name, phone, email, service_type, hub_id, hub_name,
        pincode, address, date_key, date_label, time_slot,
        payment_mode, payment_status, payment_ref,
        subtotal, family_discount, coupon_code, coupon_discount, online_discount, collection_fee, grand_total,
        doctor_id, doctor_commission,
        any_fasting_required, six_month_reminder, status, phlebotomist_name,
        created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      bookingId,
      input.patientName,
      input.phone,
      input.email,
      input.serviceType,
      input.hubId,
      input.hubName,
      input.pincode,
      input.address,
      input.dateKey,
      input.dateLabel,
      input.timeSlot,
      input.paymentMode,
      input.paymentStatus,
      input.paymentRef || '',
      input.subtotal,
      input.familyDiscount,
      input.couponCode || '',
      input.couponDiscount || 0,
      input.onlineDiscount,
      input.collectionFee,
      input.grandTotal,
      input.doctorId || '',
      input.doctorCommission || 0,
      input.anyFastingRequired ? 1 : 0,
      input.sixMonthReminder ? 1 : 0,
      'Booking Confirmed',
      '',
      nowIso,
      nowIso
    );

    const insertItem = db.prepare(`
      INSERT INTO booking_items (
        booking_id, item_id, item_type, item_name, member_name, member_relation,
        price, mrp, fasting_required, sample_type
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    for (const item of input.items) {
      insertItem.run(
        bookingId,
        item.id,
        item.type,
        item.name,
        item.memberName,
        item.memberRelation,
        item.price,
        item.mrp,
        item.fastingRequired ? 1 : 0,
        item.sampleType
      );
    }

    db.prepare(
      'INSERT INTO booking_events (booking_id, title, detail, event_time, state) VALUES (?, ?, ?, ?, ?)'
    ).run(
      bookingId,
      'Booking Confirmed',
      `${input.items.length} item(s) • Total ₹${input.grandTotal.toLocaleString('en-IN')}`,
      timeDisplay,
      'done'
    );

    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }

  return getBookingWithDetails(bookingId);
}

export function getBookingWithDetails(bookingId: string) {
  const normalized = bookingId.trim().toUpperCase();
  const booking = db
    .prepare('SELECT * FROM bookings WHERE booking_id = ?')
    .get(normalized) as Record<string, unknown> | undefined;

  if (!booking) return null;

  const items = db
    .prepare('SELECT * FROM booking_items WHERE booking_id = ?')
    .all(normalized) as Array<Record<string, unknown>>;

  const events = db
    .prepare('SELECT title, detail, event_time, state FROM booking_events WHERE booking_id = ? ORDER BY id ASC')
    .all(normalized) as Array<{ title: string; detail: string; event_time: string; state: string }>;

  const steps = buildStepsForBooking(
    {
      service_type: String(booking.service_type),
      hub_name: String(booking.hub_name),
      date_label: String(booking.date_label),
      time_slot: String(booking.time_slot),
      status: String(booking.status),
      phlebotomist_name: String(booking.phlebotomist_name || ''),
      payment_mode: String(booking.payment_mode),
      grand_total: Number(booking.grand_total),
      items_count: items.length,
    },
    events
  );

  const memberGroupsMap = new Map<string, { memberName: string; relation: string; items: string[] }>();
  for (const item of items) {
    const mName = String(item.member_name);
    const existing = memberGroupsMap.get(mName);
    if (existing) {
      existing.items.push(String(item.item_name));
    } else {
      memberGroupsMap.set(mName, {
        memberName: mName,
        relation: String(item.member_relation),
        items: [String(item.item_name)],
      });
    }
  }

  return {
    bookingId: String(booking.booking_id),
    patientName: String(booking.patient_name),
    phone: String(booking.phone),
    email: String(booking.email),
    serviceType: String(booking.service_type) as 'home' | 'lab',
    hubId: String(booking.hub_id),
    hubName: String(booking.hub_name),
    pincode: String(booking.pincode),
    address: String(booking.address),
    dateKey: String(booking.date_key),
    dateLabel: String(booking.date_label),
    timeSlot: String(booking.time_slot),
    paymentMode: String(booking.payment_mode) as 'online' | 'doorstep',
    paymentStatus: String(booking.payment_status),
    paymentRef: String(booking.payment_ref || ''),
    subtotal: Number(booking.subtotal),
    familyDiscount: Number(booking.family_discount),
    couponCode: String(booking.coupon_code || ''),
    couponDiscount: Number(booking.coupon_discount || 0),
    onlineDiscount: Number(booking.online_discount),
    collectionFee: Number(booking.collection_fee),
    grandTotal: Number(booking.grand_total),
    doctorId: String(booking.doctor_id || ''),
    doctorCommission: Number(booking.doctor_commission || 0),
    anyFastingRequired: Boolean(booking.any_fasting_required),
    sixMonthReminder: Boolean(booking.six_month_reminder),
    status: String(booking.status) as BookingStage,
    phlebotomistId: String(booking.phlebotomist_id || ''),
    phlebotomistName: String(booking.phlebotomist_name || ''),
    hasSamplePhoto: Boolean(booking.sample_photo_path),
    samplePhotoName: String(booking.sample_photo_name || ''),
    cashCollected: Number(booking.cash_collected || 0),
    hasCashPhoto: Boolean(booking.cash_photo_path),
    cashHandoverStatus: String(booking.cash_handover_status || 'none') as
      | 'none'
      | 'collected'
      | 'handed_over'
      | 'verified',
    hasReportPdf: Boolean(booking.report_file_path),
    reportFileName: String(booking.report_file_name || ''),
    createdAt: String(booking.created_at),
    updatedAt: String(booking.updated_at),
    items: items.map((i) => ({
      id: String(i.item_id),
      type: String(i.item_type) as CatalogItemType,
      name: String(i.item_name),
      memberName: String(i.member_name),
      memberRelation: String(i.member_relation),
      price: Number(i.price),
      mrp: Number(i.mrp),
      fastingRequired: Boolean(i.fasting_required),
      sampleType: String(i.sample_type),
    })),
    membersSummary: Array.from(memberGroupsMap.values()),
    steps,
  };
}

export function listAllBookings() {
  const rows = db
    .prepare('SELECT booking_id FROM bookings ORDER BY created_at DESC LIMIT 200')
    .all() as Array<{ booking_id: string }>;
  return rows
    .map((r) => getBookingWithDetails(r.booking_id))
    .filter((b): b is NonNullable<typeof b> => Boolean(b));
}

export function claimBookingForPhlebo(bookingId: string, phleboId: string, phleboName: string) {
  const normalized = bookingId.trim().toUpperCase();
  db.prepare(
    'UPDATE bookings SET phlebotomist_id = ?, phlebotomist_name = ?, updated_at = ? WHERE booking_id = ?'
  ).run(phleboId, phleboName, new Date().toISOString(), normalized);
  return getBookingWithDetails(normalized);
}

export function addOnSpotItemToBooking(
  bookingId: string,
  entry: PricedCatalogEntry,
  memberName: string
) {
  const normalized = bookingId.trim().toUpperCase();
  db.exec('BEGIN IMMEDIATE');
  try {
    const b = db
      .prepare('SELECT * FROM bookings WHERE booking_id = ?')
      .get(normalized) as Record<string, unknown> | undefined;
    if (!b) throw new Error('BOOKING_NOT_FOUND');

    db.prepare(`
      INSERT INTO booking_items (booking_id, item_id, item_type, item_name, member_name, member_relation, price, mrp, fasting_required, sample_type)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      normalized,
      entry.id,
      entry.type,
      entry.name,
      memberName.trim() || String(b.patient_name),
      'Walk-in Add',
      entry.price,
      entry.mrp,
      entry.fastingRequired ? 1 : 0,
      entry.sampleType
    );

    const nextSubtotal = Number(b.subtotal) + entry.price;
    const nextGrandTotal = Math.max(
      0,
      nextSubtotal -
        Number(b.family_discount || 0) -
        Number(b.coupon_discount || 0) -
        Number(b.online_discount || 0) +
        Number(b.collection_fee || 0)
    );

    db.prepare('UPDATE bookings SET subtotal = ?, grand_total = ?, updated_at = ? WHERE booking_id = ?').run(
      nextSubtotal,
      nextGrandTotal,
      new Date().toISOString(),
      normalized
    );

    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
  return getBookingWithDetails(normalized);
}

export function attachSamplePhoto(bookingId: string, storedPath: string, originalName: string) {
  const normalized = bookingId.trim().toUpperCase();
  const res = db
    .prepare(
      'UPDATE bookings SET sample_photo_path = ?, sample_photo_name = ?, status = ?, updated_at = ? WHERE booking_id = ?'
    )
    .run(storedPath, originalName, 'Sample Collected', new Date().toISOString(), normalized);
  if (res.changes === 0) return null;
  return getBookingWithDetails(normalized);
}

export function recordCashCollected(
  bookingId: string,
  amount: number,
  cashPhotoPath?: string
) {
  const normalized = bookingId.trim().toUpperCase();
  if (cashPhotoPath) {
    db.prepare(
      "UPDATE bookings SET cash_collected = ?, cash_photo_path = ?, cash_handover_status = 'collected', payment_status = 'paid', updated_at = ? WHERE booking_id = ?"
    ).run(Math.round(amount), cashPhotoPath, new Date().toISOString(), normalized);
  } else {
    db.prepare(
      "UPDATE bookings SET cash_collected = ?, cash_handover_status = 'collected', payment_status = 'paid', updated_at = ? WHERE booking_id = ?"
    ).run(Math.round(amount), new Date().toISOString(), normalized);
  }
  return getBookingWithDetails(normalized);
}

export function updateCashHandoverStatus(
  bookingId: string,
  status: 'handed_over' | 'verified'
) {
  const normalized = bookingId.trim().toUpperCase();
  db.prepare('UPDATE bookings SET cash_handover_status = ?, updated_at = ? WHERE booking_id = ?').run(
    status,
    new Date().toISOString(),
    normalized
  );
  return getBookingWithDetails(normalized);
}

export function getBookingMediaPath(bookingId: string, kind: 'sample' | 'cash' | 'report') {
  const normalized = bookingId.trim().toUpperCase();
  const col =
    kind === 'sample'
      ? 'sample_photo_path'
      : kind === 'cash'
        ? 'cash_photo_path'
        : 'report_file_path';
  const row = db
    .prepare(`SELECT ${col} as file_path FROM bookings WHERE booking_id = ?`)
    .get(normalized) as { file_path: string } | undefined;
  return row?.file_path || '';
}

export function updateBookingStatus(
  bookingId: string,
  status: BookingStage,
  phlebotomistName?: string,
  note?: string,
  phlebotomistId?: string
) {
  const normalized = bookingId.trim().toUpperCase();
  const existing = db
    .prepare('SELECT booking_id, phlebotomist_name, phlebotomist_id FROM bookings WHERE booking_id = ?')
    .get(normalized) as
    | { booking_id: string; phlebotomist_name: string; phlebotomist_id: string }
    | undefined;

  if (!existing) return null;

  const nextPhleb =
    typeof phlebotomistName === 'string'
      ? phlebotomistName.trim()
      : existing.phlebotomist_name || '';
  const nextPhlebId =
    typeof phlebotomistId === 'string' ? phlebotomistId : existing.phlebotomist_id || '';

  db.prepare(
    'UPDATE bookings SET status = ?, phlebotomist_name = ?, phlebotomist_id = ?, updated_at = ? WHERE booking_id = ?'
  ).run(status, nextPhleb, nextPhlebId, new Date().toISOString(), normalized);

  const timeDisplay = new Date().toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
  });

  if (status === 'Cancelled' || note) {
    db.prepare(
      'INSERT INTO booking_events (booking_id, title, detail, event_time, state) VALUES (?, ?, ?, ?, ?)'
    ).run(
      normalized,
      status,
      note || `Updated by Lab Coordinator${nextPhleb ? ` (${nextPhleb})` : ''}`,
      timeDisplay,
      status === 'Cancelled' ? 'current' : 'done'
    );
  }

  return getBookingWithDetails(normalized);
}

export function attachBookingReportFile(
  bookingId: string,
  storedPath: string,
  originalName: string
) {
  const normalized = bookingId.trim().toUpperCase();
  const res = db
    .prepare(
      'UPDATE bookings SET report_file_path = ?, report_file_name = ?, status = ?, updated_at = ? WHERE booking_id = ?'
    )
    .run(storedPath, originalName, 'Report Ready', new Date().toISOString(), normalized);

  if (res.changes === 0) return null;
  return getBookingWithDetails(normalized);
}

export function getRawBookingReportFile(bookingId: string) {
  const normalized = bookingId.trim().toUpperCase();
  return db
    .prepare('SELECT booking_id, phone, report_file_path, report_file_name FROM bookings WHERE booking_id = ?')
    .get(normalized) as
    | { booking_id: string; phone: string; report_file_path: string; report_file_name: string }
    | undefined;
}

export function insertPrescription(input: {
  id: string;
  patientName: string;
  phone: string;
  pincode: string;
  notes: string;
  originalName: string;
  storedPath: string;
  mimeType: string;
  sizeBytes: number;
}) {
  const createdAt = new Date().toISOString();
  db.prepare(`
    INSERT INTO prescriptions (id, patient_name, phone, pincode, notes, original_name, stored_path, mime_type, size_bytes, status, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'New', ?)
  `).run(
    input.id,
    input.patientName,
    input.phone,
    input.pincode,
    input.notes,
    input.originalName,
    input.storedPath,
    input.mimeType,
    input.sizeBytes,
    createdAt
  );
  return db.prepare('SELECT * FROM prescriptions WHERE id = ?').get(input.id);
}

export function insertCallback(input: { id: string; name: string; phone: string; message: string }) {
  const createdAt = new Date().toISOString();
  db.prepare(
    'INSERT INTO callback_requests (id, name, phone, message, status, created_at) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(input.id, input.name, input.phone, input.message, 'New', createdAt);
  return db.prepare('SELECT * FROM callback_requests WHERE id = ?').get(input.id);
}

export function insertCorporateInquiry(input: {
  id: string;
  proposalId: string;
  orgType: string;
  orgName: string;
  contactName: string;
  phone: string;
  locality: string;
  headcount: string;
}) {
  const createdAt = new Date().toISOString();
  db.prepare(`
    INSERT INTO corporate_inquiries (id, proposal_id, org_type, org_name, contact_name, phone, locality, headcount, status, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'New', ?)
  `).run(
    input.id,
    input.proposalId,
    input.orgType,
    input.orgName,
    input.contactName,
    input.phone,
    input.locality,
    input.headcount,
    createdAt
  );
  return db.prepare('SELECT * FROM corporate_inquiries WHERE id = ?').get(input.id);
}

export function insertConsultation(input: {
  id: string;
  bookingId: string;
  patientName: string;
  slotLabel: string;
}) {
  const createdAt = new Date().toISOString();
  db.prepare(
    'INSERT INTO report_consultations (id, booking_id, patient_name, slot_label, status, created_at) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(input.id, input.bookingId, input.patientName, input.slotLabel, 'Scheduled', createdAt);
  return db.prepare('SELECT * FROM report_consultations WHERE id = ?').get(input.id);
}

export function logNotification(input: {
  bookingId: string;
  channel: string;
  recipient: string;
  message: string;
  deliveryStatus: string;
}) {
  db.prepare(
    'INSERT INTO notification_logs (booking_id, channel, recipient, message, delivery_status, created_at) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(
    input.bookingId,
    input.channel,
    input.recipient,
    input.message,
    input.deliveryStatus,
    new Date().toISOString()
  );
}

export function getAdminOverviewData() {
  const bookings = listAllBookings();
  const prescriptions = db
    .prepare('SELECT id, patient_name, phone, pincode, notes, original_name, mime_type, size_bytes, status, created_at FROM prescriptions ORDER BY created_at DESC LIMIT 100')
    .all();
  const callbacks = db
    .prepare('SELECT * FROM callback_requests ORDER BY created_at DESC LIMIT 100')
    .all();
  const corporate = db
    .prepare('SELECT * FROM corporate_inquiries ORDER BY created_at DESC LIMIT 100')
    .all();
  const consultations = db
    .prepare('SELECT * FROM report_consultations ORDER BY created_at DESC LIMIT 100')
    .all();
  const notifications = db
    .prepare('SELECT * FROM notification_logs ORDER BY id DESC LIMIT 50')
    .all();

  const cashSummary = {
    collectedPendingHandover: bookings
      .filter((b) => b.cashHandoverStatus === 'collected')
      .reduce((s, b) => s + b.cashCollected, 0),
    awaitingVerification: bookings
      .filter((b) => b.cashHandoverStatus === 'handed_over')
      .reduce((s, b) => s + b.cashCollected, 0),
    verifiedCash: bookings
      .filter((b) => b.cashHandoverStatus === 'verified')
      .reduce((s, b) => s + b.cashCollected, 0),
  };

  return {
    bookings,
    prescriptions,
    callbacks,
    corporate,
    consultations,
    notifications,
    phlebotomists: listPhlebotomists(),
    doctors: listDoctorsWithStats('all'),
    coupons: listCoupons(false),
    catalogOverrides: listCatalogOverrides(),
    staffUsers: listStaffUsers(),
    cashSummary,
  };
}

export function updateLeadStatus(
  leadType: 'prescriptions' | 'callbacks' | 'corporate' | 'consultations',
  id: string,
  status: string
) {
  const tableMap = {
    prescriptions: 'prescriptions',
    callbacks: 'callback_requests',
    corporate: 'corporate_inquiries',
    consultations: 'report_consultations',
  } as const;
  const table = tableMap[leadType];
  db.prepare(`UPDATE ${table} SET status = ? WHERE id = ?`).run(status, id);
  return db.prepare(`SELECT * FROM ${table} WHERE id = ?`).get(id);
}

export function getPrescriptionFile(id: string) {
  return db
    .prepare('SELECT stored_path, original_name, mime_type FROM prescriptions WHERE id = ?')
    .get(id) as { stored_path: string; original_name: string; mime_type: string } | undefined;
}
