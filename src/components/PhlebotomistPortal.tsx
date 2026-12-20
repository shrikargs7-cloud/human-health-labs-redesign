import React, { useCallback, useEffect, useState } from 'react';
import {
  ArrowLeft,
  Camera,
  CheckCircle2,
  IndianRupee,
  Lock,
  LogOut,
  Phone,
  Plus,
  RefreshCw,
  ShieldCheck,
  TestTube2,
  Truck,
} from 'lucide-react';
import {
  fetchPhleboAssignments,
  phleboAddOnSpotItem,
  phleboClaimBooking,
  phleboCollectCash,
  phleboHandoverCash,
  phleboLogin,
  phleboUpdateStatus,
  phleboUploadSamplePhoto,
  ServerBookingRecord,
} from '../services/api';
import { BrandLogo } from './BrandLogo';

interface PhlebotomistPortalProps {
  onBackToSite: () => void;
}

const TOKEN_KEY = 'hhl_phlebo_token_v1';
const PROFILE_KEY = 'hhl_phlebo_profile_v1';

interface PhleboProfile {
  id: string;
  name: string;
  phone: string;
  email: string;
  hubId: string;
}

export const PhlebotomistPortal: React.FC<PhlebotomistPortalProps> = ({ onBackToSite }) => {
  const [token, setToken] = useState(() => sessionStorage.getItem(TOKEN_KEY) || '');
  const [profile, setProfile] = useState<PhleboProfile | null>(() => {
    try {
      const saved = sessionStorage.getItem(PROFILE_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [email, setEmail] = useState('phlebo@humanhealthlabs.in');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  const [bookings, setBookings] = useState<ServerBookingRecord[]>([]);
  const [cashSummary, setCashSummary] = useState({ cashInHand: 0, handedOver: 0, verified: 0 });
  const [quickCatalog, setQuickCatalog] = useState<Array<{ id: string; name: string; price: number; type: string }>>([]);
  const [toast, setToast] = useState('');
  const [loading, setLoading] = useState(false);
  const [selectedAddItem, setSelectedAddItem] = useState<Record<string, string>>({});
  const [cashInputs, setCashInputs] = useState<Record<string, string>>({});
  const [cashFiles, setCashFiles] = useState<Record<string, File | undefined>>({});

  const loadData = useCallback(async () => {
    if (!token || !profile) return;
    setLoading(true);
    try {
      const res = await fetchPhleboAssignments(token, profile.hubId);
      setBookings(res.bookings);
      setCashSummary(res.cashSummary);
      setQuickCatalog(res.catalogQuickAdd);
    } catch (err) {
      const msg = (err as Error).message.toLowerCase();
      if (msg.includes('session') || msg.includes('auth')) {
        sessionStorage.removeItem(TOKEN_KEY);
        sessionStorage.removeItem(PROFILE_KEY);
        setToken('');
        setProfile(null);
      }
    } finally {
      setLoading(false);
    }
  }, [token, profile]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 4000);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setLoggingIn(true);
    try {
      const res = await phleboLogin(email, password);
      sessionStorage.setItem(TOKEN_KEY, res.token);
      sessionStorage.setItem(PROFILE_KEY, JSON.stringify(res.phlebo));
      setToken(res.token);
      setProfile(res.phlebo);
    } catch (err) {
      setLoginError((err as Error).message);
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(PROFILE_KEY);
    setToken('');
    setProfile(null);
  };

  if (!token || !profile) {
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
            <span>Field Collection App</span>
          </div>
          <h1 style={{ fontSize: '25px', marginBottom: '8px' }}>Phlebotomist Login</h1>
          <p style={{ fontSize: '14px', color: 'var(--ink-secondary)', marginBottom: '18px' }}>
            Mobile-first doorstep portal for assigned home pickups, sample photo proof, on-the-spot
            tests, and cash collection handover.
          </p>

          <form onSubmit={handleLogin} className="form-grid">
            <div className="form-field full">
              <label htmlFor="phl-email" className="form-label">Email</label>
              <input id="phl-email" type="email" className="form-input" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div className="form-field full">
              <label htmlFor="phl-pass" className="form-label">Password</label>
              <input id="phl-pass" type="password" className="form-input" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter password" />
            </div>
            {loginError && (
              <div className="form-field full">
                <span className="form-error">{loginError}</span>
              </div>
            )}
            <div className="form-field full">
              <button type="submit" className="btn btn-primary btn-block btn-lg" disabled={loggingIn}>
                {loggingIn ? 'Signing in...' : 'Open Field Visits'}
              </button>
            </div>
          </form>

          <div className="demo-creds-box">
            Demo login: <span className="mono">phlebo@humanhealthlabs.in</span> /{' '}
            <span className="mono">HHLPhlebo@2026</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="phlebo-shell">
      <header className="site-header">
        <div className="container nav-inner" style={{ maxWidth: '720px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <BrandLogo />
            <span className="pill pill-green" style={{ fontSize: '11px' }}>Field App</span>
          </div>
          <div style={{ display: 'flex', gap: '6px' }}>
            <button type="button" className="btn btn-secondary btn-sm" onClick={loadData} aria-label="Refresh">
              <RefreshCw size={14} />
            </button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={handleLogout} aria-label="Logout">
              <LogOut size={14} />
            </button>
          </div>
        </div>
      </header>

      <main className="phlebo-container">
        <div style={{ marginBottom: '14px' }}>
          <div style={{ fontWeight: 700, fontSize: '18px', color: 'var(--brand-deep)' }}>
            Hi, {profile.name}
          </div>
          <div style={{ fontSize: '12.5px', color: 'var(--ink-muted)' }}>
            Assigned Hub: {profile.hubId} • {bookings.length} active home visit(s)
          </div>
        </div>

        <div className="phlebo-cash-grid">
          <div className="phlebo-cash-tile">
            <span>Cash in Hand</span>
            <strong className="mono">₹{cashSummary.cashInHand.toLocaleString('en-IN')}</strong>
          </div>
          <div className="phlebo-cash-tile">
            <span>Handed Over</span>
            <strong className="mono">₹{cashSummary.handedOver.toLocaleString('en-IN')}</strong>
          </div>
          <div className="phlebo-cash-tile">
            <span>Lab Verified</span>
            <strong className="mono" style={{ color: 'var(--brand-primary)' }}>
              ₹{cashSummary.verified.toLocaleString('en-IN')}
            </strong>
          </div>
        </div>

        {toast && (
          <div className="alert-box alert-success" style={{ marginBottom: '14px' }}>
            <CheckCircle2 size={18} />
            <strong>{toast}</strong>
          </div>
        )}

        {loading && bookings.length === 0 ? (
          <div className="empty-catalog-box">Loading visits…</div>
        ) : bookings.length === 0 ? (
          <div className="empty-catalog-box">No home collection orders waiting right now.</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {bookings.map((b) => {
              const isMine = b.phlebotomistId === profile.id;
              const isCashDue = b.paymentMode === 'doorstep' && b.cashHandoverStatus === 'none';

              return (
                <article key={b.bookingId} className="phlebo-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px', flexWrap: 'wrap' }}>
                    <div>
                      <span className="mono" style={{ fontWeight: 700, color: 'var(--brand-deep)', fontSize: '14px' }}>
                        {b.bookingId}
                      </span>{' '}
                      <span className={`pill ${b.status === 'Report Ready' ? 'pill-green' : 'pill-warm'}`} style={{ fontSize: '11px' }}>
                        {b.status}
                      </span>
                      <h2 style={{ fontSize: '19px', marginTop: '4px' }}>{b.patientName}</h2>
                      <div style={{ fontSize: '13px', color: 'var(--ink-secondary)', marginTop: '2px' }}>
                        {b.dateLabel} • {b.timeSlot}
                      </div>
                      <div style={{ fontSize: '13px', color: 'var(--ink-primary)', marginTop: '4px', fontWeight: 500 }}>
                        {b.address}
                      </div>
                    </div>

                    <a
                      href={`tel:${b.phone.replace(/\s+/g, '')}`}
                      className="btn btn-primary btn-sm"
                    >
                      <Phone size={14} /> Call
                    </a>
                  </div>

                  <div style={{ marginTop: '10px', padding: '10px', borderRadius: '10px', backgroundColor: 'var(--bg-canvas)', fontSize: '12.5px' }}>
                    <div style={{ fontWeight: 700, marginBottom: '4px' }}>
                      Tests ({b.items.length}) • Total{' '}
                      <span className="mono">₹{b.grandTotal.toLocaleString('en-IN')}</span> (
                      {b.paymentMode === 'online' ? 'Paid Online' : 'Collect Cash/UPI'})
                    </div>
                    {b.items.map((it, idx) => (
                      <div key={`${it.id}-${idx}`} style={{ color: 'var(--ink-secondary)' }}>
                        • {it.name} ({it.memberName}) — ₹{it.price}
                      </div>
                    ))}
                  </div>

                  {/* Quick Claim & Status Action Buttons */}
                  <div className="phlebo-actions-grid">
                    {!isMine && (
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={async () => {
                          await phleboClaimBooking(token, b.bookingId);
                          showToast(`Claimed visit ${b.bookingId}`);
                          await loadData();
                        }}
                      >
                        <Truck size={14} /> Claim Visit
                      </button>
                    )}

                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={async () => {
                        await phleboUpdateStatus(token, b.bookingId, 'Phlebotomist Dispatched');
                        showToast(`${b.bookingId} marked On the Way`);
                        await loadData();
                      }}
                    >
                      <Truck size={14} /> On the Way
                    </button>

                    <label className="btn btn-secondary btn-sm" style={{ cursor: 'pointer' }}>
                      <Camera size={14} /> {b.hasSamplePhoto ? 'Retake Sample Photo' : 'Sample Photo Proof'}
                      <input
                        type="file"
                        accept="image/*"
                        capture="environment"
                        style={{ display: 'none' }}
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          await phleboUploadSamplePhoto(token, b.bookingId, file);
                          showToast(`Sample photo saved for ${b.bookingId}`);
                          await loadData();
                        }}
                      />
                    </label>

                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={async () => {
                        await phleboUpdateStatus(token, b.bookingId, 'Lab Processing');
                        showToast(`${b.bookingId} dropped at Lab`);
                        await loadData();
                      }}
                    >
                      <TestTube2 size={14} /> Drop at Lab
                    </button>
                  </div>

                  {b.hasSamplePhoto && (
                    <div className="pill pill-green" style={{ marginTop: '8px', fontSize: '11px' }}>
                      <ShieldCheck size={12} /> Sample proof uploaded: {b.samplePhotoName}
                    </div>
                  )}

                  {/* Add On-The-Spot Test */}
                  <div style={{ marginTop: '10px', display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                    <select
                      className="form-select"
                      style={{ flex: 1, minWidth: '170px', padding: '7px 8px', fontSize: '12.5px' }}
                      value={selectedAddItem[b.bookingId] || quickCatalog[0]?.id || 'test-cbc'}
                      onChange={(e) =>
                        setSelectedAddItem((prev) => ({ ...prev, [b.bookingId]: e.target.value }))
                      }
                    >
                      {quickCatalog.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name} — ₹{c.price}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={async () => {
                        const itemId =
                          selectedAddItem[b.bookingId] || quickCatalog[0]?.id || 'test-cbc';
                        await phleboAddOnSpotItem(token, b.bookingId, itemId, b.patientName);
                        showToast(`Added extra test to ${b.bookingId}`);
                        await loadData();
                      }}
                    >
                      <Plus size={14} /> Add Test
                    </button>
                  </div>

                  {/* Cash Collection & Handover Block */}
                  <div className="phlebo-cash-box">
                    {isCashDue ? (
                      <>
                        <div style={{ fontSize: '12.5px', fontWeight: 700, marginBottom: '6px' }}>
                          <IndianRupee size={13} style={{ display: 'inline', verticalAlign: '-2px' }} /> Cash Collection Due (₹{b.grandTotal.toLocaleString('en-IN')})
                        </div>
                        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center' }}>
                          <input
                            type="number"
                            className="form-input mono"
                            style={{ width: '110px', padding: '6px 8px', fontSize: '13px' }}
                            value={cashInputs[b.bookingId] ?? String(b.grandTotal)}
                            onChange={(e) =>
                              setCashInputs((prev) => ({ ...prev, [b.bookingId]: e.target.value }))
                            }
                          />
                          <label className="btn btn-secondary btn-sm" style={{ cursor: 'pointer' }}>
                            <Camera size={13} /> {cashFiles[b.bookingId] ? 'Photo Ready' : 'Cash Photo'}
                            <input
                              type="file"
                              accept="image/*"
                              capture="environment"
                              style={{ display: 'none' }}
                              onChange={(e) =>
                                setCashFiles((prev) => ({
                                  ...prev,
                                  [b.bookingId]: e.target.files?.[0],
                                }))
                              }
                            />
                          </label>
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            onClick={async () => {
                              const amt = Number(cashInputs[b.bookingId] ?? b.grandTotal);
                              await phleboCollectCash(
                                token,
                                b.bookingId,
                                amt,
                                cashFiles[b.bookingId]
                              );
                              showToast(`Marked ₹${amt} cash collected`);
                              await loadData();
                            }}
                          >
                            Mark Cash Collected
                          </button>
                        </div>
                      </>
                    ) : b.cashHandoverStatus === 'collected' ? (
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                        <span style={{ fontSize: '13px', fontWeight: 600 }}>
                          Cash Collected: <strong className="mono">₹{b.cashCollected}</strong> (Pending Handover)
                        </span>
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={async () => {
                            await phleboHandoverCash(token, b.bookingId);
                            showToast(`Cash handover submitted for ${b.bookingId}`);
                            await loadData();
                          }}
                        >
                          Hand Over to Lab
                        </button>
                      </div>
                    ) : b.cashHandoverStatus === 'handed_over' ? (
                      <div className="pill pill-warm">
                        Cash ₹{b.cashCollected} Handed Over — Awaiting Admin Verification
                      </div>
                    ) : b.cashHandoverStatus === 'verified' ? (
                      <div className="pill pill-green">
                        <CheckCircle2 size={13} /> Cash ₹{b.cashCollected} Verified by Lab Admin
                      </div>
                    ) : (
                      <div style={{ fontSize: '12.5px', color: 'var(--brand-primary)', fontWeight: 600 }}>
                        Online Prepaid — No cash collection needed
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
};
