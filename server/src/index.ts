import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import multer from 'multer';
import { z } from 'zod';
import { CONFIG, PROJECT_ROOT } from './config.js';
import {
  AuthenticatedRequest,
  createRateLimiter,
  requireAdmin,
  requireDoctor,
  requirePhlebo,
  signSessionToken,
} from './auth.js';
import {
  calculateVerifiedOrderTotals,
  CATALOG_BY_ID,
  CATALOG_ENTRIES,
  HUB_MAP,
  resolveHubIdForPincode,
} from './catalogPricing.js';
import {
  addOnSpotItemToBooking,
  attachBookingReportFile,
  attachSamplePhoto,
  authenticateAdmin,
  authenticateDoctor,
  authenticatePhlebotomist,
  BookingStage,
  claimBookingForPhlebo,
  computeDoctorCommission,
  createBookingTransactional,
  createDoctor,
  createPhlebotomist,
  createStaffUser,
  findDoctorByCode,
  getAdminOverviewData,
  getBookingMediaPath,
  getBookingWithDetails,
  getCatalogOverridesMap,
  getDoctorDashboard,
  getPrescriptionFile,
  getRawBookingReportFile,
  getSlotAvailability,
  getValidCoupon,
  insertCallback,
  insertConsultation,
  insertCorporateInquiry,
  insertPrescription,
  listCoupons,
  listPhleboAssignments,
  recordCashCollected,
  recordDoctorPayout,
  setCouponActive,
  updateBookingStatus,
  updateCashHandoverStatus,
  updateDoctorRates,
  updateLeadStatus,
  updateSlotCapacity,
  upsertCatalogOverride,
  upsertCoupon,
} from './db.js';
import {
  attachAdminStream,
  attachPublicStream,
  broadcastAdmin,
  broadcastPublic,
} from './realtime.js';
import { dispatchCustomerNotification } from './services/notifications.js';

const app = express();

app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);
app.use(
  cors({
    origin: CONFIG.corsOrigin === '*' ? true : CONFIG.corsOrigin.split(','),
  })
);
app.use(express.json({ limit: '2mb' }));

const bookingLimiter = createRateLimiter(40, 60 * 1000);
const loginLimiter = createRateLimiter(25, 60 * 1000);

function makeDiskUploader(subDir: string, prefix: string, allowedExts: string[], maxMb = 8) {
  const storage = multer.diskStorage({
    destination: (_req, _file, cb) => {
      const target = path.join(CONFIG.uploadsDir, subDir);
      fs.mkdirSync(target, { recursive: true });
      cb(null, target);
    },
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase() || allowedExts[0];
      cb(null, `${prefix}_${Date.now()}_${crypto.randomBytes(4).toString('hex')}${ext}`);
    },
  });
  return multer({
    storage,
    limits: { fileSize: maxMb * 1024 * 1024 },
    fileFilter: (_req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase();
      cb(null, allowedExts.includes(ext));
    },
  });
}

const uploadRx = makeDiskUploader('prescriptions', 'rx', ['.jpg', '.jpeg', '.png', '.pdf'], 8);
const uploadReport = makeDiskUploader('reports', 'rep', ['.pdf'], 12);
const uploadSamplePhoto = makeDiskUploader('samples', 'smp', ['.jpg', '.jpeg', '.png'], 8);
const uploadCashPhoto = makeDiskUploader('cash', 'csh', ['.jpg', '.jpeg', '.png'], 8);

// ============================================================================
// PUBLIC ENDPOINTS
// ============================================================================
app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    mode: 'live-db',
    service: 'Human Health Labs API',
    timestamp: new Date().toISOString(),
  });
});

app.get('/api/catalog/public', (_req, res) => {
  const overrides = getCatalogOverridesMap();
  const merged = Object.values({ ...CATALOG_BY_ID, ...overrides });
  res.json({
    items: merged,
    baseCount: CATALOG_ENTRIES.length,
    activeCoupons: listCoupons(true).map((c) => ({
      code: c.code,
      discountType: c.discount_type,
      discountValue: c.discount_value,
      minOrder: c.min_order,
    })),
  });
});

app.post('/api/coupons/validate', (req, res) => {
  const schema = z.object({
    code: z.string().min(1).max(32),
    subtotal: z.number().nonnegative(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Enter a valid coupon code.' });
    return;
  }

  const coupon = getValidCoupon(parsed.data.code);
  if (!coupon) {
    res.status(404).json({ error: 'Invalid or expired coupon code.' });
    return;
  }
  if (parsed.data.subtotal < coupon.minOrder) {
    res.status(400).json({
      error: `Minimum order of ₹${coupon.minOrder.toLocaleString('en-IN')} required for ${coupon.code}.`,
    });
    return;
  }
  const discount =
    coupon.discountType === 'flat'
      ? Math.min(parsed.data.subtotal, Math.round(coupon.discountValue))
      : Math.round((parsed.data.subtotal * coupon.discountValue) / 100);

  res.json({ coupon, discount });
});

app.get('/api/slots', (req, res) => {
  const dateKey =
    typeof req.query.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(req.query.date)
      ? req.query.date
      : new Date().toISOString().slice(0, 10);
  const serviceType = req.query.serviceType === 'lab' ? 'lab' : 'home';
  const pincode = typeof req.query.pincode === 'string' ? req.query.pincode : '560038';
  const rawHubId = typeof req.query.hubId === 'string' ? req.query.hubId : '';

  const hubId =
    serviceType === 'lab' && HUB_MAP[rawHubId] ? rawHubId : resolveHubIdForPincode(pincode);

  res.json({
    dateKey,
    hubId,
    hub: HUB_MAP[hubId] || HUB_MAP['hub-indiranagar'],
    slots: getSlotAvailability(dateKey, hubId),
  });
});

app.post('/api/payments/create-order', bookingLimiter, (req, res) => {
  const schema = z.object({
    serviceType: z.enum(['home', 'lab']),
    paymentMode: z.enum(['online', 'doorstep']),
    couponCode: z.string().optional(),
    items: z
      .array(
        z.object({
          id: z.string(),
          memberId: z.string(),
          memberName: z.string(),
          memberRelation: z.string(),
          name: z.string().optional(),
        })
      )
      .min(1),
  });

  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid payment order payload' });
    return;
  }

  try {
    const coupon = parsed.data.couponCode ? getValidCoupon(parsed.data.couponCode) : null;
    const totals = calculateVerifiedOrderTotals(
      parsed.data.items,
      parsed.data.serviceType,
      parsed.data.paymentMode,
      { catalogOverrides: getCatalogOverridesMap(), coupon }
    );

    const paymentRef = `HHL_PAY_${Date.now()}_${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    res.json({
      provider: CONFIG.razorpayKeyId ? 'razorpay' : 'upi_instant',
      keyId: CONFIG.razorpayKeyId || null,
      orderId: paymentRef,
      amountPaise: totals.grandTotal * 100,
      amountInr: totals.grandTotal,
      currency: 'INR',
    });
  } catch (err) {
    res.status(400).json({ error: (err as Error).message });
  }
});

const createBookingSchema = z.object({
  patientName: z.string().trim().min(2).max(120),
  phone: z.string().trim().min(10).max(20),
  email: z.string().trim().email().optional().or(z.literal('')),
  serviceType: z.enum(['home', 'lab']),
  hubId: z.string().optional(),
  pincode: z.string().trim().min(6).max(6).optional(),
  address: z.string().trim().max(400).optional(),
  dateKey: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  dateLabel: z.string().trim().min(1).max(60),
  timeSlot: z.string().trim().min(3).max(40),
  paymentMode: z.enum(['online', 'doorstep']),
  paymentRef: z.string().optional(),
  couponCode: z.string().optional(),
  referralCode: z.string().optional(),
  sixMonthReminder: z.boolean().optional(),
  items: z
    .array(
      z.object({
        id: z.string().min(1),
        memberId: z.string().min(1),
        memberName: z.string().min(1),
        memberRelation: z.string().min(1),
        name: z.string().optional(),
      })
    )
    .min(1),
});

app.post('/api/bookings', bookingLimiter, async (req, res) => {
  const parsed = createBookingSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: 'Please check your booking details and try again.',
      issues: parsed.error.flatten(),
    });
    return;
  }

  const data = parsed.data;
  const cleanPhone = data.phone.replace(/\D/g, '');
  if (cleanPhone.length < 10) {
    res.status(400).json({ error: 'Please enter a valid 10-digit mobile number.' });
    return;
  }

  const hasScanInRequest = data.items.some((i) => i.id.startsWith('scan-'));
  const effectiveServiceType: 'home' | 'lab' = hasScanInRequest ? 'lab' : data.serviceType;

  if (effectiveServiceType === 'home' && (!data.address || data.address.trim().length < 6)) {
    res.status(400).json({ error: 'Complete doorstep address is required for home collection.' });
    return;
  }

  const resolvedHubId =
    effectiveServiceType === 'lab' && data.hubId && HUB_MAP[data.hubId]
      ? data.hubId
      : resolveHubIdForPincode(data.pincode || '560038');
  const hubInfo = HUB_MAP[resolvedHubId] || HUB_MAP['hub-indiranagar'];

  try {
    const coupon = data.couponCode ? getValidCoupon(data.couponCode) : null;
    const totals = calculateVerifiedOrderTotals(
      data.items,
      effectiveServiceType,
      data.paymentMode,
      { catalogOverrides: getCatalogOverridesMap(), coupon }
    );

    const doctor = data.referralCode ? findDoctorByCode(data.referralCode) : null;
    const doctorCommission = computeDoctorCommission(doctor, {
      packagesSubtotal: totals.packagesSubtotal,
      pathologySubtotal: totals.pathologySubtotal,
      scansSubtotal: totals.scansSubtotal,
    });

    const created = createBookingTransactional({
      patientName: data.patientName,
      phone: data.phone,
      email: data.email || 'support@humanhealthlabs.in',
      serviceType: effectiveServiceType,
      hubId: hubInfo.id,
      hubName: hubInfo.name,
      pincode: effectiveServiceType === 'home' ? data.pincode || '560038' : hubInfo.pincode,
      address:
        effectiveServiceType === 'home'
          ? `${data.address?.trim()}, Bengaluru ${data.pincode || '560038'}`
          : hubInfo.address,
      dateKey: data.dateKey,
      dateLabel: data.dateLabel,
      timeSlot: data.timeSlot,
      paymentMode: data.paymentMode,
      paymentStatus: data.paymentMode === 'online' ? 'paid' : 'pending',
      paymentRef: data.paymentRef,
      subtotal: totals.subtotal,
      familyDiscount: totals.familyDiscount,
      couponCode: totals.couponDiscount > 0 && coupon ? coupon.code : '',
      couponDiscount: totals.couponDiscount,
      onlineDiscount: totals.onlineDiscount,
      collectionFee: totals.collectionFee,
      grandTotal: totals.grandTotal,
      doctorId: doctor?.id || '',
      doctorCommission,
      anyFastingRequired: totals.anyFastingRequired,
      sixMonthReminder: data.sixMonthReminder ?? true,
      items: totals.verifiedItems,
    });

    if (!created) {
      res.status(500).json({ error: 'Failed to load created booking' });
      return;
    }

    const updatedSlots = getSlotAvailability(created.dateKey, created.hubId);

    broadcastPublic('slot_updated', {
      dateKey: created.dateKey,
      hubId: created.hubId,
      slots: updatedSlots,
    });
    broadcastAdmin('booking_created', created);

    void dispatchCustomerNotification({
      bookingId: created.bookingId,
      channel: 'whatsapp',
      recipient: created.phone,
      message: `Booking ${created.bookingId} confirmed for ${created.dateLabel} (${created.timeSlot}). Total: ₹${created.grandTotal}.`,
    });

    res.status(201).json({ booking: created, slots: updatedSlots });
  } catch (err) {
    const msg = (err as Error).message;
    if (msg === 'SLOT_FULL') {
      res.status(409).json({
        error: 'Selected time slot just filled up. Please choose another available window.',
      });
      return;
    }
    res.status(400).json({ error: msg });
  }
});

app.get('/api/bookings/:bookingId/status', (req, res) => {
  const record = getBookingWithDetails(req.params.bookingId);
  if (!record) {
    res.status(404).json({ error: 'Booking not found' });
    return;
  }

  const maskedPhone = record.phone.replace(/\d(?=\d{4})/g, '•');
  res.json({
    booking: {
      ...record,
      phone: maskedPhone,
    },
  });
});

app.get('/api/bookings/:bookingId/report-pdf', (req, res) => {
  const raw = getRawBookingReportFile(req.params.bookingId);
  if (!raw || !raw.report_file_path) {
    res.status(404).json({ error: 'Signed PDF report is not uploaded yet.' });
    return;
  }

  const authHeader = req.headers.authorization;
  const isStaff = Boolean(authHeader?.startsWith('Bearer '));
  const phoneLast4 = typeof req.query.phoneLast4 === 'string' ? req.query.phoneLast4.trim() : '';
  const actualLast4 = raw.phone.replace(/\D/g, '').slice(-4);

  if (!isStaff && phoneLast4 !== actualLast4) {
    res.status(403).json({
      error: 'Enter the last 4 digits of the registered mobile number to unlock this clinical PDF.',
    });
    return;
  }

  if (!fs.existsSync(raw.report_file_path)) {
    res.status(404).json({ error: 'Report file missing from storage' });
    return;
  }

  res.download(raw.report_file_path, raw.report_file_name || `${raw.booking_id}.pdf`);
});

app.post('/api/bookings/:bookingId/consult', (req, res) => {
  const schema = z.object({
    patientName: z.string().trim().min(1).max(120),
    slotLabel: z.string().trim().min(3).max(60),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid consultation request' });
    return;
  }

  const created = insertConsultation({
    id: `cons_${Date.now()}_${crypto.randomBytes(2).toString('hex')}`,
    bookingId: req.params.bookingId.trim().toUpperCase(),
    patientName: parsed.data.patientName,
    slotLabel: parsed.data.slotLabel,
  });

  broadcastAdmin('consultation_created', created);
  res.status(201).json({ consultation: created });
});

app.post('/api/prescriptions', uploadRx.single('file'), (req, res) => {
  if (!req.file) {
    res.status(400).json({ error: 'Please attach a JPG, PNG, or PDF prescription (max 8 MB).' });
    return;
  }

  const schema = z.object({
    name: z.string().trim().min(2).max(120),
    phone: z.string().trim().min(10).max(20),
    pincode: z.string().trim().max(10).optional().default('560038'),
    notes: z.string().trim().max(500).optional().default(''),
  });

  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please provide valid patient name and 10-digit mobile number.' });
    return;
  }

  const record = insertPrescription({
    id: `RX-${Date.now().toString().slice(-6)}`,
    patientName: parsed.data.name,
    phone: parsed.data.phone,
    pincode: parsed.data.pincode,
    notes: parsed.data.notes,
    originalName: req.file.originalname,
    storedPath: req.file.path,
    mimeType: req.file.mimetype,
    sizeBytes: req.file.size,
  });

  broadcastAdmin('prescription_uploaded', record);
  res.status(201).json({ prescription: record });
});

app.post('/api/callbacks', (req, res) => {
  const schema = z.object({
    name: z.string().trim().min(2).max(120),
    phone: z.string().trim().min(10).max(20),
    message: z.string().trim().max(600).optional().default(''),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please enter a valid name and 10-digit mobile number.' });
    return;
  }

  const record = insertCallback({
    id: `CB-${Date.now().toString().slice(-6)}`,
    name: parsed.data.name,
    phone: parsed.data.phone,
    message: parsed.data.message,
  });

  broadcastAdmin('callback_created', record);
  res.status(201).json({ callback: record });
});

app.post('/api/corporate-inquiries', (req, res) => {
  const schema = z.object({
    orgType: z.string().trim().min(2).max(80),
    orgName: z.string().trim().min(2).max(150),
    contactName: z.string().trim().min(2).max(120),
    phone: z.string().trim().min(10).max(20),
    locality: z.string().trim().min(2).max(120),
    headcount: z.string().trim().min(2).max(60),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please complete all required corporate camp fields.' });
    return;
  }

  const proposalId = `HHL-CAMP-${Math.floor(1000 + Math.random() * 9000)}`;
  const record = insertCorporateInquiry({
    id: `CORP-${Date.now().toString().slice(-6)}`,
    proposalId,
    ...parsed.data,
  });

  broadcastAdmin('corporate_inquiry_created', record);
  res.status(201).json({ proposalId, inquiry: record });
});

app.post('/api/webhooks/razorpay', (req, res) => {
  if (!CONFIG.razorpayWebhookSecret) {
    res.status(200).json({ received: true, note: 'Webhook secret not configured; ignored.' });
    return;
  }
  const signature = req.headers['x-razorpay-signature'];
  if (typeof signature !== 'string') {
    res.status(400).json({ error: 'Missing signature' });
    return;
  }
  const expected = crypto
    .createHmac('sha256', CONFIG.razorpayWebhookSecret)
    .update(JSON.stringify(req.body))
    .digest('hex');

  if (signature !== expected) {
    res.status(401).json({ error: 'Invalid webhook signature' });
    return;
  }
  res.json({ received: true });
});

app.get('/api/realtime/public', (req, res) => {
  attachPublicStream(req, res);
});

// ============================================================================
// PHLEBOTOMIST FIELD APP ENDPOINTS
// ============================================================================
app.post('/api/phlebo/login', loginLimiter, (req, res) => {
  const schema = z.object({ email: z.string().email(), password: z.string().min(4) });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid email or password format.' });
    return;
  }
  const phlebo = authenticatePhlebotomist(parsed.data.email, parsed.data.password);
  if (!phlebo) {
    res.status(401).json({ error: 'Invalid phlebotomist credentials.' });
    return;
  }
  const token = signSessionToken({
    userId: phlebo.id,
    email: phlebo.email,
    role: 'phlebo',
    name: phlebo.name,
  });
  res.json({ token, phlebo });
});

app.get('/api/phlebo/assignments', requirePhlebo, (req: AuthenticatedRequest, res) => {
  const session = req.session!;
  const hubId = typeof req.query.hubId === 'string' && HUB_MAP[req.query.hubId]
    ? req.query.hubId
    : 'hub-indiranagar';
  const data = listPhleboAssignments(session.userId, hubId);
  res.json({
    ...data,
    catalogQuickAdd: CATALOG_ENTRIES.filter((e) => e.type !== 'scan').slice(0, 18),
  });
});

app.post('/api/phlebo/bookings/:bookingId/claim', requirePhlebo, (req: AuthenticatedRequest, res) => {
  const session = req.session!;
  const updated = claimBookingForPhlebo(
    String(req.params.bookingId),
    session.userId,
    session.name || 'Field Phlebotomist'
  );
  if (!updated) {
    res.status(404).json({ error: 'Booking not found' });
    return;
  }
  broadcastAdmin('booking_updated', updated);
  res.json({ booking: updated });
});

app.patch('/api/phlebo/bookings/:bookingId/status', requirePhlebo, (req: AuthenticatedRequest, res) => {
  const schema = z.object({
    status: z.enum(['Phlebotomist Dispatched', 'Sample Collected', 'Lab Processing']),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid status' });
    return;
  }
  const session = req.session!;
  const updated = updateBookingStatus(
    String(req.params.bookingId),
    parsed.data.status,
    session.name,
    undefined,
    session.userId
  );
  if (!updated) {
    res.status(404).json({ error: 'Booking not found' });
    return;
  }
  broadcastPublic('booking_status_updated', {
    bookingId: updated.bookingId,
    booking: { ...updated, phone: updated.phone.replace(/\d(?=\d{4})/g, '•') },
  });
  broadcastAdmin('booking_updated', updated);
  res.json({ booking: updated });
});

app.post('/api/phlebo/bookings/:bookingId/add-item', requirePhlebo, (req, res) => {
  const schema = z.object({
    itemId: z.string().min(1),
    memberName: z.string().max(100).optional().default(''),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Select a valid test or package.' });
    return;
  }
  const overrides = getCatalogOverridesMap();
  const entry = overrides[parsed.data.itemId] || CATALOG_BY_ID[parsed.data.itemId];
  if (!entry) {
    res.status(404).json({ error: 'Test not found in catalog.' });
    return;
  }
  try {
    const updated = addOnSpotItemToBooking(req.params.bookingId, entry, parsed.data.memberName);
    broadcastAdmin('booking_updated', updated);
    res.json({ booking: updated });
  } catch (err) {
    res.status(400).json({ error: (err as Error).message });
  }
});

app.post(
  '/api/phlebo/bookings/:bookingId/sample-photo',
  requirePhlebo,
  uploadSamplePhoto.single('photo'),
  (req, res) => {
    if (!req.file) {
      res.status(400).json({ error: 'Please attach a JPG or PNG sample photo.' });
      return;
    }
    const updated = attachSamplePhoto(req.params.bookingId, req.file.path, req.file.originalname);
    if (!updated) {
      res.status(404).json({ error: 'Booking not found' });
      return;
    }
    broadcastPublic('booking_status_updated', {
      bookingId: updated.bookingId,
      booking: { ...updated, phone: updated.phone.replace(/\d(?=\d{4})/g, '•') },
    });
    broadcastAdmin('booking_updated', updated);
    res.json({ booking: updated });
  }
);

app.post(
  '/api/phlebo/bookings/:bookingId/collect-cash',
  requirePhlebo,
  uploadCashPhoto.single('photo'),
  (req, res) => {
    const amount = Number(req.body?.amount || 0);
    if (!Number.isFinite(amount) || amount <= 0) {
      res.status(400).json({ error: 'Enter a valid cash amount received.' });
      return;
    }
    const updated = recordCashCollected(req.params.bookingId, amount, req.file?.path);
    if (!updated) {
      res.status(404).json({ error: 'Booking not found' });
      return;
    }
    broadcastAdmin('booking_updated', updated);
    res.json({ booking: updated });
  }
);

app.post('/api/phlebo/bookings/:bookingId/handover-cash', requirePhlebo, (req, res) => {
  const updated = updateCashHandoverStatus(req.params.bookingId, 'handed_over');
  if (!updated) {
    res.status(404).json({ error: 'Booking not found' });
    return;
  }
  broadcastAdmin('booking_updated', updated);
  res.json({ booking: updated });
});

// ============================================================================
// DOCTOR REFERRAL PORTAL ENDPOINTS
// ============================================================================
app.post('/api/doctor/login', loginLimiter, (req, res) => {
  const schema = z.object({ email: z.string().email(), password: z.string().min(4) });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid email or password format.' });
    return;
  }
  const doctor = authenticateDoctor(parsed.data.email, parsed.data.password);
  if (!doctor) {
    res.status(401).json({ error: 'Invalid doctor credentials.' });
    return;
  }
  const token = signSessionToken({
    userId: doctor.id,
    email: doctor.email,
    role: 'doctor',
    name: doctor.name,
  });
  res.json({ token, doctor });
});

app.get('/api/doctor/dashboard', requireDoctor, (req: AuthenticatedRequest, res) => {
  const session = req.session!;
  const rawRange = String(req.query.range || 'all');
  const range =
    rawRange === 'today' || rawRange === '7d' || rawRange === '30d' ? rawRange : 'all';
  const data = getDoctorDashboard(session.userId, range);
  if (!data) {
    res.status(404).json({ error: 'Doctor profile not found' });
    return;
  }
  res.json({
    ...data,
    catalogOptions: CATALOG_ENTRIES.map((e) => ({ id: e.id, name: e.name, price: e.price, type: e.type })),
  });
});

app.post('/api/doctor/referrals', requireDoctor, (req: AuthenticatedRequest, res) => {
  const schema = z.object({
    patientName: z.string().trim().min(2).max(120),
    phone: z.string().trim().min(10).max(20),
    address: z.string().trim().min(5).max(300),
    pincode: z.string().trim().min(6).max(6).default('560038'),
    itemId: z.string().min(1),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Complete all referral fields.' });
    return;
  }

  const session = req.session!;
  const docDash = getDoctorDashboard(session.userId, 'all');
  if (!docDash) {
    res.status(404).json({ error: 'Doctor profile not found' });
    return;
  }

  const d = docDash.doctor;
  const isScan = parsed.data.itemId.startsWith('scan-');
  const serviceType: 'home' | 'lab' = isScan ? 'lab' : 'home';
  const hubId = resolveHubIdForPincode(parsed.data.pincode);
  const hubInfo = HUB_MAP[hubId] || HUB_MAP['hub-indiranagar'];
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const dateKey = tomorrow.toISOString().slice(0, 10);

  try {
    const totals = calculateVerifiedOrderTotals(
      [
        {
          id: parsed.data.itemId,
          memberId: 'member-self',
          memberName: parsed.data.patientName,
          memberRelation: 'Self',
        },
      ],
      serviceType,
      'doorstep',
      { catalogOverrides: getCatalogOverridesMap() }
    );
    const commission = computeDoctorCommission(
      {
        id: d.id,
        referralCode: d.referralCode,
        name: d.name,
        commissionEnabled: d.commissionEnabled,
        pctPackages: d.pctPackages,
        pctPathology: d.pctPathology,
        pctScans: d.pctScans,
      },
      totals
    );

    const created = createBookingTransactional({
      patientName: parsed.data.patientName,
      phone: parsed.data.phone,
      email: 'support@humanhealthlabs.in',
      serviceType,
      hubId: hubInfo.id,
      hubName: hubInfo.name,
      pincode: parsed.data.pincode,
      address: `${parsed.data.address}, Bengaluru ${parsed.data.pincode}`,
      dateKey,
      dateLabel: 'Tomorrow',
      timeSlot: '7:30 – 8:30 AM',
      paymentMode: 'doorstep',
      paymentStatus: 'pending',
      subtotal: totals.subtotal,
      familyDiscount: 0,
      onlineDiscount: 0,
      collectionFee: totals.collectionFee,
      grandTotal: totals.grandTotal,
      doctorId: d.id,
      doctorCommission: commission,
      anyFastingRequired: totals.anyFastingRequired,
      sixMonthReminder: true,
      items: totals.verifiedItems,
    });

    broadcastAdmin('booking_created', created);
    res.status(201).json({ booking: created });
  } catch (err) {
    res.status(400).json({ error: (err as Error).message });
  }
});

// ============================================================================
// ADMIN AUTHENTICATED ENDPOINTS
// ============================================================================
app.post('/api/admin/login', loginLimiter, (req, res) => {
  const schema = z.object({
    email: z.string().email(),
    password: z.string().min(4),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid email or password format.' });
    return;
  }

  const admin = authenticateAdmin(parsed.data.email, parsed.data.password);
  if (!admin) {
    res.status(401).json({ error: 'Invalid credentials.' });
    return;
  }

  const token = signSessionToken({ userId: admin.id, email: admin.email, role: admin.role });
  res.json({ token, admin: { email: admin.email, role: admin.role } });
});

app.get('/api/admin/overview', requireAdmin, (req, res) => {
  const dateKey =
    typeof req.query.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(req.query.date)
      ? req.query.date
      : new Date().toISOString().slice(0, 10);
  const hubId =
    typeof req.query.hubId === 'string' && HUB_MAP[req.query.hubId]
      ? req.query.hubId
      : 'hub-indiranagar';

  const data = getAdminOverviewData();
  const slots = getSlotAvailability(dateKey, hubId);
  res.json({
    ...data,
    slotView: { dateKey, hubId, slots },
  });
});

app.patch('/api/admin/bookings/:bookingId', requireAdmin, (req, res) => {
  const schema = z.object({
    status: z.enum([
      'Booking Confirmed',
      'Phlebotomist Dispatched',
      'Sample Collected',
      'Lab Processing',
      'Report Ready',
      'Cancelled',
    ]),
    phlebotomistName: z.string().max(120).optional(),
    phlebotomistId: z.string().max(120).optional(),
    note: z.string().max(300).optional(),
  });

  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid status update payload' });
    return;
  }

  const updated = updateBookingStatus(
    req.params.bookingId,
    parsed.data.status as BookingStage,
    parsed.data.phlebotomistName,
    parsed.data.note,
    parsed.data.phlebotomistId
  );

  if (!updated) {
    res.status(404).json({ error: 'Booking not found' });
    return;
  }

  broadcastPublic('booking_status_updated', {
    bookingId: updated.bookingId,
    booking: { ...updated, phone: updated.phone.replace(/\d(?=\d{4})/g, '•') },
  });
  broadcastAdmin('booking_updated', updated);

  if (updated.status === 'Report Ready' || updated.status === 'Phlebotomist Dispatched') {
    void dispatchCustomerNotification({
      bookingId: updated.bookingId,
      channel: 'whatsapp',
      recipient: updated.phone,
      message: `Update for ${updated.bookingId}: Status is now "${updated.status}"${updated.phlebotomistName ? ` (Phlebotomist: ${updated.phlebotomistName})` : ''}.`,
    });
  }

  res.json({ booking: updated });
});

app.patch('/api/admin/bookings/:bookingId/verify-cash', requireAdmin, (req, res) => {
  const updated = updateCashHandoverStatus(req.params.bookingId, 'verified');
  if (!updated) {
    res.status(404).json({ error: 'Booking not found' });
    return;
  }
  broadcastAdmin('booking_updated', updated);
  res.json({ booking: updated });
});

app.get('/api/admin/bookings/:bookingId/media/:kind', requireAdmin, (req, res) => {
  const kind = req.params.kind;
  if (kind !== 'sample' && kind !== 'cash' && kind !== 'report') {
    res.status(400).json({ error: 'Invalid media kind' });
    return;
  }
  const filePath = getBookingMediaPath(req.params.bookingId, kind);
  if (!filePath || !fs.existsSync(filePath)) {
    res.status(404).json({ error: 'Media file not found' });
    return;
  }
  res.sendFile(path.resolve(filePath));
});

app.post(
  '/api/admin/bookings/:bookingId/report',
  requireAdmin,
  uploadReport.single('report'),
  (req, res) => {
    if (!req.file) {
      res.status(400).json({ error: 'Please select a valid PDF file (max 12 MB).' });
      return;
    }

    const updated = attachBookingReportFile(
      req.params.bookingId,
      req.file.path,
      req.file.originalname
    );
    if (!updated) {
      res.status(404).json({ error: 'Booking not found' });
      return;
    }

    broadcastPublic('booking_status_updated', {
      bookingId: updated.bookingId,
      booking: { ...updated, phone: updated.phone.replace(/\d(?=\d{4})/g, '•') },
    });
    broadcastAdmin('booking_updated', updated);

    void dispatchCustomerNotification({
      bookingId: updated.bookingId,
      channel: 'whatsapp',
      recipient: updated.phone,
      message: `Your lab report for ${updated.bookingId} is now READY. Track and download via Human Health Labs.`,
    });

    res.json({ booking: updated });
  }
);

app.post('/api/admin/phlebotomists', requireAdmin, (req, res) => {
  const schema = z.object({
    name: z.string().min(2).max(120),
    phone: z.string().min(10).max(20),
    email: z.string().email(),
    password: z.string().min(6),
    hubId: z.string().default('hub-indiranagar'),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid phlebotomist details.' });
    return;
  }
  try {
    const created = createPhlebotomist(parsed.data);
    res.status(201).json({ phlebotomist: created });
  } catch {
    res.status(409).json({ error: 'A phlebotomist with this email already exists.' });
  }
});

app.post('/api/admin/doctors', requireAdmin, (req, res) => {
  const schema = z.object({
    name: z.string().min(2).max(120),
    clinicName: z.string().min(2).max(140),
    phone: z.string().min(10).max(20),
    city: z.string().min(2).max(60).default('Bengaluru'),
    email: z.string().email(),
    password: z.string().min(6),
    commissionEnabled: z.boolean().default(true),
    pctPackages: z.number().min(0).max(50).default(15),
    pctPathology: z.number().min(0).max(50).default(20),
    pctScans: z.number().min(0).max(50).default(10),
    notes: z.string().max(400).optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid doctor profile details.' });
    return;
  }
  try {
    const created = createDoctor(parsed.data);
    res.status(201).json({ doctor: created });
  } catch {
    res.status(409).json({ error: 'A doctor with this email already exists.' });
  }
});

app.patch('/api/admin/doctors/:id', requireAdmin, (req, res) => {
  const schema = z.object({
    commissionEnabled: z.boolean(),
    pctPackages: z.number().min(0).max(50),
    pctPathology: z.number().min(0).max(50),
    pctScans: z.number().min(0).max(50),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid commission rate payload.' });
    return;
  }
  const updated = updateDoctorRates(req.params.id, parsed.data);
  res.json({ doctor: updated });
});

app.post('/api/admin/doctors/:id/payouts', requireAdmin, (req, res) => {
  const schema = z.object({
    amount: z.number().positive(),
    paymentMode: z.string().min(2).max(40).default('UPI / Bank Transfer'),
    referenceNote: z.string().max(160).optional().default(''),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Enter a valid payout amount.' });
    return;
  }
  const updated = recordDoctorPayout(
    req.params.id,
    parsed.data.amount,
    parsed.data.paymentMode,
    parsed.data.referenceNote
  );
  res.status(201).json({ doctor: updated });
});

app.post('/api/admin/coupons', requireAdmin, (req, res) => {
  const schema = z.object({
    code: z.string().min(3).max(24),
    discountType: z.enum(['flat', 'percent']),
    discountValue: z.number().positive().max(5000),
    minOrder: z.number().nonnegative().default(0),
    active: z.boolean().default(true),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid coupon details.' });
    return;
  }
  const saved = upsertCoupon(parsed.data);
  res.status(201).json({ coupon: saved });
});

app.patch('/api/admin/coupons/:code', requireAdmin, (req, res) => {
  const schema = z.object({ active: z.boolean() });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid coupon toggle' });
    return;
  }
  const updated = setCouponActive(req.params.code, parsed.data.active);
  res.json({ coupon: updated });
});

app.post('/api/admin/catalog', requireAdmin, (req, res) => {
  const schema = z.object({
    itemId: z.string().min(2).max(60),
    name: z.string().min(2).max(140),
    category: z.string().min(2).max(60).default('General'),
    itemType: z.enum(['package', 'test', 'scan']).default('test'),
    price: z.number().positive(),
    mrp: z.number().positive(),
    tatHours: z.number().positive().default(6),
    fastingRequired: z.boolean().default(false),
    sampleType: z.string().min(2).max(120).default('Blood Sample'),
    active: z.boolean().default(true),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid catalog item details.' });
    return;
  }
  const saved = upsertCatalogOverride(parsed.data);
  res.status(201).json({ item: saved });
});

app.post('/api/admin/staff', requireAdmin, (req: AuthenticatedRequest, res) => {
  if (req.session?.role !== 'admin') {
    res.status(403).json({ error: 'Only main admins can create sub-admin staff accounts.' });
    return;
  }
  const schema = z.object({
    email: z.string().email(),
    password: z.string().min(6),
    role: z.enum(['admin', 'dispatcher', 'billing']).default('dispatcher'),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid staff account details.' });
    return;
  }
  try {
    const created = createStaffUser(parsed.data.email, parsed.data.password, parsed.data.role);
    res.status(201).json({ staff: created });
  } catch {
    res.status(409).json({ error: 'A staff account with that email already exists.' });
  }
});

app.get('/api/admin/prescriptions/:id/file', requireAdmin, (req, res) => {
  const rx = getPrescriptionFile(req.params.id);
  if (!rx || !fs.existsSync(rx.stored_path)) {
    res.status(404).json({ error: 'Prescription file not found' });
    return;
  }
  res.sendFile(path.resolve(rx.stored_path));
});

app.patch('/api/admin/slots', requireAdmin, (req, res) => {
  const schema = z.object({
    dateKey: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    timeSlot: z.string().min(3).max(40),
    hubId: z.string().min(3),
    capacity: z.number().int().min(0).max(50),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid slot update payload' });
    return;
  }

  const slots = updateSlotCapacity(
    parsed.data.dateKey,
    parsed.data.timeSlot,
    parsed.data.hubId,
    parsed.data.capacity
  );

  broadcastPublic('slot_updated', {
    dateKey: parsed.data.dateKey,
    hubId: parsed.data.hubId,
    slots,
  });
  broadcastAdmin('slot_updated', {
    dateKey: parsed.data.dateKey,
    hubId: parsed.data.hubId,
    slots,
  });

  res.json({ slots });
});

app.patch('/api/admin/leads/:type/:id', requireAdmin, (req, res) => {
  const typeParam = req.params.type;
  if (
    typeParam !== 'prescriptions' &&
    typeParam !== 'callbacks' &&
    typeParam !== 'corporate' &&
    typeParam !== 'consultations'
  ) {
    res.status(400).json({ error: 'Invalid lead type' });
    return;
  }
  const schema = z.object({ status: z.string().trim().min(2).max(40) });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid status' });
    return;
  }

  const updated = updateLeadStatus(typeParam, req.params.id, parsed.data.status);
  res.json({ record: updated });
});

app.get('/api/realtime/admin', requireAdmin, (req, res) => {
  attachAdminStream(req, res);
});

// ============================================================================
// PRODUCTION SPA SERVING
// ============================================================================
const distDir = path.join(PROJECT_ROOT, 'dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.use((req, res, next) => {
    if (req.method === 'GET' && !req.path.startsWith('/api')) {
      res.sendFile(path.join(distDir, 'index.html'));
      return;
    }
    next();
  });
}

app.listen(CONFIG.port, () => {
  console.log(`Human Health Labs API & server listening on http://localhost:${CONFIG.port}`);
});
