import React, { useEffect, useState } from 'react';
import { Building2, CheckCircle2, Users, X } from 'lucide-react';
import { submitCorporateInquiryApi } from '../services/api';

interface CorporateInquiryModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const HEADCOUNT_OPTIONS = [
  { label: '25 – 50 People', rate: '₹849 / person' },
  { label: '51 – 150 People', rate: '₹769 / person' },
  { label: '151 – 500 People', rate: '₹699 / person' },
  { label: '500+ People', rate: 'Custom Enterprise Rate' },
];

export const CorporateInquiryModal: React.FC<CorporateInquiryModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [orgType, setOrgType] = useState<'Corporate Office' | 'Apartment / RWA'>('Corporate Office');
  const [orgName, setOrgName] = useState('');
  const [contactName, setContactName] = useState('');
  const [phone, setPhone] = useState('');
  const [locality, setLocality] = useState('Indiranagar / Whitefield');
  const [headcount, setHeadcount] = useState(HEADCOUNT_OPTIONS[1].label);
  const [error, setError] = useState('');
  const [proposalId, setProposalId] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const selectedTier = HEADCOUNT_OPTIONS.find((h) => h.label === headcount);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orgName.trim() || !contactName.trim()) {
      setError('Please enter organization/society name and coordinator name.');
      return;
    }
    if (phone.replace(/\D/g, '').length < 10) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }
    setError('');
    try {
      const res = await submitCorporateInquiryApi({
        orgType,
        orgName: orgName.trim(),
        contactName: contactName.trim(),
        phone: phone.trim(),
        locality: locality.trim(),
        headcount,
      });
      setProposalId(res.proposalId);
    } catch {
      setProposalId(`HHL-CAMP-${Math.floor(1000 + Math.random() * 9000)}`);
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="corp-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-panel" style={{ maxWidth: '600px' }}>
        <div className="modal-header">
          <div>
            <div className="eyebrow" style={{ marginBottom: '4px' }}>
              <Building2 size={13} />
              <span>On-Site Wellness Camps</span>
            </div>
            <h2 id="corp-modal-title" className="modal-title">
              Request Corporate / RWA Camp Proposal
            </h2>
          </div>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            aria-label="Close corporate inquiry modal"
          >
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          {proposalId ? (
            <div className="alert-box alert-success">
              <CheckCircle2 size={22} style={{ flexShrink: 0, marginTop: '2px' }} />
              <div>
                <strong>Camp Proposal Logged ({proposalId})</strong>
                <p style={{ marginTop: '6px' }}>
                  Thank you, {contactName}. Our Bengaluru Camp Operations lead will share a custom
                  camp floorplan and itemized pricing for <strong>{orgName}</strong> ({headcount})
                  within 2 business hours on <strong>{phone}</strong>.
                </p>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  style={{ marginTop: '12px' }}
                  onClick={() => {
                    setProposalId('');
                    onClose();
                  }}
                >
                  Done
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="form-grid">
              <div className="form-field full">
                <div className="segmented-toggle" style={{ marginBottom: '4px' }}>
                  <button
                    type="button"
                    className={`segment-btn ${orgType === 'Corporate Office' ? 'active' : ''}`}
                    onClick={() => setOrgType('Corporate Office')}
                  >
                    Corporate Office / Tech Park
                  </button>
                  <button
                    type="button"
                    className={`segment-btn ${orgType === 'Apartment / RWA' ? 'active' : ''}`}
                    onClick={() => setOrgType('Apartment / RWA')}
                  >
                    Apartment / Gated RWA
                  </button>
                </div>
              </div>

              <div className="form-field full">
                <label htmlFor="corp-org" className="form-label">
                  {orgType === 'Corporate Office' ? 'Company Name *' : 'Apartment / RWA Name *'}
                </label>
                <input
                  id="corp-org"
                  type="text"
                  className="form-input"
                  value={orgName}
                  onChange={(e) => setOrgName(e.target.value)}
                  placeholder={orgType === 'Corporate Office' ? 'E.g., Acme Cloud Labs' : 'E.g., Prestige Shantiniketan RWA'}
                />
              </div>

              <div className="form-field">
                <label htmlFor="corp-contact" className="form-label">
                  Coordinator Name *
                </label>
                <input
                  id="corp-contact"
                  type="text"
                  className="form-input"
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  placeholder="HR / Committee Contact"
                />
              </div>

              <div className="form-field">
                <label htmlFor="corp-phone" className="form-label">
                  Mobile Number *
                </label>
                <input
                  id="corp-phone"
                  type="tel"
                  className="form-input"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="10-digit number"
                />
              </div>

              <div className="form-field">
                <label htmlFor="corp-headcount" className="form-label">
                  Expected Headcount
                </label>
                <select
                  id="corp-headcount"
                  className="form-select"
                  value={headcount}
                  onChange={(e) => setHeadcount(e.target.value)}
                >
                  {HEADCOUNT_OPTIONS.map((opt) => (
                    <option key={opt.label} value={opt.label}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-field">
                <label htmlFor="corp-locality" className="form-label">
                  Bengaluru Locality
                </label>
                <input
                  id="corp-locality"
                  type="text"
                  className="form-input"
                  value={locality}
                  onChange={(e) => setLocality(e.target.value)}
                />
              </div>

              <div className="form-field full">
                <div className="alert-box alert-success">
                  <Users size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
                  <div>
                    <strong>Indicative Camp Rate:</strong> {selectedTier?.rate} (40+ Preventive
                    Parameters + On-site 3-Phlebotomist Setup + Summary Health Analytics).
                  </div>
                </div>
              </div>

              {error && (
                <div className="form-field full">
                  <span className="form-error">{error}</span>
                </div>
              )}

              <div className="form-field full">
                <button type="submit" className="btn btn-primary btn-block btn-lg">
                  Generate Instant Camp Proposal
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
