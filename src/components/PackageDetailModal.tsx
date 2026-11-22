import React, { useEffect } from 'react';
import { AlertCircle, Check, Clock, FlaskConical, Plus, X } from 'lucide-react';
import { HealthPackage } from '../data/catalog';
import { useCart } from '../context/CartContext';

interface PackageDetailModalProps {
  pkg: HealthPackage | null;
  onClose: () => void;
  onBookNow: () => void;
}

export const PackageDetailModal: React.FC<PackageDetailModalProps> = ({
  pkg,
  onClose,
  onBookNow,
}) => {
  const { addItem, hasItem } = useCart();

  useEffect(() => {
    if (!pkg) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [pkg, onClose]);

  if (!pkg) return null;

  const inCart = hasItem(pkg.id);

  const handleAddAndBook = () => {
    if (!inCart) {
      addItem({
        id: pkg.id,
        type: 'package',
        name: pkg.name,
        price: pkg.price,
        mrp: pkg.mrp,
        fastingRequired: pkg.fastingRequired,
        fastingNote: pkg.fastingHours,
        tatHours: pkg.tatHours,
        sampleType: pkg.sampleTypes.join(', '),
      });
    }
    onClose();
    onBookNow();
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pkg-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-panel">
        <div className="modal-header">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
              <span className="pill pill-discount">{pkg.discountPct}% OFF</span>
              <span className="pill pill-green mono">{pkg.parametersCount} Parameters</span>
            </div>
            <h2 id="pkg-modal-title" className="modal-title">
              {pkg.name}
            </h2>
          </div>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            aria-label="Close package details"
          >
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          <p style={{ color: 'var(--ink-secondary)', marginBottom: '14px' }}>{pkg.tagline}</p>

          <div className="package-meta-row">
            <span className="pill pill-neutral">
              <Clock size={13} />
              Digital report in {pkg.tatHours} hrs
            </span>
            <span className="pill pill-neutral">
              <FlaskConical size={13} />
              {pkg.sampleTypes.join(' + ')}
            </span>
          </div>

          {pkg.fastingRequired && (
            <div className="alert-box alert-warm" style={{ marginBottom: '16px' }}>
              <AlertCircle size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
              <div>
                <strong>Fasting Preparation:</strong> {pkg.fastingHours}. Plain water is allowed
                and recommended before sample draw.
              </div>
            </div>
          )}

          <div
            style={{
              fontSize: '13.5px',
              color: 'var(--ink-secondary)',
              backgroundColor: 'var(--bg-canvas)',
              padding: '10px 14px',
              borderRadius: '10px',
              border: '1px solid var(--border-subtle)',
            }}
          >
            <strong>Recommended for:</strong> {pkg.recommendedFor}
          </div>

          <h3 style={{ fontSize: '17px', marginTop: '20px' }}>
            Included Biomarker Groups ({pkg.parametersCount} Parameters)
          </h3>

          <div className="param-group-grid">
            {pkg.parameterGroups.map((group) => (
              <div key={group.groupName} className="param-group-card">
                <div className="param-group-head">
                  <span>{group.groupName}</span>
                  <span className="pill pill-green mono" style={{ fontSize: '11px', padding: '2px 7px' }}>
                    {group.count}
                  </span>
                </div>
                <ul className="param-items">
                  {group.items.map((item) => (
                    <li key={item}>• {item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="modal-footer">
          <div>
            <div className="price-block">
              <span className="price-current">₹{pkg.price.toLocaleString('en-IN')}</span>
              <span className="price-mrp">₹{pkg.mrp.toLocaleString('en-IN')}</span>
            </div>
            <div style={{ fontSize: '12px', color: 'var(--brand-primary)', fontWeight: 600 }}>
              Saves ₹{(pkg.mrp - pkg.price).toLocaleString('en-IN')} • Free home collection
            </div>
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            {!inCart && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  addItem({
                    id: pkg.id,
                    type: 'package',
                    name: pkg.name,
                    price: pkg.price,
                    mrp: pkg.mrp,
                    fastingRequired: pkg.fastingRequired,
                    fastingNote: pkg.fastingHours,
                    tatHours: pkg.tatHours,
                    sampleType: pkg.sampleTypes.join(', '),
                  });
                }}
              >
                <Plus size={15} />
                <span>Add to Cart</span>
              </button>
            )}

            <button type="button" className="btn btn-primary" onClick={handleAddAndBook}>
              {inCart ? <Check size={15} /> : null}
              <span>{inCart ? 'Proceed to Book' : 'Book This Package'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
