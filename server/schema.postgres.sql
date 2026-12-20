-- PostgreSQL Reference Schema for Multi-Instance VPS / Managed DB Scaling
CREATE TABLE IF NOT EXISTS admin_users (
  id SERIAL PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'admin',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS phlebotomists (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  hub_id TEXT NOT NULL,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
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
  commission_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  pct_packages NUMERIC(5,2) NOT NULL DEFAULT 15,
  pct_pathology NUMERIC(5,2) NOT NULL DEFAULT 20,
  pct_scans NUMERIC(5,2) NOT NULL DEFAULT 10,
  notes TEXT DEFAULT '',
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS doctor_payouts (
  id TEXT PRIMARY KEY,
  doctor_id TEXT NOT NULL REFERENCES doctors(id) ON DELETE CASCADE,
  amount INTEGER NOT NULL,
  payment_mode TEXT NOT NULL,
  reference_note TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS coupons (
  code TEXT PRIMARY KEY,
  discount_type TEXT NOT NULL,
  discount_value NUMERIC(10,2) NOT NULL,
  min_order INTEGER NOT NULL DEFAULT 0,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS catalog_overrides (
  item_id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'General',
  item_type TEXT NOT NULL DEFAULT 'test',
  price INTEGER NOT NULL,
  mrp INTEGER NOT NULL,
  tat_hours INTEGER NOT NULL DEFAULT 6,
  fasting_required BOOLEAN NOT NULL DEFAULT FALSE,
  sample_type TEXT NOT NULL DEFAULT 'Blood Sample',
  active BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS slot_capacity (
  slot_key TEXT PRIMARY KEY,
  date_key DATE NOT NULL,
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
  date_key DATE NOT NULL,
  date_label TEXT NOT NULL,
  time_slot TEXT NOT NULL,
  payment_mode TEXT NOT NULL,
  payment_status TEXT NOT NULL,
  payment_ref TEXT,
  subtotal INTEGER NOT NULL,
  family_discount INTEGER NOT NULL DEFAULT 0,
  coupon_code TEXT DEFAULT '',
  coupon_discount INTEGER NOT NULL DEFAULT 0,
  online_discount INTEGER NOT NULL DEFAULT 0,
  collection_fee INTEGER NOT NULL DEFAULT 0,
  grand_total INTEGER NOT NULL,
  doctor_id TEXT DEFAULT '',
  doctor_commission INTEGER NOT NULL DEFAULT 0,
  any_fasting_required BOOLEAN NOT NULL DEFAULT FALSE,
  six_month_reminder BOOLEAN NOT NULL DEFAULT TRUE,
  status TEXT NOT NULL DEFAULT 'Booking Confirmed',
  phlebotomist_id TEXT DEFAULT '',
  phlebotomist_name TEXT DEFAULT '',
  sample_photo_path TEXT DEFAULT '',
  sample_photo_name TEXT DEFAULT '',
  cash_collected INTEGER NOT NULL DEFAULT 0,
  cash_photo_path TEXT DEFAULT '',
  cash_handover_status TEXT NOT NULL DEFAULT 'none',
  report_file_path TEXT DEFAULT '',
  report_file_name TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
