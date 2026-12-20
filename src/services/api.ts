export interface LiveSlotItem {
  id: string;
  label: string;
  fastingTag: boolean;
  capacity: number;
  bookedCount: number;
  remaining: number;
  status: 'available' | 'filling_fast' | 'full';
}

export interface SlotsApiResponse {
  dateKey: string;
  hubId: string;
  hub: { id: string; name: string; pincode: string; address: string };
  slots: LiveSlotItem[];
}

export interface ServerBookingRecord {
  bookingId: string;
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
  paymentStatus: string;
  paymentRef: string;
  subtotal: number;
  familyDiscount: number;
  couponCode: string;
  couponDiscount: number;
  onlineDiscount: number;
  collectionFee: number;
  grandTotal: number;
  doctorId: string;
  doctorCommission: number;
  anyFastingRequired: boolean;
  sixMonthReminder: boolean;
  status:
    | 'Booking Confirmed'
    | 'Phlebotomist Dispatched'
    | 'Sample Collected'
    | 'Lab Processing'
    | 'Report Ready'
    | 'Cancelled';
  phlebotomistId: string;
  phlebotomistName: string;
  hasSamplePhoto: boolean;
  samplePhotoName: string;
  cashCollected: number;
  hasCashPhoto: boolean;
  cashHandoverStatus: 'none' | 'collected' | 'handed_over' | 'verified';
  hasReportPdf: boolean;
  reportFileName: string;
  createdAt: string;
  updatedAt: string;
  items: Array<{
    id: string;
    type: 'package' | 'test' | 'scan';
    name: string;
    memberName: string;
    memberRelation: string;
    price: number;
    mrp: number;
    fastingRequired: boolean;
    sampleType: string;
  }>;
  membersSummary: Array<{ memberName: string; relation: string; items: string[] }>;
  steps: Array<{
    title: string;
    detail: string;
    time: string;
    state: 'done' | 'current' | 'pending';
  }>;
}

export interface PhlebotomistSummary {
  id: string;
  name: string;
  phone: string;
  email: string;
  hubId: string;
  active: boolean;
  assignedCount: number;
  cashInHand: number;
  cashHandedOver: number;
  cashVerified: number;
}

export interface DoctorSummary {
  id: string;
  referralCode: string;
  name: string;
  clinicName: string;
  phone: string;
  city: string;
  email: string;
  commissionEnabled: boolean;
  pctPackages: number;
  pctPathology: number;
  pctScans: number;
  notes: string;
  active: boolean;
  patientsReferred: number;
  ordersCount: number;
  businessValue: number;
  commissionEarned: number;
  paidTotal: number;
  payableNow: number;
  payouts: Array<{
    id: string;
    amount: number;
    payment_mode: string;
    reference_note: string;
    created_at: string;
  }>;
}

export interface CouponRecord {
  code: string;
  discount_type: 'flat' | 'percent';
  discount_value: number;
  min_order: number;
  active: number;
  created_at: string;
}

export interface AdminOverviewResponse {
  bookings: ServerBookingRecord[];
  prescriptions: Array<{
    id: string;
    patient_name: string;
    phone: string;
    pincode: string;
    notes: string;
    original_name: string;
    mime_type: string;
    size_bytes: number;
    status: string;
    created_at: string;
  }>;
  callbacks: Array<{
    id: string;
    name: string;
    phone: string;
    message: string;
    status: string;
    created_at: string;
  }>;
  corporate: Array<{
    id: string;
    proposal_id: string;
    org_type: string;
    org_name: string;
    contact_name: string;
    phone: string;
    locality: string;
    headcount: string;
    status: string;
    created_at: string;
  }>;
  consultations: Array<{
    id: string;
    booking_id: string;
    patient_name: string;
    slot_label: string;
    status: string;
    created_at: string;
  }>;
  notifications: Array<{
    id: number;
    booking_id: string;
    channel: string;
    recipient: string;
    message: string;
    delivery_status: string;
    created_at: string;
  }>;
  phlebotomists: PhlebotomistSummary[];
  doctors: DoctorSummary[];
  coupons: CouponRecord[];
  catalogOverrides: Array<{
    item_id: string;
    name: string;
    category: string;
    item_type: string;
    price: number;
    mrp: number;
    tat_hours: number;
    fasting_required: number;
    sample_type: string;
    active: number;
    updated_at: string;
  }>;
  staffUsers: Array<{
    id: number;
    email: string;
    role: string;
    created_at: string;
  }>;
  cashSummary: {
    collectedPendingHandover: number;
    awaitingVerification: number;
    verifiedCash: number;
  };
  slotView: {
    dateKey: string;
    hubId: string;
    slots: LiveSlotItem[];
  };
}

async function parseJsonOrThrow<T>(resp: Response): Promise<T> {
  const data = await resp.json().catch(() => ({}));
  if (!resp.ok) {
    throw new Error((data as { error?: string }).error || `Request failed (${resp.status})`);
  }
  return data as T;
}

export async function checkBackendHealth(): Promise<boolean> {
  try {
    const resp = await fetch('/api/health', { cache: 'no-store' });
    if (!resp.ok) return false;
    const data = (await resp.json()) as { ok?: boolean };
    return Boolean(data.ok);
  } catch {
    return false;
  }
}

export async function validateCouponApi(code: string, subtotal: number) {
  const resp = await fetch('/api/coupons/validate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code, subtotal }),
  });
  return parseJsonOrThrow<{
    coupon: { code: string; discountType: 'flat' | 'percent'; discountValue: number; minOrder: number };
    discount: number;
  }>(resp);
}

export async function fetchLiveSlots(params: {
  dateKey: string;
  serviceType: 'home' | 'lab';
  pincode?: string;
  hubId?: string;
}): Promise<SlotsApiResponse> {
  const qs = new URLSearchParams({
    date: params.dateKey,
    serviceType: params.serviceType,
    pincode: params.pincode || '560038',
    hubId: params.hubId || '',
  });
  const resp = await fetch(`/api/slots?${qs.toString()}`, { cache: 'no-store' });
  return parseJsonOrThrow<SlotsApiResponse>(resp);
}

export async function createPaymentOrder(payload: {
  serviceType: 'home' | 'lab';
  paymentMode: 'online' | 'doorstep';
  couponCode?: string;
  items: Array<{
    id: string;
    memberId: string;
    memberName: string;
    memberRelation: string;
    name?: string;
  }>;
}) {
  const resp = await fetch('/api/payments/create-order', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return parseJsonOrThrow<{ provider: string; orderId: string; amountInr: number }>(resp);
}

export async function createLiveBooking(payload: {
  patientName: string;
  phone: string;
  email: string;
  serviceType: 'home' | 'lab';
  hubId?: string;
  pincode: string;
  address: string;
  dateKey: string;
  dateLabel: string;
  timeSlot: string;
  paymentMode: 'online' | 'doorstep';
  paymentRef?: string;
  couponCode?: string;
  referralCode?: string;
  sixMonthReminder: boolean;
  items: Array<{
    id: string;
    memberId: string;
    memberName: string;
    memberRelation: string;
    name?: string;
  }>;
}) {
  const resp = await fetch('/api/bookings', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return parseJsonOrThrow<{ booking: ServerBookingRecord; slots: LiveSlotItem[] }>(resp);
}

export async function fetchLiveBookingStatus(bookingId: string) {
  const resp = await fetch(
    `/api/bookings/${encodeURIComponent(bookingId.trim().toUpperCase())}/status`,
    { cache: 'no-store' }
  );
  return parseJsonOrThrow<{ booking: ServerBookingRecord }>(resp);
}

export async function submitConsultationApi(bookingId: string, patientName: string, slotLabel: string) {
  const resp = await fetch(`/api/bookings/${encodeURIComponent(bookingId)}/consult`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ patientName, slotLabel }),
  });
  return parseJsonOrThrow<{ consultation: unknown }>(resp);
}

export async function submitPrescriptionApi(formData: FormData) {
  const resp = await fetch('/api/prescriptions', { method: 'POST', body: formData });
  return parseJsonOrThrow<{ prescription: { id: string } }>(resp);
}

export async function submitCallbackApi(payload: { name: string; phone: string; message: string }) {
  const resp = await fetch('/api/callbacks', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return parseJsonOrThrow<{ callback: { id: string } }>(resp);
}

export async function submitCorporateInquiryApi(payload: {
  orgType: string;
  orgName: string;
  contactName: string;
  phone: string;
  locality: string;
  headcount: string;
}) {
  const resp = await fetch('/api/corporate-inquiries', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return parseJsonOrThrow<{ proposalId: string }>(resp);
}

// ============================================================================
// PHLEBOTOMIST FIELD APP API
// ============================================================================
export async function phleboLogin(email: string, password: string) {
  const resp = await fetch('/api/phlebo/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  return parseJsonOrThrow<{
    token: string;
    phlebo: { id: string; name: string; phone: string; email: string; hubId: string };
  }>(resp);
}

export async function fetchPhleboAssignments(token: string, hubId: string) {
  const resp = await fetch(`/api/phlebo/assignments?hubId=${encodeURIComponent(hubId)}`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: 'no-store',
  });
  return parseJsonOrThrow<{
    bookings: ServerBookingRecord[];
    cashSummary: { cashInHand: number; handedOver: number; verified: number };
    catalogQuickAdd: Array<{ id: string; name: string; price: number; type: string }>;
  }>(resp);
}

export async function phleboClaimBooking(token: string, bookingId: string) {
  const resp = await fetch(`/api/phlebo/bookings/${encodeURIComponent(bookingId)}/claim`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
  });
  return parseJsonOrThrow<{ booking: ServerBookingRecord }>(resp);
}

export async function phleboUpdateStatus(
  token: string,
  bookingId: string,
  status: 'Phlebotomist Dispatched' | 'Sample Collected' | 'Lab Processing'
) {
  const resp = await fetch(`/api/phlebo/bookings/${encodeURIComponent(bookingId)}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ status }),
  });
  return parseJsonOrThrow<{ booking: ServerBookingRecord }>(resp);
}

export async function phleboAddOnSpotItem(
  token: string,
  bookingId: string,
  itemId: string,
  memberName: string
) {
  const resp = await fetch(`/api/phlebo/bookings/${encodeURIComponent(bookingId)}/add-item`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ itemId, memberName }),
  });
  return parseJsonOrThrow<{ booking: ServerBookingRecord }>(resp);
}

export async function phleboUploadSamplePhoto(token: string, bookingId: string, file: File) {
  const form = new FormData();
  form.append('photo', file);
  const resp = await fetch(`/api/phlebo/bookings/${encodeURIComponent(bookingId)}/sample-photo`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: form,
  });
  return parseJsonOrThrow<{ booking: ServerBookingRecord }>(resp);
}

export async function phleboCollectCash(
  token: string,
  bookingId: string,
  amount: number,
  photo?: File
) {
  const form = new FormData();
  form.append('amount', String(amount));
  if (photo) form.append('photo', photo);
  const resp = await fetch(`/api/phlebo/bookings/${encodeURIComponent(bookingId)}/collect-cash`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: form,
  });
  return parseJsonOrThrow<{ booking: ServerBookingRecord }>(resp);
}

export async function phleboHandoverCash(token: string, bookingId: string) {
  const resp = await fetch(`/api/phlebo/bookings/${encodeURIComponent(bookingId)}/handover-cash`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
  });
  return parseJsonOrThrow<{ booking: ServerBookingRecord }>(resp);
}

// ============================================================================
// DOCTOR REFERRAL PORTAL API
// ============================================================================
export async function doctorLogin(email: string, password: string) {
  const resp = await fetch('/api/doctor/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  return parseJsonOrThrow<{ token: string; doctor: DoctorSummary }>(resp);
}

export async function fetchDoctorDashboard(
  token: string,
  range: 'today' | '7d' | '30d' | 'all' = 'all'
) {
  const resp = await fetch(`/api/doctor/dashboard?range=${range}`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: 'no-store',
  });
  return parseJsonOrThrow<{
    doctor: DoctorSummary;
    referredOrders: ServerBookingRecord[];
    catalogOptions: Array<{ id: string; name: string; price: number; type: string }>;
  }>(resp);
}

export async function createDoctorReferral(
  token: string,
  payload: {
    patientName: string;
    phone: string;
    address: string;
    pincode: string;
    itemId: string;
  }
) {
  const resp = await fetch('/api/doctor/referrals', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(payload),
  });
  return parseJsonOrThrow<{ booking: ServerBookingRecord }>(resp);
}

// ============================================================================
// ADMIN API & REAL-TIME SSE
// ============================================================================
export async function adminLogin(email: string, password: string) {
  const resp = await fetch('/api/admin/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  return parseJsonOrThrow<{ token: string; admin: { email: string; role: string } }>(resp);
}

export async function fetchAdminOverview(token: string, dateKey: string, hubId: string) {
  const qs = new URLSearchParams({ date: dateKey, hubId });
  const resp = await fetch(`/api/admin/overview?${qs.toString()}`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: 'no-store',
  });
  return parseJsonOrThrow<AdminOverviewResponse>(resp);
}

export async function updateAdminBookingStatus(
  token: string,
  bookingId: string,
  payload: {
    status: ServerBookingRecord['status'];
    phlebotomistName?: string;
    phlebotomistId?: string;
    note?: string;
  }
) {
  const resp = await fetch(`/api/admin/bookings/${encodeURIComponent(bookingId)}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(payload),
  });
  return parseJsonOrThrow<{ booking: ServerBookingRecord }>(resp);
}

export async function verifyAdminBookingCash(token: string, bookingId: string) {
  const resp = await fetch(`/api/admin/bookings/${encodeURIComponent(bookingId)}/verify-cash`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${token}` },
  });
  return parseJsonOrThrow<{ booking: ServerBookingRecord }>(resp);
}

export async function uploadAdminReportPdf(token: string, bookingId: string, file: File) {
  const form = new FormData();
  form.append('report', file);
  const resp = await fetch(`/api/admin/bookings/${encodeURIComponent(bookingId)}/report`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: form,
  });
  return parseJsonOrThrow<{ booking: ServerBookingRecord }>(resp);
}

export async function createAdminPhlebotomist(
  token: string,
  payload: { name: string; phone: string; email: string; password: string; hubId: string }
) {
  const resp = await fetch('/api/admin/phlebotomists', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(payload),
  });
  return parseJsonOrThrow<{ phlebotomist: PhlebotomistSummary }>(resp);
}

export async function createAdminDoctor(
  token: string,
  payload: {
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
  }
) {
  const resp = await fetch('/api/admin/doctors', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(payload),
  });
  return parseJsonOrThrow<{ doctor: DoctorSummary }>(resp);
}

export async function recordAdminDoctorPayout(
  token: string,
  doctorId: string,
  payload: { amount: number; paymentMode: string; referenceNote: string }
) {
  const resp = await fetch(`/api/admin/doctors/${encodeURIComponent(doctorId)}/payouts`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(payload),
  });
  return parseJsonOrThrow<{ doctor: DoctorSummary }>(resp);
}

export async function saveAdminCoupon(
  token: string,
  payload: { code: string; discountType: 'flat' | 'percent'; discountValue: number; minOrder: number; active: boolean }
) {
  const resp = await fetch('/api/admin/coupons', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(payload),
  });
  return parseJsonOrThrow<{ coupon: CouponRecord }>(resp);
}

export async function toggleAdminCoupon(token: string, code: string, active: boolean) {
  const resp = await fetch(`/api/admin/coupons/${encodeURIComponent(code)}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ active }),
  });
  return parseJsonOrThrow<{ coupon: CouponRecord }>(resp);
}

export async function saveAdminCatalogItem(
  token: string,
  payload: {
    itemId: string;
    name: string;
    category: string;
    itemType: 'package' | 'test' | 'scan';
    price: number;
    mrp: number;
    tatHours: number;
    fastingRequired: boolean;
    sampleType: string;
    active: boolean;
  }
) {
  const resp = await fetch('/api/admin/catalog', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(payload),
  });
  return parseJsonOrThrow<{ item: unknown }>(resp);
}

export async function createAdminStaffUser(
  token: string,
  payload: { email: string; password: string; role: 'admin' | 'dispatcher' | 'billing' }
) {
  const resp = await fetch('/api/admin/staff', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(payload),
  });
  return parseJsonOrThrow<{ staff: { id: number; email: string; role: string } }>(resp);
}

export async function updateAdminSlotCapacity(
  token: string,
  payload: { dateKey: string; timeSlot: string; hubId: string; capacity: number }
) {
  const resp = await fetch('/api/admin/slots', {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(payload),
  });
  return parseJsonOrThrow<{ slots: LiveSlotItem[] }>(resp);
}

export async function updateAdminLeadStatus(
  token: string,
  leadType: 'prescriptions' | 'callbacks' | 'corporate' | 'consultations',
  id: string,
  status: string
) {
  const resp = await fetch(`/api/admin/leads/${leadType}/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ status }),
  });
  return parseJsonOrThrow<{ record: unknown }>(resp);
}

export function subscribePublicEvents(handlers: {
  onSlotUpdated?: (payload: { dateKey: string; hubId: string; slots: LiveSlotItem[] }) => void;
  onBookingStatusUpdated?: (payload: { bookingId: string; booking: ServerBookingRecord }) => void;
}): () => void {
  const source = new EventSource('/api/realtime/public');
  source.addEventListener('slot_updated', (ev) => {
    try {
      handlers.onSlotUpdated?.(JSON.parse((ev as MessageEvent).data));
    } catch {
      // Ignore malformed payload
    }
  });
  source.addEventListener('booking_status_updated', (ev) => {
    try {
      handlers.onBookingStatusUpdated?.(JSON.parse((ev as MessageEvent).data));
    } catch {
      // Ignore malformed payload
    }
  });
  return () => source.close();
}

export function subscribeAdminEvents(
  token: string,
  handlers: {
    onEvent?: (type: string, data: unknown) => void;
    onConnectionChange?: (connected: boolean) => void;
  }
): () => void {
  const source = new EventSource(`/api/realtime/admin?token=${encodeURIComponent(token)}`);
  source.onopen = () => handlers.onConnectionChange?.(true);
  source.onerror = () => handlers.onConnectionChange?.(false);

  const eventNames = [
    'booking_created',
    'booking_updated',
    'prescription_uploaded',
    'callback_created',
    'corporate_inquiry_created',
    'consultation_created',
    'slot_updated',
  ];

  for (const evt of eventNames) {
    source.addEventListener(evt, (ev) => {
      try {
        handlers.onEvent?.(evt, JSON.parse((ev as MessageEvent).data));
      } catch {
        // Ignore parse error
      }
    });
  }

  return () => source.close();
}
