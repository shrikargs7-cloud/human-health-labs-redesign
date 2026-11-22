import React, { useEffect } from 'react';
import { ShieldCheck, X } from 'lucide-react';
import { SITE_CONFIG } from '../data/siteConfig';

interface PolicyModalProps {
  policyType: 'collection' | 'refund' | null;
  onClose: () => void;
}

export const PolicyModal: React.FC<PolicyModalProps> = ({ policyType, onClose }) => {
  useEffect(() => {
    if (!policyType) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [policyType, onClose]);

  if (!policyType) return null;

  const isCollection = policyType === 'collection';

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="policy-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-panel" style={{ maxWidth: '600px' }}>
        <div className="modal-header">
          <div>
            <div className="eyebrow" style={{ marginBottom: '4px' }}>
              <ShieldCheck size={13} />
              <span>Patient Guidelines</span>
            </div>
            <h2 id="policy-modal-title" className="modal-title">
              {isCollection
                ? 'Home Sample Collection & Fasting Guide'
                : 'Reschedule & 100% Refund Policy'}
            </h2>
          </div>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            aria-label="Close policy details"
          >
            <X size={18} />
          </button>
        </div>

        <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '14.5px', color: 'var(--ink-secondary)' }}>
          {isCollection ? (
            <>
              <p>
                <strong>1. Fasting Preparation:</strong> For Full Body Checkups, Lipid Profiles,
                Fasting Blood Sugar, and Insulin tests, maintain a 10–12 hour overnight fast. Plain
                water is allowed and keeps veins hydrated for an easy draw.
              </p>
              <p>
                <strong>2. Sterile Cold-Chain Standards:</strong> Our phlebotomists unseal sterile
                single-use BD/Vacuette needles in front of you, barcode every tube immediately, and
                store samples in 2–8°C temperature-logged transport boxes.
              </p>
              <p>
                <strong>3. Medications:</strong> Continue essential morning blood pressure
                medications with plain water unless your physician advises otherwise. For Thyroid
                monitoring, draw blood before taking your daily thyroxine tablet if instructed.
              </p>
            </>
          ) : (
            <>
              <p>
                <strong>1. Free Rescheduling:</strong> Change your collection date, address, or time
                window free of cost up to 2 hours prior to the visit by calling{' '}
                <span className="mono">{SITE_CONFIG.primaryPhone}</span>.
              </p>
              <p>
                <strong>2. 100% Cancellation Refund:</strong> Any prepaid booking cancelled before
                phlebotomist dispatch receives a full 100% refund back to the original payment
                method within 3–5 business days.
              </p>
              <p>
                <strong>3. Sample Re-Draw Guarantee:</strong> In the rare case a sample requires
                re-verification, a complimentary re-collection is scheduled at your convenience at
                zero extra cost.
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
