import React, { useCallback, useEffect, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Copy,
  IndianRupee,
  Lock,
  LogOut,
  Plus,
  RefreshCw,
  Stethoscope,
  Users,
} from 'lucide-react';
import {
  createDoctorReferral,
  doctorLogin,
  DoctorSummary,
  fetchDoctorDashboard,
  ServerBookingRecord,
} from '../services/api';
import { BrandLogo } from './BrandLogo';

interface DoctorPortalProps {
  onBackToSite: () => void;
}

const TOKEN_KEY = 'hhl_doctor_token_v1';

export const DoctorPortal: React.FC<DoctorPortalProps> = ({ onBackToSite }) => {
  const [token, setToken] = useState(() => sessionStorage.getItem(TOKEN_KEY) || '');
  const [email, setEmail] = useState('dr.sharma@cityclinic.in');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  const [range, setRange] = useState<'today' | '7d' | '30d' | 'all'>('all');
  const [doctor, setDoctor] = useState<DoctorSummary | null>(null);
  const [orders, setOrders] = useState<ServerBookingRecord[]>([]);
  const [catalogOptions, setCatalogOptions] = useState<Array<{ id: string; name: string; price: number; type: string }>>([]);
  const [copied, setCopied] = useState(false);
  const [toast, setToast] = useState('');

  const [refPatient, setRefPatient] = useState('');
  const [refPhone, setRefPhone] = useState('');
  const [refAddress, setRefAddress] = useState('');
  const [refPincode, setRefPincode] = useState('560038');
  const [refItemId, setRefItemId] = useState('pkg-full-body-84');

  const loadDashboard = useCallback(async () => {
    if (!token) return;
    try {
      const res = await fetchDoctorDashboard(token, range);
      setDoctor(res.doctor);
      setOrders(res.referredOrders);
      setCatalogOptions(res.catalogOptions);
    } catch (err) {
      const msg = (err as Error).message.toLowerCase();
      if (msg.includes('session') || msg.includes('auth')) {
        sessionStorage.removeItem(TOKEN_KEY);
        setToken('');
      }
    }
  }, [token, range]);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setLoggingIn(true);
    try {
      const res = await doctorLogin(email, password);
      sessionStorage.setItem(TOKEN_KEY, res.token);
      setToken(res.token);
    } catch (err) {
      setLoginError((err as Error).message);
    } finally {
      setLoggingIn(false);
    }
  };

  const handleCreateReferral = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!refPatient.trim() || refPhone.replace(/\D/g, '').length < 10 || !refAddress.trim()) return;
    const res = await createDoctorReferral(token, {
      patientName: refPatient.trim(),
      phone: refPhone.trim(),
      address: refAddress.trim(),
      pincode: refPincode.trim(),
      itemId: refItemId,
    });
    setToast(`Referral ${res.booking.bookingId} booked for ${res.booking.patientName}!`);
    setRefPatient('');
    setRefPhone('');
    setRefAddress('');
    await loadDashboard();
    setTimeout(() => setToast(''), 5000);
  };

  if (!token) {
    return (
      <div className="admin-login-shell">
        <div className="admin-login-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <BrandLogo />
            <button type="button" className="btn btn-ghost btn-sm" onClick={onBackToSite}>
              <ArrowLeft size={14} /> Home
            </button>
          </div>
          <div className="eyebrow">
            <Lock size={13} />
            <span>Partner Physician Network</span>
          </div>
          <h1 style={{ fontSize: '25px', marginBottom: '8px' }}>Doctor Referral Portal</h1>
          <p style={{ fontSize: '14px', color: 'var(--ink-secondary)', marginBottom: '18px' }}>
            Refer patients directly, track lab reports, and monitor category-wise commissions and
            payouts transparently.
          </p>

          <form onSubmit={handleLogin} className="form-grid">
            <div className="form-field full">
              <label htmlFor="doc-email" className="form-label">Doctor Email</label>
              <input id="doc-email" type="email" className="form-input" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div className="form-field full">
              <label htmlFor="doc-pass" className="form-label">Password</label>
              <input id="doc-pass" type="password" className="form-input" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter password" />
            </div>
            {loginError && (
              <div className="form-field full">
                <span className="form-error">{loginError}</span>
              </div>
            )}
            <div className="form-field full">
              <button type="submit" className="btn btn-primary btn-block btn-lg" disabled={loggingIn}>
                {loggingIn ? 'Signing in...' : 'Sign In to Doctor Portal'}
              </button>
            </div>
          </form>

          <div className="demo-creds-box">
            Demo login: <span className="mono">dr.sharma@cityclinic.in</span> /{' '}
            <span className="mono">HHLDoctor@2026</span>
          </div>
        </div>
      </div>
    );
  }

  const referralLink = doctor ? `${window.location.origin}/?ref=${doctor.referralCode}` : '';

  return (
    <div className="admin-shell">
      <header className="site-header">
        <div className="container nav-inner">
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <BrandLogo />
            <span className="pill pill-green">
              <Stethoscope size={13} /> Doctor Portal
            </span>
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button type="button" className="btn btn-secondary btn-sm" onClick={loadDashboard}>
              <RefreshCw size={14} /> Refresh
            </button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={onBackToSite}>
              <ArrowLeft size={14} /> Patient Site
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                sessionStorage.removeItem(TOKEN_KEY);
                setToken('');
              }}
            >
              <LogOut size={14} /> Logout
            </button>
          </div>
        </div>
      </header>

      <main className="container" style={{ padding: '28px 24px 60px' }}>
        {doctor && (
          <>
            <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '14px', marginBottom: '20px', alignItems: 'center' }}>
              <div>
                <h1 style={{ fontSize: '26px', color: 'var(--brand-deep)' }}>{doctor.name}</h1>
                <div style={{ fontSize: '14px', color: 'var(--ink-secondary)' }}>
                  {doctor.clinicName} • Rates: Packages {doctor.pctPackages}% | Pathology{' '}
                  {doctor.pctPathology}% | Scans {doctor.pctScans}%
                </div>
              </div>

              <div className="category-pills-row">
                {(['today', '7d', '30d', 'all'] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    className={`filter-pill ${range === r ? 'active' : ''}`}
                    onClick={() => setRange(r)}
                  >
                    {r === 'today' ? 'Today' : r === '7d' ? '7 Days' : r === '30d' ? '30 Days' : 'All Time'}
                  </button>
                ))}
              </div>
            </div>

            {toast && (
              <div className="alert-box alert-success" style={{ marginBottom: '16px' }}>
                <CheckCircle2 size={18} />
                <strong>{toast}</strong>
              </div>
            )}

            <div className="admin-kpi-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))' }}>
              <div className="admin-kpi-card">
                <div className="admin-kpi-label"><Users size={14} /> Patients Referred</div>
                <div className="admin-kpi-val mono">{doctor.patientsReferred}</div>
              </div>
              <div className="admin-kpi-card">
                <div className="admin-kpi-label">Orders</div>
                <div className="admin-kpi-val mono">{doctor.ordersCount}</div>
              </div>
              <div className="admin-kpi-card">
                <div className="admin-kpi-label"><IndianRupee size={14} /> Business Value</div>
                <div className="admin-kpi-val mono">₹{doctor.businessValue.toLocaleString('en-IN')}</div>
              </div>
              <div className="admin-kpi-card">
                <div className="admin-kpi-label">Paid Total</div>
                <div className="admin-kpi-val mono">₹{doctor.paidTotal.toLocaleString('en-IN')}</div>
              </div>
              <div className="admin-kpi-card" style={{ borderColor: 'var(--brand-primary)' }}>
                <div className="admin-kpi-label" style={{ color: 'var(--brand-primary)' }}>Payable Now</div>
                <div className="admin-kpi-val mono" style={{ color: 'var(--brand-primary)' }}>
                  ₹{doctor.payableNow.toLocaleString('en-IN')}
                </div>
              </div>
            </div>

            <div className="contact-card" style={{ marginBottom: '20px', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--ink-muted)', textTransform: 'uppercase' }}>
                  Your Referral Code &amp; Direct Link
                </div>
                <div className="mono" style={{ fontSize: '16px', fontWeight: 700, color: 'var(--brand-deep)', marginTop: '4px' }}>
                  {doctor.referralCode} — {referralLink}
                </div>
              </div>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  void navigator.clipboard?.writeText(referralLink);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 2000);
                }}
              >
                <Copy size={14} /> {copied ? 'Copied!' : 'Copy Referral Link'}
              </button>
            </div>

            <div className="faq-contact-grid">
              <div className="contact-card">
                <h2 style={{ fontSize: '20px', marginBottom: '12px' }}>Refer a Patient Now</h2>
                <form onSubmit={handleCreateReferral} className="form-grid">
                  <div className="form-field">
                    <label htmlFor="ref-name" className="form-label">Patient Name *</label>
                    <input id="ref-name" className="form-input" value={refPatient} onChange={(e) => setRefPatient(e.target.value)} placeholder="Patient full name" />
                  </div>
                  <div className="form-field">
                    <label htmlFor="ref-phone" className="form-label">Mobile Number *</label>
                    <input id="ref-phone" className="form-input" value={refPhone} onChange={(e) => setRefPhone(e.target.value)} placeholder="10-digit number" />
                  </div>
                  <div className="form-field full">
                    <label htmlFor="ref-addr" className="form-label">Address &amp; Landmark *</label>
                    <input id="ref-addr" className="form-input" value={refAddress} onChange={(e) => setRefAddress(e.target.value)} placeholder="Flat, Street, Locality" />
                  </div>
                  <div className="form-field">
                    <label htmlFor="ref-pin" className="form-label">Pincode</label>
                    <input id="ref-pin" className="form-input mono" maxLength={6} value={refPincode} onChange={(e) => setRefPincode(e.target.value.replace(/\D/g, '').slice(0, 6))} />
                  </div>
                  <div className="form-field">
                    <label htmlFor="ref-item" className="form-label">Test / Package / Scan</label>
                    <select id="ref-item" className="form-select" value={refItemId} onChange={(e) => setRefItemId(e.target.value)}>
                      {catalogOptions.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name} (₹{c.price})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-field full">
                    <button type="submit" className="btn btn-primary btn-block">
                      <Plus size={15} /> Book Referred Patient Visit
                    </button>
                  </div>
                </form>
              </div>

              <div className="contact-card">
                <h2 style={{ fontSize: '20px', marginBottom: '12px' }}>
                  Referred Patients ({orders.length})
                </h2>
                {orders.length === 0 ? (
                  <p style={{ color: 'var(--ink-secondary)', fontSize: '14px' }}>
                    No referred orders yet. Share code <strong className="mono">{doctor.referralCode}</strong> or book above.
                  </p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {orders.map((o) => (
                      <div key={o.bookingId} style={{ padding: '10px 12px', borderRadius: '10px', backgroundColor: 'var(--bg-canvas)', border: '1px solid var(--border-subtle)', fontSize: '13px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '6px' }}>
                          <strong className="mono">{o.bookingId} — {o.patientName}</strong>
                          <span className={`pill ${o.status === 'Report Ready' ? 'pill-green' : 'pill-warm'}`} style={{ fontSize: '10.5px' }}>
                            {o.status}
                          </span>
                        </div>
                        <div style={{ color: 'var(--ink-secondary)', marginTop: '3px' }}>
                          {o.items.map((i) => i.name).join(', ')}
                        </div>
                        <div className="mono" style={{ color: 'var(--brand-primary)', fontWeight: 700, marginTop: '3px' }}>
                          Order ₹{o.grandTotal} • Your Commission: ₹{o.doctorCommission}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {doctor.payouts.length > 0 && (
                  <div style={{ marginTop: '16px', paddingTop: '12px', borderTop: '1px solid var(--border-subtle)' }}>
                    <h3 style={{ fontSize: '15px', marginBottom: '8px' }}>Payout History</h3>
                    {doctor.payouts.map((p) => (
                      <div key={p.id} style={{ fontSize: '12.5px', display: 'flex', justifyContent: 'space-between', padding: '4px 0' }}>
                        <span>{p.payment_mode} {p.reference_note ? `(${p.reference_note})` : ''}</span>
                        <strong className="mono" style={{ color: 'var(--brand-primary)' }}>₹{p.amount}</strong>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
};
