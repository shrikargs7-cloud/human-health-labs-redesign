import React, { useEffect, useState } from 'react';
import { Award, CheckCircle2, FileCheck2, ShieldCheck, X } from 'lucide-react';
import { NABL_CERT_DATA } from '../data/clinicalExtras';

interface AccreditationModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AccreditationModal: React.FC<AccreditationModalProps> = ({ isOpen, onClose }) => {
  const [tab, setTab] = useState<'cert' | 'sample'>('cert');

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="nabl-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-panel" style={{ maxWidth: '720px' }}>
        <div className="modal-header">
          <div>
            <div className="eyebrow" style={{ marginBottom: '4px' }}>
              <Award size={13} />
              <span>Quality &amp; Verification</span>
            </div>
            <h2 id="nabl-modal-title" className="modal-title">
              NABL Accreditation &amp; Sample Clinical Report
            </h2>
          </div>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            aria-label="Close accreditation details"
          >
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          <div className="segmented-toggle" style={{ marginBottom: '18px' }}>
            <button
              type="button"
              className={`segment-btn ${tab === 'cert' ? 'active' : ''}`}
              onClick={() => setTab('cert')}
            >
              <Award size={14} style={{ display: 'inline', marginRight: '6px', verticalAlign: '-2px' }} />
              NABL ISO 15189 Certificate
            </button>
            <button
              type="button"
              className={`segment-btn ${tab === 'sample' ? 'active' : ''}`}
              onClick={() => setTab('sample')}
            >
              <FileCheck2 size={14} style={{ display: 'inline', marginRight: '6px', verticalAlign: '-2px' }} />
              Sample Clinical Report Layout
            </button>
          </div>

          {tab === 'cert' ? (
            <div
              style={{
                border: '2px solid var(--brand-primary)',
                borderRadius: '18px',
                padding: '22px',
                background: 'linear-gradient(180deg, #f8fbf8 0%, #ffffff 100%)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px', paddingBottom: '14px', borderBottom: '1px solid var(--border-subtle)' }}>
                <div>
                  <div className="mono" style={{ fontSize: '12px', color: 'var(--brand-primary)', fontWeight: 700 }}>
                    NATIONAL ACCREDITATION BOARD FOR TESTING &amp; CALIBRATION LABORATORIES
                  </div>
                  <h3 style={{ fontSize: '22px', marginTop: '4px' }}>
                    Certificate of Medical Lab Accreditation
                  </h3>
                </div>
                <span className="pill pill-green mono">
                  <ShieldCheck size={14} />
                  Cert. {NABL_CERT_DATA.certificateNo}
                </span>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px', margin: '16px 0' }}>
                <div style={{ backgroundColor: 'var(--bg-canvas)', padding: '12px', borderRadius: '10px' }}>
                  <div style={{ fontSize: '11.5px', color: 'var(--ink-muted)' }}>Standard</div>
                  <div className="mono" style={{ fontWeight: 700 }}>{NABL_CERT_DATA.standard}</div>
                </div>
                <div style={{ backgroundColor: 'var(--bg-canvas)', padding: '12px', borderRadius: '10px' }}>
                  <div style={{ fontSize: '11.5px', color: 'var(--ink-muted)' }}>Valid Through</div>
                  <div className="mono" style={{ fontWeight: 700 }}>{NABL_CERT_DATA.validThrough}</div>
                </div>
                <div style={{ backgroundColor: 'var(--bg-canvas)', padding: '12px', borderRadius: '10px' }}>
                  <div style={{ fontSize: '11.5px', color: 'var(--ink-muted)' }}>External QA</div>
                  <div style={{ fontWeight: 600, fontSize: '13px' }}>{NABL_CERT_DATA.eqasPartners}</div>
                </div>
              </div>

              <div style={{ fontWeight: 700, fontSize: '13.5px', marginBottom: '8px' }}>
                Accredited Diagnostic Disciplines:
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                {NABL_CERT_DATA.scopes.map((scope) => (
                  <div key={scope} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13.5px', color: 'var(--ink-secondary)' }}>
                    <CheckCircle2 size={15} style={{ color: 'var(--brand-primary)', flexShrink: 0 }} />
                    <span>{scope}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div
              style={{
                border: '1px solid var(--border-strong)',
                borderRadius: '16px',
                padding: '20px',
                backgroundColor: '#ffffff',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px', borderBottom: '2px solid var(--brand-deep)', paddingBottom: '12px' }}>
                <div>
                  <strong style={{ color: 'var(--brand-deep)', fontSize: '15px' }}>
                    HUMAN HEALTH LABS — REFERENCE DIAGNOSTIC REPORT
                  </strong>
                  <div style={{ fontSize: '12px', color: 'var(--ink-muted)' }}>
                    Patient: Sample Preview • 34 Y / F • Barcode: #HHL8841209
                  </div>
                </div>
                <span className="pill pill-green mono" style={{ fontSize: '11px' }}>
                  NABL MC-4812
                </span>
              </div>

              <div style={{ marginTop: '14px', overflowX: 'auto' }}>
                <table className="compare-table" style={{ fontSize: '13px' }}>
                  <thead>
                    <tr>
                      <th>Test Parameter</th>
                      <th>Observed</th>
                      <th>Biological Ref. Interval</th>
                      <th>Method</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td><strong>Hemoglobin (Hb)</strong></td>
                      <td className="mono"><strong>13.6 g/dL</strong></td>
                      <td className="mono">12.0 – 15.5</td>
                      <td>SLS Cyanide-Free</td>
                    </tr>
                    <tr>
                      <td><strong>HbA1c (NGSP)</strong></td>
                      <td className="mono"><strong>5.4 %</strong></td>
                      <td className="mono">&lt; 5.7 Normal</td>
                      <td>HPLC Ion-Exchange</td>
                    </tr>
                    <tr>
                      <td><strong>Vitamin D (25-OH)</strong></td>
                      <td className="mono" style={{ color: 'var(--accent-warm)' }}><strong>24.8 ng/mL (Low)</strong></td>
                      <td className="mono">30.0 – 100.0</td>
                      <td>CLIA Automated</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div style={{ marginTop: '14px', paddingTop: '12px', borderTop: '1px solid var(--border-subtle)', display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: 'var(--ink-secondary)' }}>
                <span>Verified &amp; Electronically Signed by Dr. Kavitha Rao, MD (Pathology)</span>
                <span className="mono">KMC-68421</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
