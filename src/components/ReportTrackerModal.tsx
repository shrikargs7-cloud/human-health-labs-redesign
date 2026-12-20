import React, { useEffect, useState } from 'react';
import {
  CalendarClock,
  Check,
  CheckCircle2,
  Clock,
  Download,
  FileSearch,
  Printer,
  Search,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { DEMO_REPORTS, DemoReportRecord } from '../data/catalog';
import { SMART_REPORT_DETAILS, SmartBiomarker } from '../data/clinicalExtras';
import {
  fetchLiveBookingStatus,
  ServerBookingRecord,
  submitConsultationApi,
  subscribePublicEvents,
} from '../services/api';
import { PrintablePayload } from './PrintableSheet';

interface ReportTrackerModalProps {
  isOpen: boolean;
  initialBookingId?: string;
  onClose: () => void;
  onExplainWithAi: (question: string) => void;
  onPrintReport: (payload: PrintablePayload) => void;
}

const CONSULT_SLOTS = ['Today, 4:00 PM', 'Today, 6:00 PM', 'Tomorrow, 10:00 AM'];

const BiomarkerSparkline: React.FC<{ history: SmartBiomarker['history'] }> = ({ history }) => {
  const vals = history.map((h) => h.value);
  const min = Math.min(...vals);
  const max = Math.max(...vals);
  const span = max - min || 1;
  const pts = history
    .map((pt, i) => {
      const x = 6 + i * 32;
      const y = 24 - ((pt.value - min) / span) * 18;
      return `${x},${y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <svg width="78" height="30" viewBox="0 0 78 30" aria-label="3-visit trend">
      <polyline
        fill="none"
        stroke="#145a32"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={pts}
      />
      {history.map((pt, i) => {
        const x = 6 + i * 32;
        const y = 24 - ((pt.value - min) / span) * 18;
        return <circle key={pt.label} cx={x} cy={y} r="2.8" fill="#145a32" />;
      })}
    </svg>
  );
};

export const ReportTrackerModal: React.FC<ReportTrackerModalProps> = ({
  isOpen,
  initialBookingId,
  onClose,
  onExplainWithAi,
  onPrintReport,
}) => {
  const { sessionBookings } = useCart();
  const [queryId, setQueryId] = useState(initialBookingId || 'HHL-2026-4821');
  const [searchedId, setSearchedId] = useState(initialBookingId || 'HHL-2026-4821');
  const [liveBooking, setLiveBooking] = useState<ServerBookingRecord | null>(null);
  const [phoneLast4, setPhoneLast4] = useState('');
  const [consultOpen, setConsultOpen] = useState(false);
  const [consultSlot, setConsultSlot] = useState(CONSULT_SLOTS[0]);
  const [consultConfirmed, setConsultConfirmed] = useState(false);

  useEffect(() => {
    if (initialBookingId) {
      setQueryId(initialBookingId);
      setSearchedId(initialBookingId);
      setConsultConfirmed(false);
      setConsultOpen(false);
    }
  }, [initialBookingId]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  const normalizedKey = searchedId.trim().toUpperCase();

  useEffect(() => {
    if (!isOpen || !normalizedKey) return;
    if (DEMO_REPORTS[normalizedKey]) {
      setLiveBooking(null);
      return;
    }
    let active = true;
    fetchLiveBookingStatus(normalizedKey)
      .then((res) => {
        if (active) setLiveBooking(res.booking);
      })
      .catch(() => {
        if (active) setLiveBooking(null);
      });

    const unsub = subscribePublicEvents({
      onBookingStatusUpdated: (payload) => {
        if (payload.bookingId === normalizedKey) {
          setLiveBooking(payload.booking);
        }
      },
    });

    return () => {
      active = false;
      unsub();
    };
  }, [isOpen, normalizedKey]);

  if (!isOpen) return null;

  const liveAsDemo: DemoReportRecord | undefined = liveBooking
    ? {
        bookingId: liveBooking.bookingId,
        patientName: liveBooking.patientName,
        bookedDate: `${liveBooking.dateLabel}, ${liveBooking.timeSlot}`,
        locality:
          liveBooking.serviceType === 'home'
            ? `Home Collection (${liveBooking.pincode})`
            : liveBooking.hubName,
        items: liveBooking.items.map((i) => i.name),
        status:
          liveBooking.status === 'Report Ready'
            ? 'Report Ready'
            : liveBooking.status === 'Lab Processing'
              ? 'Lab Processing'
              : 'Sample Collected',
        steps: liveBooking.steps,
      }
    : undefined;

  const record = liveAsDemo || sessionBookings[normalizedKey];
  const smartDetail = SMART_REPORT_DETAILS[normalizedKey];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchedId(queryId);
    setConsultConfirmed(false);
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tracker-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-panel" style={{ maxWidth: '780px' }}>
        <div className="modal-header">
          <div>
            <div className="eyebrow" style={{ marginBottom: '4px' }}>
              <FileSearch size={13} />
              <span>Smart Sample &amp; Report Viewer</span>
            </div>
            <h2 id="tracker-modal-title" className="modal-title">
              Track Sample Status &amp; Smart Report
            </h2>
          </div>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            aria-label="Close report tracker"
          >
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          <form onSubmit={handleSubmit} className="hero-search-row" style={{ marginBottom: '12px' }}>
            <div className="search-input-wrap">
              <Search size={16} className="search-input-icon" />
              <input
                type="text"
                className="search-input mono"
                value={queryId}
                onChange={(e) => setQueryId(e.target.value)}
                placeholder="Enter Booking ID (e.g. HHL-2026-4821)"
                aria-label="Booking ID"
              />
            </div>
            <button type="submit" className="btn btn-primary">
              Check Status
            </button>
          </form>

          <div className="quick-tags" style={{ marginBottom: '18px' }}>
            <span className="quick-tags-label">Try sample IDs:</span>
            {Object.keys(sessionBookings).map((id) => (
              <button
                key={id}
                type="button"
                className="quick-tag-btn mono"
                onClick={() => {
                  setQueryId(id);
                  setSearchedId(id);
                  setConsultConfirmed(false);
                  setConsultOpen(false);
                }}
              >
                {id}
              </button>
            ))}
          </div>

          {!record ? (
            <div className="empty-catalog-box" style={{ padding: '24px' }}>
              <h3 style={{ fontSize: '18px', marginBottom: '6px' }}>Booking ID Not Found</h3>
              <p style={{ fontSize: '13.5px', color: 'var(--ink-secondary)' }}>
                No record matched <strong className="mono">{normalizedKey || '—'}</strong>. Try{' '}
                <strong className="mono">HHL-2026-4821</strong> or{' '}
                <strong className="mono">HHL-2026-4990</strong>.
              </p>
            </div>
          ) : (
            <div
              style={{
                backgroundColor: 'var(--bg-canvas)',
                border: '1px solid var(--border-subtle)',
                borderRadius: '16px',
                padding: '18px',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
                <div>
                  <div className="mono" style={{ fontSize: '12px', color: 'var(--ink-muted)' }}>
                    {record.bookingId} • {record.bookedDate}
                    {smartDetail ? ` • ${smartDetail.ageGender} • ${smartDetail.nablId}` : ''}
                  </div>
                  <h3 style={{ fontSize: '19px', marginTop: '3px' }}>{record.patientName}</h3>
                  <div style={{ fontSize: '13px', color: 'var(--ink-secondary)', marginTop: '2px' }}>
                    {record.locality} • {record.items.join(', ')}
                  </div>
                </div>
                <span className={`pill ${record.status === 'Report Ready' ? 'pill-green' : 'pill-warm'}`}>
                  {record.status === 'Report Ready' ? <ShieldCheck size={13} /> : <Clock size={13} />}
                  {liveBooking ? liveBooking.status : record.status}
                </span>
              </div>

              <div className="timeline">
                {record.steps.map((step) => (
                  <div key={step.title} className="timeline-step">
                    <div className={`timeline-dot ${step.state}`}>
                      {step.state === 'done' ? <Check size={13} /> : step.state === 'current' ? '•' : ''}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap' }}>
                        <strong style={{ fontSize: '14px' }}>{step.title}</strong>
                        <span className="mono" style={{ fontSize: '11.5px', color: 'var(--ink-muted)' }}>
                          {step.time}
                        </span>
                      </div>
                      <div style={{ fontSize: '13px', color: 'var(--ink-secondary)', marginTop: '2px' }}>
                        {step.detail}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {liveBooking?.hasReportPdf && (
                <div
                  style={{
                    marginTop: '16px',
                    padding: '14px',
                    backgroundColor: '#ffffff',
                    border: '1px solid var(--brand-primary)',
                    borderRadius: '12px',
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: '10px',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '14px', color: 'var(--brand-deep)' }}>
                      Signed Diagnostic Report PDF Ready
                    </div>
                    <div style={{ fontSize: '12px', color: 'var(--ink-muted)' }}>
                      Enter last 4 digits of registered phone ({liveBooking.phone}) to download
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    <input
                      type="text"
                      maxLength={4}
                      className="form-input mono"
                      style={{ width: '90px', padding: '7px 10px' }}
                      placeholder="Last 4"
                      value={phoneLast4}
                      onChange={(e) => setPhoneLast4(e.target.value.replace(/\D/g, '').slice(0, 4))}
                    />
                    <a
                      href={`/api/bookings/${encodeURIComponent(liveBooking.bookingId)}/report-pdf?phoneLast4=${encodeURIComponent(phoneLast4)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-primary btn-sm"
                    >
                      <Download size={14} />
                      <span>Download PDF</span>
                    </a>
                  </div>
                </div>
              )}

              {smartDetail && (
                <div style={{ marginTop: '20px', paddingTop: '16px', borderTop: '1px solid var(--border-subtle)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '12px' }}>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '15px', color: 'var(--brand-deep)' }}>
                        Smart Biomarker Trends &amp; Reference Ranges
                      </div>
                      <div style={{ fontSize: '12px', color: 'var(--ink-muted)' }}>
                        Signed by {smartDetail.signedBy}
                      </div>
                    </div>

                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() =>
                        onPrintReport({
                          kind: 'report',
                          record,
                          detail: smartDetail,
                        })
                      }
                    >
                      <Printer size={14} />
                      <span>Print / Save Official PDF</span>
                    </button>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '10px' }}>
                    {smartDetail.biomarkers.map((bio) => {
                      const optLeft = Math.max(
                        0,
                        ((bio.minRef - bio.scaleMin) / (bio.scaleMax - bio.scaleMin)) * 100
                      );
                      const optRight = Math.min(
                        100,
                        ((bio.maxRef - bio.scaleMin) / (bio.scaleMax - bio.scaleMin)) * 100
                      );
                      const markerPos = Math.min(
                        96,
                        Math.max(4, ((bio.value - bio.scaleMin) / (bio.scaleMax - bio.scaleMin)) * 100)
                      );

                      return (
                        <div key={bio.name} className="biomarker-smart-card">
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' }}>
                            <div>
                              <div style={{ fontSize: '12.5px', fontWeight: 700 }}>{bio.name}</div>
                              <div className="mono" style={{ fontSize: '17px', fontWeight: 700, color: 'var(--brand-deep)', marginTop: '2px' }}>
                                {bio.value} <span style={{ fontSize: '12px', fontWeight: 500 }}>{bio.unit}</span>
                              </div>
                            </div>
                            <BiomarkerSparkline history={bio.history} />
                          </div>

                          <div className="range-bar-track" aria-hidden="true">
                            <div
                              className="range-bar-optimal"
                              style={{ left: `${optLeft}%`, width: `${Math.max(8, optRight - optLeft)}%` }}
                            />
                            <div
                              className={`range-bar-marker ${bio.status === 'Optimal' ? 'optimal' : 'attention'}`}
                              style={{ left: `${markerPos}%` }}
                            />
                          </div>

                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '11px', marginBottom: '6px' }}>
                            <span style={{ color: 'var(--ink-muted)' }}>
                              Ref: {bio.minRef}–{bio.maxRef} {bio.unit}
                            </span>
                            <span className={`pill ${bio.status === 'Optimal' ? 'pill-green' : 'pill-warm'}`} style={{ fontSize: '10px', padding: '2px 7px' }}>
                              {bio.status}
                            </span>
                          </div>

                          <p style={{ fontSize: '12px', color: 'var(--ink-secondary)', lineHeight: 1.45 }}>
                            {bio.note}
                          </p>

                          {bio.status !== 'Optimal' && (
                            <button
                              type="button"
                              className="ai-action-chip"
                              style={{ marginTop: '8px' }}
                              onClick={() => {
                                onClose();
                                onExplainWithAi(`Explain ${bio.name} ${bio.value} ${bio.unit}`);
                              }}
                            >
                              <Sparkles size={11} style={{ display: 'inline', marginRight: '4px' }} />
                              Explain with Care AI
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  <div
                    style={{
                      marginTop: '14px',
                      backgroundColor: '#ffffff',
                      border: '1px solid var(--border-subtle)',
                      borderRadius: '12px',
                      padding: '14px',
                    }}
                  >
                    <div style={{ fontWeight: 700, fontSize: '13.5px', marginBottom: '6px' }}>
                      Doctor&rsquo;s Plain-English Summary
                    </div>
                    <p style={{ fontSize: '13px', color: 'var(--ink-secondary)', marginBottom: '10px' }}>
                      {smartDetail.doctorSummary}
                    </p>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() => setConsultOpen((prev) => !prev)}
                      >
                        <CalendarClock size={14} />
                        <span>Book Free 10-Min Doctor Report Consult</span>
                      </button>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => {
                          onClose();
                          onExplainWithAi(
                            `Explain my ${record.bookingId} report highlights`
                          );
                        }}
                      >
                        <Sparkles size={14} />
                        <span>Ask Care AI About Report</span>
                      </button>
                    </div>

                    {consultOpen && (
                      <div style={{ marginTop: '12px', paddingTop: '12px', borderTop: '1px solid var(--border-subtle)' }}>
                        {consultConfirmed ? (
                          <div className="alert-box alert-success">
                            <CheckCircle2 size={18} style={{ flexShrink: 0 }} />
                            <div>
                              <strong>Free Report Consultation Confirmed ({consultSlot})</strong> —
                              A clinical physician will call for {record.patientName}&rsquo;s{' '}
                              {record.bookingId} walkthrough.
                            </div>
                          </div>
                        ) : (
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
                            {CONSULT_SLOTS.map((slot) => (
                              <button
                                key={slot}
                                type="button"
                                className={`slot-pill ${consultSlot === slot ? 'active' : ''}`}
                                onClick={() => setConsultSlot(slot)}
                              >
                                {slot}
                              </button>
                            ))}
                            <button
                              type="button"
                              className="btn btn-primary btn-sm"
                              onClick={async () => {
                                try {
                                  await submitConsultationApi(
                                    record.bookingId,
                                    record.patientName,
                                    consultSlot
                                  );
                                } catch {
                                  // Static fallback
                                }
                                setConsultConfirmed(true);
                              }}
                            >
                              Confirm Free Call
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
