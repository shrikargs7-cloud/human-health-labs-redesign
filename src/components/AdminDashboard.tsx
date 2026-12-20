import React, { useCallback, useEffect, useState } from 'react';
import {
  ArrowLeft,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  FileText,
  IndianRupee,
  Lock,
  LogOut,
  PhoneCall,
  Plus,
  RefreshCw,
  ShieldCheck,
  Stethoscope,
  Tag,
  Truck,
  Upload,
  Users,
} from 'lucide-react';
import { BENGALURU_HUBS } from '../data/clinicalExtras';
import {
  adminLogin,
  AdminOverviewResponse,
  createAdminDoctor,
  createAdminPhlebotomist,
  createAdminStaffUser,
  fetchAdminOverview,
  recordAdminDoctorPayout,
  saveAdminCatalogItem,
  saveAdminCoupon,
  ServerBookingRecord,
  subscribeAdminEvents,
  toggleAdminCoupon,
  updateAdminBookingStatus,
  updateAdminLeadStatus,
  updateAdminSlotCapacity,
  uploadAdminReportPdf,
  verifyAdminBookingCash,
} from '../services/api';
import { BrandLogo } from './BrandLogo';

interface AdminDashboardProps {
  onBackToSite: () => void;
}

const TOKEN_KEY = 'hhl_admin_token_v1';

const STATUS_OPTIONS: ServerBookingRecord['status'][] = [
  'Booking Confirmed',
  'Phlebotomist Dispatched',
  'Sample Collected',
  'Lab Processing',
  'Report Ready',
  'Cancelled',
];

type AdminTab =
  | 'bookings'
  | 'phlebo'
  | 'doctors'
  | 'catalog'
  | 'slots'
  | 'prescriptions'
  | 'leads'
  | 'staff';

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onBackToSite }) => {
  const [token, setToken] = useState<string>(() => sessionStorage.getItem(TOKEN_KEY) || '');
  const [email, setEmail] = useState('admin@humanhealthlabs.in');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  const [overview, setOverview] = useState<AdminOverviewResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [sseConnected, setSseConnected] = useState(false);
  const [liveToast, setLiveToast] = useState('');
  const [activeTab, setActiveTab] = useState<AdminTab>('bookings');

  const [slotDate, setSlotDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [slotHubId, setSlotHubId] = useState(BENGALURU_HUBS[0].id);
  const [phlebEdits, setPhlebEdits] = useState<Record<string, string>>({});

  // Add Phlebo form
  const [phName, setPhName] = useState('');
  const [phPhone, setPhPhone] = useState('');
  const [phEmail, setPhEmail] = useState('');
  const [phPass, setPhPass] = useState('HHLPhlebo@2026');
  const [phHub, setPhHub] = useState(BENGALURU_HUBS[0].id);

  // Add Doctor form
  const [docName, setDocName] = useState('');
  const [docClinic, setDocClinic] = useState('');
  const [docPhone, setDocPhone] = useState('');
  const [docEmail, setDocEmail] = useState('');
  const [docPass, setDocPass] = useState('HHLDoctor@2026');
  const [docPctPkg, setDocPctPkg] = useState('15');
  const [docPctPath, setDocPctPath] = useState('20');
  const [docPctScan, setDocPctScan] = useState('10');
  const [payoutAmt, setPayoutAmt] = useState<Record<string, string>>({});
  const [payoutNote, setPayoutNote] = useState<Record<string, string>>({});

  // Coupon form
  const [cpnCode, setCpnCode] = useState('');
  const [cpnType, setCpnType] = useState<'flat' | 'percent'>('flat');
  const [cpnVal, setCpnVal] = useState('150');
  const [cpnMin, setCpnMin] = useState('799');

  // Catalog override form
  const [catId, setCatId] = useState('test-cbc');
  const [catName, setCatName] = useState('CBC (Complete Blood Count)');
  const [catType, setCatType] = useState<'package' | 'test' | 'scan'>('test');
  const [catPrice, setCatPrice] = useState('320');
  const [catMrp, setCatMrp] = useState('450');

  // Staff form
  const [stEmail, setStEmail] = useState('');
  const [stPass, setStPass] = useState('HHLStaff@2026');
  const [stRole, setStRole] = useState<'admin' | 'dispatcher' | 'billing'>('dispatcher');

  const notify = (msg: string) => {
    setLiveToast(msg);
    setTimeout(() => setLiveToast(''), 5000);
  };

  const loadOverview = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const data = await fetchAdminOverview(token, slotDate, slotHubId);
      setOverview(data);
    } catch (err) {
      const msg = (err as Error).message;
      if (msg.toLowerCase().includes('session') || msg.toLowerCase().includes('auth')) {
        sessionStorage.removeItem(TOKEN_KEY);
        setToken('');
      }
    } finally {
      setLoading(false);
    }
  }, [token, slotDate, slotHubId]);

  useEffect(() => {
    void loadOverview();
  }, [loadOverview]);

  useEffect(() => {
    if (!token) return;
    const unsub = subscribeAdminEvents(token, {
      onConnectionChange: (ok) => setSseConnected(ok),
      onEvent: (evt) => {
        const labels: Record<string, string> = {
          booking_created: 'New patient booking received in real time!',
          booking_updated: 'Booking status / cash / photo updated.',
          prescription_uploaded: 'New doctor prescription uploaded!',
          callback_created: 'New callback request received.',
          corporate_inquiry_created: 'New Corporate/RWA camp inquiry logged.',
          consultation_created: 'New free report consult scheduled.',
          slot_updated: 'Slot capacity updated.',
        };
        notify(labels[evt] || 'Live database update received.');
        void loadOverview();
      },
    });
    return unsub;
  }, [token, loadOverview]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setLoggingIn(true);
    try {
      const res = await adminLogin(email, password);
      sessionStorage.setItem(TOKEN_KEY, res.token);
      setToken(res.token);
    } catch (err) {
      setLoginError((err as Error).message);
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem(TOKEN_KEY);
    setToken('');
    setOverview(null);
  };

  const handleStatusChange = async (
    bookingId: string,
    status: ServerBookingRecord['status'],
    currentPhleb: string
  ) => {
    const phlebotomistName = phlebEdits[bookingId] ?? currentPhleb;
    await updateAdminBookingStatus(token, bookingId, { status, phlebotomistName });
    await loadOverview();
  };

  const handlePdfUpload = async (bookingId: string, file: File | undefined) => {
    if (!file) return;
    await uploadAdminReportPdf(token, bookingId, file);
    notify(`Uploaded PDF report for ${bookingId} and marked Report Ready.`);
    await loadOverview();
  };

  if (!token) {
    return (
      <div className="admin-login-shell">
        <div className="admin-login-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <BrandLogo />
            <button type="button" className="btn btn-ghost btn-sm" onClick={onBackToSite}>
              <ArrowLeft size={14} /> Patient Site
            </button>
          </div>
          <div className="eyebrow">
            <Lock size={13} />
            <span>Staff &amp; Phlebotomy Dispatch</span>
          </div>
          <h1 style={{ fontSize: '26px', marginBottom: '8px' }}>Lab Operations Portal</h1>
          <p style={{ fontSize: '14px', color: 'var(--ink-secondary)', marginBottom: '18px' }}>
            Central command for live orders, phlebotomist cash verification, doctor referral
            payouts, coupons, catalog pricing, and sub-admin roles.
          </p>

          <form onSubmit={handleLogin} className="form-grid">
            <div className="form-field full">
              <label htmlFor="adm-email" className="form-label">Staff Email</label>
              <input id="adm-email" type="email" className="form-input" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div className="form-field full">
              <label htmlFor="adm-pass" className="form-label">Password</label>
              <input id="adm-pass" type="password" className="form-input" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter staff password" />
            </div>
            {loginError && (
              <div className="form-field full">
                <span className="form-error">{loginError}</span>
              </div>
            )}
            <div className="form-field full">
              <button type="submit" className="btn btn-primary btn-block btn-lg" disabled={loggingIn}>
                {loggingIn ? 'Signing in...' : 'Sign In to Live Ops'}
              </button>
            </div>
          </form>

          <div className="demo-creds-box">
            Default login: <span className="mono">admin@humanhealthlabs.in</span> /{' '}
            <span className="mono">HHLAdmin@2026</span>
          </div>
        </div>
      </div>
    );
  }

  const bookings = overview?.bookings || [];
  const totalRevenue = bookings
    .filter((b) => b.status !== 'Cancelled')
    .reduce((sum, b) => sum + b.grandTotal, 0);
  const pendingPickups = bookings.filter(
    (b) => b.status !== 'Report Ready' && b.status !== 'Cancelled'
  ).length;
  const totalLeads =
    (overview?.prescriptions.length || 0) +
    (overview?.callbacks.length || 0) +
    (overview?.corporate.length || 0) +
    (overview?.consultations.length || 0);

  return (
    <div className="admin-shell">
      <header className="site-header">
        <div className="container nav-inner">
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <BrandLogo />
            <span className={`pill ${sseConnected ? 'pill-green' : 'pill-warm'}`}>
              ● {sseConnected ? 'Live Sync Active' : 'Connecting SSE...'}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <button type="button" className="btn btn-secondary btn-sm" onClick={loadOverview}>
              <RefreshCw size={14} /> <span>{loading ? '...' : 'Refresh'}</span>
            </button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={onBackToSite}>
              <ArrowLeft size={14} /> Patient Site
            </button>
            <button type="button" className="btn btn-secondary btn-sm" onClick={handleLogout}>
              <LogOut size={14} /> Logout
            </button>
          </div>
        </div>
      </header>

      <main className="container" style={{ padding: '26px 24px 60px' }}>
        {liveToast && (
          <div className="alert-box alert-success" style={{ marginBottom: '16px' }}>
            <CheckCircle2 size={18} />
            <strong>{liveToast}</strong>
          </div>
        )}

        <div className="admin-kpi-grid">
          <div className="admin-kpi-card">
            <div className="admin-kpi-label"><ClipboardList size={15} /> Total Orders</div>
            <div className="admin-kpi-val mono">{bookings.length}</div>
          </div>
          <div className="admin-kpi-card">
            <div className="admin-kpi-label"><IndianRupee size={15} /> Confirmed Revenue</div>
            <div className="admin-kpi-val mono">₹{totalRevenue.toLocaleString('en-IN')}</div>
          </div>
          <div className="admin-kpi-card">
            <div className="admin-kpi-label"><CalendarClock size={15} /> Pending Pickups</div>
            <div className="admin-kpi-val mono">{pendingPickups}</div>
          </div>
          <div className="admin-kpi-card">
            <div className="admin-kpi-label"><PhoneCall size={15} /> Rx &amp; Leads Queue</div>
            <div className="admin-kpi-val mono">{totalLeads}</div>
          </div>
        </div>

        <div className="category-pills-row" style={{ marginBottom: '20px' }}>
          <button type="button" className={`filter-pill ${activeTab === 'bookings' ? 'active' : ''}`} onClick={() => setActiveTab('bookings')}>
            Live Bookings ({bookings.length})
          </button>
          <button type="button" className={`filter-pill ${activeTab === 'phlebo' ? 'active' : ''}`} onClick={() => setActiveTab('phlebo')}>
            <Truck size={13} style={{ display: 'inline', marginRight: '5px', verticalAlign: '-2px' }} />
            Phlebotomists &amp; Cash ({overview?.phlebotomists.length || 0})
          </button>
          <button type="button" className={`filter-pill ${activeTab === 'doctors' ? 'active' : ''}`} onClick={() => setActiveTab('doctors')}>
            <Stethoscope size={13} style={{ display: 'inline', marginRight: '5px', verticalAlign: '-2px' }} />
            Doctors &amp; Payouts ({overview?.doctors.length || 0})
          </button>
          <button type="button" className={`filter-pill ${activeTab === 'catalog' ? 'active' : ''}`} onClick={() => setActiveTab('catalog')}>
            <Tag size={13} style={{ display: 'inline', marginRight: '5px', verticalAlign: '-2px' }} />
            Catalog &amp; Coupons
          </button>
          <button type="button" className={`filter-pill ${activeTab === 'slots' ? 'active' : ''}`} onClick={() => setActiveTab('slots')}>
            Slot Capacity
          </button>
          <button type="button" className={`filter-pill ${activeTab === 'prescriptions' ? 'active' : ''}`} onClick={() => setActiveTab('prescriptions')}>
            Prescriptions ({overview?.prescriptions.length || 0})
          </button>
          <button type="button" className={`filter-pill ${activeTab === 'leads' ? 'active' : ''}`} onClick={() => setActiveTab('leads')}>
            Leads CRM
          </button>
          <button type="button" className={`filter-pill ${activeTab === 'staff' ? 'active' : ''}`} onClick={() => setActiveTab('staff')}>
            <Users size={13} style={{ display: 'inline', marginRight: '5px', verticalAlign: '-2px' }} />
            Sub-Admins ({overview?.staffUsers.length || 0})
          </button>
        </div>

        {/* LIVE BOOKINGS TAB */}
        {activeTab === 'bookings' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {bookings.length === 0 ? (
              <div className="empty-catalog-box">No bookings in database yet.</div>
            ) : (
              bookings.map((b) => (
                <article key={b.bookingId} className="admin-order-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px', marginBottom: '12px' }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                        <span className="mono" style={{ fontWeight: 700, fontSize: '15px', color: 'var(--brand-deep)' }}>{b.bookingId}</span>
                        <span className={`pill ${b.status === 'Report Ready' ? 'pill-green' : 'pill-warm'}`}>{b.status}</span>
                        <span className="pill pill-neutral">
                          {b.paymentMode === 'online' ? 'Paid Online' : 'Doorstep'} • ₹{b.grandTotal.toLocaleString('en-IN')}
                        </span>
                        {b.couponCode && (
                          <span className="pill pill-green mono" style={{ fontSize: '11px' }}>
                            Coupon: {b.couponCode} (-₹{b.couponDiscount})
                          </span>
                        )}
                        {b.doctorCommission > 0 && (
                          <span className="pill pill-warm mono" style={{ fontSize: '11px' }}>
                            Doctor Comm: ₹{b.doctorCommission}
                          </span>
                        )}
                      </div>
                      <h3 style={{ fontSize: '18px', marginTop: '6px' }}>
                        {b.patientName} <span className="mono" style={{ fontSize: '13px', fontWeight: 500, color: 'var(--ink-muted)' }}>({b.phone})</span>
                      </h3>
                      <div style={{ fontSize: '13px', color: 'var(--ink-secondary)', marginTop: '3px' }}>
                        <strong>{b.dateLabel} ({b.timeSlot})</strong> • {b.serviceType === 'home' ? 'Home Pickup' : 'Centre Visit'}: {b.address}
                      </div>
                    </div>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
                      <input
                        type="text"
                        className="form-input"
                        style={{ width: '160px', padding: '7px 10px', fontSize: '13px' }}
                        placeholder="Phlebotomist name"
                        value={phlebEdits[b.bookingId] ?? b.phlebotomistName}
                        onChange={(e) => setPhlebEdits((prev) => ({ ...prev, [b.bookingId]: e.target.value }))}
                      />
                      <select
                        className="form-select"
                        style={{ width: '205px', padding: '7px 10px', fontSize: '13px', fontWeight: 600 }}
                        value={b.status}
                        aria-label={`Status for ${b.bookingId}`}
                        onChange={(e) => handleStatusChange(b.bookingId, e.target.value as ServerBookingRecord['status'], b.phlebotomistName)}
                      >
                        {STATUS_OPTIONS.map((st) => <option key={st} value={st}>{st}</option>)}
                      </select>
                      <label className="btn btn-secondary btn-sm" style={{ cursor: 'pointer' }}>
                        <Upload size={14} /> {b.hasReportPdf ? 'Replace PDF' : 'Upload Report PDF'}
                        <input type="file" accept=".pdf" style={{ display: 'none' }} onChange={(e) => handlePdfUpload(b.bookingId, e.target.files?.[0])} />
                      </label>
                    </div>
                  </div>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', paddingTop: '10px', borderTop: '1px solid var(--border-subtle)', fontSize: '13px', alignItems: 'center' }}>
                    {b.membersSummary.map((m) => (
                      <span key={m.memberName} className="pill pill-neutral">
                        <strong>{m.memberName}:</strong> {m.items.join(', ')}
                      </span>
                    ))}
                    {b.hasSamplePhoto && (
                      <a href={`/api/admin/bookings/${encodeURIComponent(b.bookingId)}/media/sample?token=${encodeURIComponent(token)}`} target="_blank" rel="noopener noreferrer" className="pill pill-green">
                        View Sample Photo
                      </a>
                    )}
                    {b.hasCashPhoto && (
                      <a href={`/api/admin/bookings/${encodeURIComponent(b.bookingId)}/media/cash?token=${encodeURIComponent(token)}`} target="_blank" rel="noopener noreferrer" className="pill pill-warm">
                        View Cash Photo
                      </a>
                    )}
                    {b.cashHandoverStatus === 'handed_over' && (
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={async () => {
                          await verifyAdminBookingCash(token, b.bookingId);
                          notify(`Cash ₹${b.cashCollected} verified for ${b.bookingId}`);
                          await loadOverview();
                        }}
                      >
                        Confirm Cash Received (₹{b.cashCollected})
                      </button>
                    )}
                    {b.cashHandoverStatus === 'verified' && (
                      <span className="pill pill-green"><ShieldCheck size={12} /> Cash ₹{b.cashCollected} Verified</span>
                    )}
                  </div>
                </article>
              ))
            )}
          </div>
        )}

        {/* PHLEBOTOMISTS & CASH TAB */}
        {activeTab === 'phlebo' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            <div className="admin-kpi-grid" style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}>
              <div className="admin-kpi-card">
                <div className="admin-kpi-label">Cash Pending Handover</div>
                <div className="admin-kpi-val mono">₹{(overview?.cashSummary.collectedPendingHandover || 0).toLocaleString('en-IN')}</div>
              </div>
              <div className="admin-kpi-card">
                <div className="admin-kpi-label">Awaiting Verification</div>
                <div className="admin-kpi-val mono" style={{ color: 'var(--accent-warm)' }}>
                  ₹{(overview?.cashSummary.awaitingVerification || 0).toLocaleString('en-IN')}
                </div>
              </div>
              <div className="admin-kpi-card">
                <div className="admin-kpi-label">Verified Received</div>
                <div className="admin-kpi-val mono" style={{ color: 'var(--brand-primary)' }}>
                  ₹{(overview?.cashSummary.verifiedCash || 0).toLocaleString('en-IN')}
                </div>
              </div>
            </div>

            <div className="faq-contact-grid">
              <div className="contact-card">
                <h3 style={{ fontSize: '19px', marginBottom: '12px' }}>Active Phlebotomists</h3>
                {(overview?.phlebotomists || []).map((p) => (
                  <div key={p.id} style={{ padding: '10px 0', borderBottom: '1px solid var(--border-subtle)', fontSize: '13.5px' }}>
                    <strong>{p.name}</strong> ({p.phone}) • <span className="mono">{p.email}</span>
                    <div style={{ color: 'var(--ink-secondary)', marginTop: '3px' }}>
                      Assigned: {p.assignedCount} • In-Hand: ₹{p.cashInHand} • Handed Over: ₹{p.cashHandedOver} • Verified: ₹{p.cashVerified}
                    </div>
                  </div>
                ))}
              </div>

              <div className="contact-card">
                <h3 style={{ fontSize: '19px', marginBottom: '12px' }}>Add New Phlebotomist</h3>
                <form
                  className="form-grid"
                  onSubmit={async (e) => {
                    e.preventDefault();
                    await createAdminPhlebotomist(token, { name: phName, phone: phPhone, email: phEmail, password: phPass, hubId: phHub });
                    setPhName(''); setPhPhone(''); setPhEmail('');
                    notify('New phlebotomist account created.');
                    await loadOverview();
                  }}
                >
                  <div className="form-field"><label className="form-label">Name</label><input className="form-input" value={phName} onChange={(e) => setPhName(e.target.value)} required /></div>
                  <div className="form-field"><label className="form-label">Phone</label><input className="form-input" value={phPhone} onChange={(e) => setPhPhone(e.target.value)} required /></div>
                  <div className="form-field"><label className="form-label">Email</label><input className="form-input" type="email" value={phEmail} onChange={(e) => setPhEmail(e.target.value)} required /></div>
                  <div className="form-field"><label className="form-label">Password</label><input className="form-input" value={phPass} onChange={(e) => setPhPass(e.target.value)} required /></div>
                  <div className="form-field full">
                    <label className="form-label">Assigned Hub</label>
                    <select className="form-select" value={phHub} onChange={(e) => setPhHub(e.target.value)}>
                      {BENGALURU_HUBS.map((h) => <option key={h.id} value={h.id}>{h.name}</option>)}
                    </select>
                  </div>
                  <div className="form-field full"><button type="submit" className="btn btn-primary btn-block"><Plus size={14} /> Add Phlebotomist</button></div>
                </form>
              </div>
            </div>

            {bookings.filter((b) => b.cashHandoverStatus === 'handed_over').length > 0 && (
              <div className="contact-card">
                <h3 style={{ fontSize: '18px', marginBottom: '10px' }}>Pending Cash Handovers to Verify</h3>
                {bookings.filter((b) => b.cashHandoverStatus === 'handed_over').map((b) => (
                  <div key={b.bookingId} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid var(--border-subtle)', flexWrap: 'wrap', gap: '8px' }}>
                    <div>
                      <strong className="mono">{b.bookingId}</strong> — {b.phlebotomistName || 'Field Staff'} collected <strong className="mono">₹{b.cashCollected}</strong>
                    </div>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={async () => {
                        await verifyAdminBookingCash(token, b.bookingId);
                        notify(`Cash verified for ${b.bookingId}`);
                        await loadOverview();
                      }}
                    >
                      Confirm Cash Received
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* DOCTORS & PAYOUTS TAB */}
        {activeTab === 'doctors' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '14px' }}>
              {(overview?.doctors || []).map((d) => (
                <div key={d.id} className="contact-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' }}>
                    <div>
                      <h3 style={{ fontSize: '18px' }}>{d.name}</h3>
                      <div style={{ fontSize: '13px', color: 'var(--ink-secondary)' }}>{d.clinicName} • <span className="mono">{d.referralCode}</span></div>
                    </div>
                    <span className="pill pill-green mono" style={{ fontSize: '11px' }}>Payable: ₹{d.payableNow}</span>
                  </div>
                  <div style={{ fontSize: '12.5px', color: 'var(--ink-muted)', margin: '8px 0' }}>
                    Rates: Pkg {d.pctPackages}% | Path {d.pctPathology}% | Scan {d.pctScans}%
                  </div>
                  <div className="mono" style={{ fontSize: '13px', marginBottom: '10px' }}>
                    Patients: {d.patientsReferred} • Orders: {d.ordersCount} • Value: ₹{d.businessValue} • Paid: ₹{d.paidTotal}
                  </div>
                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                    <input
                      type="number"
                      className="form-input mono"
                      style={{ width: '95px', padding: '6px 8px', fontSize: '12.5px' }}
                      placeholder="Amount"
                      value={payoutAmt[d.id] ?? (d.payableNow > 0 ? String(d.payableNow) : '')}
                      onChange={(e) => setPayoutAmt((prev) => ({ ...prev, [d.id]: e.target.value }))}
                    />
                    <input
                      type="text"
                      className="form-input"
                      style={{ flex: 1, minWidth: '110px', padding: '6px 8px', fontSize: '12.5px' }}
                      placeholder="UPI Ref / Note"
                      value={payoutNote[d.id] || ''}
                      onChange={(e) => setPayoutNote((prev) => ({ ...prev, [d.id]: e.target.value }))}
                    />
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={async () => {
                        const amt = Number(payoutAmt[d.id] ?? d.payableNow);
                        if (!amt || amt <= 0) return;
                        await recordAdminDoctorPayout(token, d.id, {
                          amount: amt,
                          paymentMode: 'UPI / Bank Transfer',
                          referenceNote: payoutNote[d.id] || 'Monthly payout',
                        });
                        notify(`Recorded ₹${amt} payout to ${d.name}`);
                        await loadOverview();
                      }}
                    >
                      Record Payout
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="contact-card">
              <h3 style={{ fontSize: '19px', marginBottom: '12px' }}>Add Partner Doctor</h3>
              <form
                className="form-grid"
                onSubmit={async (e) => {
                  e.preventDefault();
                  await createAdminDoctor(token, {
                    name: docName, clinicName: docClinic, phone: docPhone, city: 'Bengaluru',
                    email: docEmail, password: docPass, commissionEnabled: true,
                    pctPackages: Number(docPctPkg), pctPathology: Number(docPctPath), pctScans: Number(docPctScan),
                  });
                  setDocName(''); setDocClinic(''); setDocPhone(''); setDocEmail('');
                  notify('Partner doctor account created.');
                  await loadOverview();
                }}
              >
                <div className="form-field"><label className="form-label">Doctor Name</label><input className="form-input" value={docName} onChange={(e) => setDocName(e.target.value)} required /></div>
                <div className="form-field"><label className="form-label">Clinic / Hospital</label><input className="form-input" value={docClinic} onChange={(e) => setDocClinic(e.target.value)} required /></div>
                <div className="form-field"><label className="form-label">Phone</label><input className="form-input" value={docPhone} onChange={(e) => setDocPhone(e.target.value)} required /></div>
                <div className="form-field"><label className="form-label">Login Email</label><input className="form-input" type="email" value={docEmail} onChange={(e) => setDocEmail(e.target.value)} required /></div>
                <div className="form-field"><label className="form-label">Password</label><input className="form-input" value={docPass} onChange={(e) => setDocPass(e.target.value)} required /></div>
                <div className="form-field"><label className="form-label">Package % / Path % / Scan %</label>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <input className="form-input mono" value={docPctPkg} onChange={(e) => setDocPctPkg(e.target.value)} />
                    <input className="form-input mono" value={docPctPath} onChange={(e) => setDocPctPath(e.target.value)} />
                    <input className="form-input mono" value={docPctScan} onChange={(e) => setDocPctScan(e.target.value)} />
                  </div>
                </div>
                <div className="form-field full"><button type="submit" className="btn btn-primary"><Plus size={14} /> Add Partner Doctor</button></div>
              </form>
            </div>
          </div>
        )}

        {/* CATALOG & COUPONS TAB */}
        {activeTab === 'catalog' && (
          <div className="faq-contact-grid">
            <div className="contact-card">
              <h3 style={{ fontSize: '19px', marginBottom: '12px' }}>Promo Coupons</h3>
              {(overview?.coupons || []).map((c) => (
                <div key={c.code} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid var(--border-subtle)', fontSize: '13.5px' }}>
                  <div>
                    <strong className="mono">{c.code}</strong> —{' '}
                    {c.discount_type === 'flat' ? `₹${c.discount_value} OFF` : `${c.discount_value}% OFF`} (min ₹{c.min_order})
                  </div>
                  <button
                    type="button"
                    className={`btn btn-sm ${c.active ? 'btn-added' : 'btn-secondary'}`}
                    onClick={async () => {
                      await toggleAdminCoupon(token, c.code, !c.active);
                      await loadOverview();
                    }}
                  >
                    {c.active ? 'Active' : 'Inactive'}
                  </button>
                </div>
              ))}
              <form
                className="form-grid"
                style={{ marginTop: '14px' }}
                onSubmit={async (e) => {
                  e.preventDefault();
                  await saveAdminCoupon(token, {
                    code: cpnCode, discountType: cpnType, discountValue: Number(cpnVal), minOrder: Number(cpnMin), active: true,
                  });
                  setCpnCode('');
                  notify(`Saved coupon ${cpnCode.toUpperCase()}`);
                  await loadOverview();
                }}
              >
                <div className="form-field"><label className="form-label">Code</label><input className="form-input mono" placeholder="WELCOME150" value={cpnCode} onChange={(e) => setCpnCode(e.target.value)} required /></div>
                <div className="form-field"><label className="form-label">Type</label><select className="form-select" value={cpnType} onChange={(e) => setCpnType(e.target.value as 'flat' | 'percent')}><option value="flat">Flat ₹</option><option value="percent">Percent %</option></select></div>
                <div className="form-field"><label className="form-label">Discount Value</label><input className="form-input mono" type="number" value={cpnVal} onChange={(e) => setCpnVal(e.target.value)} required /></div>
                <div className="form-field"><label className="form-label">Min Order (₹)</label><input className="form-input mono" type="number" value={cpnMin} onChange={(e) => setCpnMin(e.target.value)} required /></div>
                <div className="form-field full"><button type="submit" className="btn btn-primary btn-block"><Plus size={14} /> Save Coupon</button></div>
              </form>
            </div>

            <div className="contact-card">
              <h3 style={{ fontSize: '19px', marginBottom: '12px' }}>Dynamic Test / Price Override</h3>
              <form
                className="form-grid"
                onSubmit={async (e) => {
                  e.preventDefault();
                  await saveAdminCatalogItem(token, {
                    itemId: catId, name: catName, category: 'Custom', itemType: catType,
                    price: Number(catPrice), mrp: Number(catMrp), tatHours: 6, fastingRequired: false, sampleType: 'Standard', active: true,
                  });
                  notify(`Saved catalog override for ${catId}`);
                  await loadOverview();
                }}
              >
                <div className="form-field"><label className="form-label">Item ID</label><input className="form-input mono" value={catId} onChange={(e) => setCatId(e.target.value)} required /></div>
                <div className="form-field"><label className="form-label">Type</label><select className="form-select" value={catType} onChange={(e) => setCatType(e.target.value as 'package' | 'test' | 'scan')}><option value="test">Blood Test</option><option value="package">Package</option><option value="scan">Imaging Scan</option></select></div>
                <div className="form-field full"><label className="form-label">Display Name</label><input className="form-input" value={catName} onChange={(e) => setCatName(e.target.value)} required /></div>
                <div className="form-field"><label className="form-label">Selling Price (₹)</label><input className="form-input mono" type="number" value={catPrice} onChange={(e) => setCatPrice(e.target.value)} required /></div>
                <div className="form-field"><label className="form-label">MRP (₹)</label><input className="form-input mono" type="number" value={catMrp} onChange={(e) => setCatMrp(e.target.value)} required /></div>
                <div className="form-field full"><button type="submit" className="btn btn-primary btn-block">Save Price Override</button></div>
              </form>
              {(overview?.catalogOverrides || []).length > 0 && (
                <div style={{ marginTop: '14px', paddingTop: '10px', borderTop: '1px solid var(--border-subtle)', fontSize: '12.5px' }}>
                  <strong>Active Overrides ({overview?.catalogOverrides.length}):</strong>
                  {overview?.catalogOverrides.map((o) => (
                    <div key={o.item_id} className="mono">{o.item_id}: {o.name} — ₹{o.price}</div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* SLOTS TAB */}
        {activeTab === 'slots' && (
          <div className="contact-card">
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginBottom: '18px' }}>
              <div><label htmlFor="adm-slot-date" className="form-label">Collection Date</label><input id="adm-slot-date" type="date" className="form-input mono" value={slotDate} onChange={(e) => setSlotDate(e.target.value)} /></div>
              <div style={{ flex: 1, minWidth: '240px' }}><label htmlFor="adm-slot-hub" className="form-label">Bengaluru Hub</label><select id="adm-slot-hub" className="form-select" value={slotHubId} onChange={(e) => setSlotHubId(e.target.value)}>{BENGALURU_HUBS.map((h) => <option key={h.id} value={h.id}>{h.name} ({h.pincode})</option>)}</select></div>
            </div>
            <div className="slots-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))' }}>
              {(overview?.slotView.slots || []).map((slot) => (
                <div key={slot.id} className="biomarker-smart-card">
                  <div style={{ fontWeight: 700, fontSize: '14.5px' }}>{slot.label}</div>
                  <div className="mono" style={{ fontSize: '13px', color: 'var(--ink-secondary)', margin: '6px 0 10px' }}>
                    Booked: <strong>{slot.bookedCount}</strong> / Capacity: <strong>{slot.capacity}</strong> ({slot.remaining} left)
                  </div>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button type="button" className="btn btn-secondary btn-sm" onClick={async () => { await updateAdminSlotCapacity(token, { dateKey: slotDate, timeSlot: slot.label, hubId: slotHubId, capacity: Math.max(slot.bookedCount, slot.capacity - 1) }); await loadOverview(); }}>-1 Slot</button>
                    <button type="button" className="btn btn-primary btn-sm" onClick={async () => { await updateAdminSlotCapacity(token, { dateKey: slotDate, timeSlot: slot.label, hubId: slotHubId, capacity: slot.capacity + 1 }); await loadOverview(); }}>+1 Slot</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* PRESCRIPTIONS TAB */}
        {activeTab === 'prescriptions' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {(overview?.prescriptions || []).length === 0 ? (
              <div className="empty-catalog-box">No prescriptions uploaded yet.</div>
            ) : (
              overview?.prescriptions.map((rx) => (
                <div key={rx.id} className="admin-order-card" style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px', alignItems: 'center' }}>
                  <div>
                    <div className="mono" style={{ fontSize: '12px', color: 'var(--ink-muted)' }}>{rx.id} • {rx.pincode} • {(rx.size_bytes / 1024).toFixed(1)} KB</div>
                    <h3 style={{ fontSize: '17px' }}>{rx.patient_name} ({rx.phone})</h3>
                    <div style={{ fontSize: '13px', color: 'var(--ink-secondary)' }}>File: {rx.original_name} {rx.notes ? `• Note: ${rx.notes}` : ''}</div>
                  </div>
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    <a href={`/api/admin/prescriptions/${encodeURIComponent(rx.id)}/file?token=${encodeURIComponent(token)}`} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm"><FileText size={14} /> View File</a>
                    <select className="form-select" style={{ width: '130px', padding: '6px 8px', fontSize: '13px' }} value={rx.status} onChange={async (e) => { await updateAdminLeadStatus(token, 'prescriptions', rx.id, e.target.value); await loadOverview(); }}>
                      <option value="New">New</option><option value="Quoted">Quoted</option><option value="Booked">Booked</option>
                    </select>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* LEADS CRM TAB */}
        {activeTab === 'leads' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '16px' }}>
            <div className="contact-card">
              <h3 style={{ fontSize: '19px', marginBottom: '12px' }}>Callbacks ({overview?.callbacks.length || 0})</h3>
              {(overview?.callbacks || []).map((cb) => (
                <div key={cb.id} style={{ padding: '10px 0', borderBottom: '1px solid var(--border-subtle)', fontSize: '13.5px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                    <strong>{cb.name} ({cb.phone})</strong>
                    <select className="form-select" style={{ width: '115px', padding: '4px 6px', fontSize: '12px' }} value={cb.status} onChange={async (e) => { await updateAdminLeadStatus(token, 'callbacks', cb.id, e.target.value); await loadOverview(); }}>
                      <option value="New">New</option><option value="Contacted">Contacted</option><option value="Resolved">Resolved</option>
                    </select>
                  </div>
                  {cb.message && <div style={{ color: 'var(--ink-secondary)', marginTop: '4px' }}>{cb.message}</div>}
                </div>
              ))}
            </div>
            <div className="contact-card">
              <h3 style={{ fontSize: '19px', marginBottom: '12px' }}>Corporate &amp; RWA Camps ({overview?.corporate.length || 0})</h3>
              {(overview?.corporate || []).map((c) => (
                <div key={c.id} style={{ padding: '10px 0', borderBottom: '1px solid var(--border-subtle)', fontSize: '13.5px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                    <strong>{c.org_name} ({c.proposal_id})</strong>
                    <select className="form-select" style={{ width: '115px', padding: '4px 6px', fontSize: '12px' }} value={c.status} onChange={async (e) => { await updateAdminLeadStatus(token, 'corporate', c.id, e.target.value); await loadOverview(); }}>
                      <option value="New">New</option><option value="Proposal Sent">Proposal Sent</option><option value="Scheduled">Scheduled</option>
                    </select>
                  </div>
                  <div style={{ color: 'var(--ink-secondary)', marginTop: '4px' }}>{c.contact_name} ({c.phone}) • {c.headcount} • {c.locality}</div>
                </div>
              ))}
            </div>
            <div className="contact-card">
              <h3 style={{ fontSize: '19px', marginBottom: '12px' }}>Report Consultations ({overview?.consultations.length || 0})</h3>
              {(overview?.consultations || []).map((con) => (
                <div key={con.id} style={{ padding: '10px 0', borderBottom: '1px solid var(--border-subtle)', fontSize: '13.5px' }}>
                  <strong>{con.booking_id} — {con.patient_name}</strong>
                  <div style={{ color: 'var(--ink-secondary)', marginTop: '2px' }}>Slot: {con.slot_label} ({con.status})</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* SUB-ADMINS TAB */}
        {activeTab === 'staff' && (
          <div className="faq-contact-grid">
            <div className="contact-card">
              <h3 style={{ fontSize: '19px', marginBottom: '12px' }}>Staff Accounts</h3>
              {(overview?.staffUsers || []).map((u) => (
                <div key={u.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--border-subtle)', fontSize: '13.5px' }}>
                  <span className="mono">{u.email}</span>
                  <span className="pill pill-green" style={{ fontSize: '11px', textTransform: 'uppercase' }}>{u.role}</span>
                </div>
              ))}
            </div>
            <div className="contact-card">
              <h3 style={{ fontSize: '19px', marginBottom: '12px' }}>Add Sub-Admin Staff</h3>
              <form
                className="form-grid"
                onSubmit={async (e) => {
                  e.preventDefault();
                  await createAdminStaffUser(token, { email: stEmail, password: stPass, role: stRole });
                  setStEmail('');
                  notify('Sub-admin staff account created.');
                  await loadOverview();
                }}
              >
                <div className="form-field full"><label className="form-label">Staff Email</label><input className="form-input" type="email" value={stEmail} onChange={(e) => setStEmail(e.target.value)} required /></div>
                <div className="form-field"><label className="form-label">Password</label><input className="form-input" value={stPass} onChange={(e) => setStPass(e.target.value)} required /></div>
                <div className="form-field"><label className="form-label">Role</label><select className="form-select" value={stRole} onChange={(e) => setStRole(e.target.value as 'admin' | 'dispatcher' | 'billing')}><option value="dispatcher">Dispatcher</option><option value="billing">Billing</option><option value="admin">Full Admin</option></select></div>
                <div className="form-field full"><button type="submit" className="btn btn-primary btn-block"><Plus size={14} /> Create Staff Account</button></div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
