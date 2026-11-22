import React, { useEffect, useState } from 'react';
import { Check, Columns3, Minus, Plus, X } from 'lucide-react';
import { HEALTH_PACKAGES } from '../data/catalog';
import { COMPARISON_ROWS } from '../data/clinicalExtras';
import { useCart } from '../context/CartContext';

interface PackageCompareModalProps {
  isOpen: boolean;
  selectedIds: string[];
  onChangeSelectedIds: (ids: string[]) => void;
  onClose: () => void;
  onOpenCart: () => void;
}

export const PackageCompareModal: React.FC<PackageCompareModalProps> = ({
  isOpen,
  selectedIds,
  onChangeSelectedIds,
  onClose,
  onOpenCart,
}) => {
  const { addItem, hasItem } = useCart();
  const [diffOnly, setDiffOnly] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const activeIds =
    selectedIds.length >= 2
      ? selectedIds.slice(0, 3)
      : ['pkg-wellness-basic', 'pkg-full-body-84', 'pkg-senior-complete'];

  const comparedPackages = activeIds
    .map((id) => HEALTH_PACKAGES.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  const visibleRows = diffOnly
    ? COMPARISON_ROWS.filter((row) => {
        const vals = comparedPackages.map((p) => String(row.coverage[p.id] ?? false));
        return new Set(vals).size > 1;
      })
    : COMPARISON_ROWS;

  const handleSwapColumn = (colIndex: number, nextPkgId: string) => {
    const updated = [...activeIds];
    updated[colIndex] = nextPkgId;
    onChangeSelectedIds(Array.from(new Set(updated)));
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="compare-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-panel" style={{ maxWidth: '960px' }}>
        <div className="modal-header">
          <div>
            <div className="eyebrow" style={{ marginBottom: '4px' }}>
              <Columns3 size={13} />
              <span>Side-by-Side Clinical Matrix</span>
            </div>
            <h2 id="compare-modal-title" className="modal-title">
              Compare Health Checkup Packages
            </h2>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <button
              type="button"
              className={`toggle-chip ${diffOnly ? 'active' : ''}`}
              style={{ height: '36px', fontSize: '12.5px' }}
              onClick={() => setDiffOnly((prev) => !prev)}
            >
              Highlight Differences Only
            </button>
            <button
              type="button"
              className="modal-close-btn"
              onClick={onClose}
              aria-label="Close package comparison"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="modal-body" style={{ padding: '16px 24px 24px' }}>
          <div className="compare-table-wrap">
            <table className="compare-table">
              <thead>
                <tr>
                  <th style={{ minWidth: '210px' }}>Biomarker / Feature</th>
                  {comparedPackages.map((pkg, idx) => (
                    <th key={`${pkg.id}-${idx}`} style={{ minWidth: '210px' }}>
                      <select
                        className="form-select"
                        style={{ marginBottom: '8px', fontWeight: 700, fontSize: '13px' }}
                        value={pkg.id}
                        aria-label={`Select package column ${idx + 1}`}
                        onChange={(e) => handleSwapColumn(idx, e.target.value)}
                      >
                        {HEALTH_PACKAGES.map((option) => (
                          <option key={option.id} value={option.id}>
                            {option.name}
                          </option>
                        ))}
                      </select>
                      <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
                        <span className="mono" style={{ fontSize: '18px', fontWeight: 700, color: 'var(--brand-deep)' }}>
                          ₹{pkg.price.toLocaleString('en-IN')}
                        </span>
                        <span className="mono" style={{ fontSize: '12px', color: 'var(--ink-muted)', textDecoration: 'line-through' }}>
                          ₹{pkg.mrp.toLocaleString('en-IN')}
                        </span>
                        <span className="pill pill-discount" style={{ fontSize: '10px', padding: '2px 7px' }}>
                          {pkg.discountPct}% OFF
                        </span>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><strong>Total Parameters</strong></td>
                  {comparedPackages.map((pkg) => (
                    <td key={pkg.id} className="mono" style={{ fontWeight: 700, color: 'var(--brand-primary)' }}>
                      {pkg.parametersCount} Tests
                    </td>
                  ))}
                </tr>
                <tr>
                  <td><strong>Report TAT</strong></td>
                  {comparedPackages.map((pkg) => (
                    <td key={pkg.id}>{pkg.tatHours} Hours</td>
                  ))}
                </tr>
                <tr>
                  <td><strong>Fasting Prep</strong></td>
                  {comparedPackages.map((pkg) => (
                    <td key={pkg.id}>{pkg.fastingHours || 'No Fasting'}</td>
                  ))}
                </tr>

                {visibleRows.map((row) => (
                  <tr key={row.label}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{row.label}</div>
                      <div style={{ fontSize: '11px', color: 'var(--ink-muted)' }}>{row.category}</div>
                    </td>
                    {comparedPackages.map((pkg) => {
                      const val = row.coverage[pkg.id];
                      return (
                        <td key={pkg.id}>
                          {val === true ? (
                            <span className="compare-yes">
                              <Check size={14} /> Included
                            </span>
                          ) : typeof val === 'string' ? (
                            <span className="compare-yes">
                              <Check size={14} /> {val}
                            </span>
                          ) : (
                            <span className="compare-no">
                              <Minus size={14} /> Not included
                            </span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}

                <tr>
                  <td />
                  {comparedPackages.map((pkg) => {
                    const added = hasItem(pkg.id);
                    return (
                      <td key={pkg.id}>
                        <button
                          type="button"
                          className={`btn btn-sm btn-block ${added ? 'btn-added' : 'btn-primary'}`}
                          onClick={() => {
                            if (!added) {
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
                            } else {
                              onClose();
                              onOpenCart();
                            }
                          }}
                        >
                          {added ? <Check size={14} /> : <Plus size={14} />}
                          <span>{added ? 'In Cart • Book Now' : 'Add to Cart'}</span>
                        </button>
                      </td>
                    );
                  })}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
