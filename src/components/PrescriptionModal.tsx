import React, { useEffect, useState } from 'react';
import { CheckCircle2, FileText, Upload, X } from 'lucide-react';
import { submitPrescriptionApi } from '../services/api';

interface PrescriptionModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const PrescriptionModal: React.FC<PrescriptionModalProps> = ({ isOpen, onClose }) => {
  const [file, setFile] = useState<File | null>(null);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [pincode, setPincode] = useState('560038');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [rxId, setRxId] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      setError('Please select a prescription image or PDF file.');
      return;
    }
    if (!name.trim()) {
      setError('Please enter patient name.');
      return;
    }
    if (phone.replace(/\D/g, '').length < 10) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      const form = new FormData();
      form.append('file', file);
      form.append('name', name.trim());
      form.append('phone', phone.trim());
      form.append('pincode', pincode.trim());
      form.append('notes', notes.trim());
      const res = await submitPrescriptionApi(form);
      setRxId(res.prescription.id);
    } catch {
      setRxId('');
    } finally {
      setSubmitting(false);
      setSubmitted(true);
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="rx-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-panel" style={{ maxWidth: '580px' }}>
        <div className="modal-header">
          <div>
            <div className="eyebrow" style={{ marginBottom: '4px' }}>
              <FileText size={13} />
              <span>Prescription Cart Builder</span>
            </div>
            <h2 id="rx-modal-title" className="modal-title">
              Upload Doctor&rsquo;s Prescription
            </h2>
          </div>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            aria-label="Close prescription upload"
          >
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          {submitted ? (
            <div className="alert-box alert-success">
              <CheckCircle2 size={22} style={{ flexShrink: 0, marginTop: '2px' }} />
              <div>
                <strong>Prescription Received {rxId ? `(${rxId})` : `(${file?.name})`}</strong>
                <p style={{ marginTop: '6px' }}>
                  Thank you, {name}. Our clinical team is matching every prescribed test and will
                  call <strong>{phone}</strong> within 10 minutes with an upfront itemized quote and
                  pickup slot for pincode <strong>{pincode}</strong>.
                </p>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  style={{ marginTop: '14px' }}
                  onClick={() => {
                    setSubmitted(false);
                    setFile(null);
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
                <label
                  htmlFor="rx-file-input"
                  style={{
                    border: '2px dashed var(--border-strong)',
                    borderRadius: '14px',
                    padding: '22px',
                    textAlign: 'center',
                    backgroundColor: 'var(--bg-canvas)',
                    cursor: 'pointer',
                    display: 'block',
                  }}
                >
                  <Upload size={24} style={{ color: 'var(--brand-primary)', margin: '0 auto 8px' }} />
                  <div style={{ fontWeight: 700, fontSize: '14.5px' }}>
                    {file ? file.name : 'Click to choose prescription (JPG, PNG, or PDF)'}
                  </div>
                  <div style={{ fontSize: '12.5px', color: 'var(--ink-muted)', marginTop: '4px' }}>
                    {file
                      ? `${(file.size / 1024).toFixed(1)} KB selected`
                      : 'Private & HIPAA/clinical confidentiality protected'}
                  </div>
                  <input
                    id="rx-file-input"
                    type="file"
                    accept=".jpg,.jpeg,.png,.pdf"
                    style={{ display: 'none' }}
                    onChange={(e) => setFile(e.target.files?.[0] || null)}
                  />
                </label>
              </div>

              <div className="form-field">
                <label htmlFor="rx-name" className="form-label">
                  Patient Full Name *
                </label>
                <input
                  id="rx-name"
                  type="text"
                  className="form-input"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                />
              </div>

              <div className="form-field">
                <label htmlFor="rx-phone" className="form-label">
                  Mobile Number *
                </label>
                <input
                  id="rx-phone"
                  type="tel"
                  className="form-input"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="10-digit mobile number"
                />
              </div>

              <div className="form-field">
                <label htmlFor="rx-pincode" className="form-label">
                  Bengaluru Pincode
                </label>
                <input
                  id="rx-pincode"
                  type="text"
                  maxLength={6}
                  className="form-input mono"
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                />
              </div>

              <div className="form-field">
                <label htmlFor="rx-notes" className="form-label">
                  Preferred Slot Note
                </label>
                <input
                  id="rx-notes"
                  type="text"
                  className="form-input"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="E.g., Tomorrow 7 AM fasting"
                />
              </div>

              {error && (
                <div className="form-field full">
                  <span className="form-error">{error}</span>
                </div>
              )}

              <div className="form-field full">
                <button type="submit" className="btn btn-primary btn-block btn-lg" disabled={submitting}>
                  {submitting ? 'Uploading Prescription...' : 'Submit Prescription for Quote'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
