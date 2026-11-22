import React from 'react';
import { Check, Clock, Columns3, Eye, FlaskConical, Plus, Sparkles } from 'lucide-react';
import { HEALTH_PACKAGES, HealthPackage } from '../data/catalog';
import { useCart } from '../context/CartContext';
import { useLanguage } from '../context/LanguageContext';

interface PackagesSectionProps {
  onViewPackage: (pkg: HealthPackage) => void;
  compareIds: string[];
  onToggleCompare: (id: string) => void;
  onOpenCompare: () => void;
  onOpenQuiz: () => void;
}

export const PackagesSection: React.FC<PackagesSectionProps> = ({
  onViewPackage,
  compareIds,
  onToggleCompare,
  onOpenCompare,
  onOpenQuiz,
}) => {
  const { addItem, removeItem, hasItem } = useCart();
  const { t } = useLanguage();

  return (
    <section id="packages" className="section">
      <div className="container">
        <div className="section-header">
          <div>
            <div className="eyebrow">
              <Sparkles size={14} />
              <span>{t.packagesEyebrow}</span>
            </div>
            <h2 className="section-title">{t.packagesTitle}</h2>
            <p className="section-subtitle">{t.packagesSubtitle}</p>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
            <button type="button" className="btn btn-secondary" onClick={onOpenQuiz}>
              <Sparkles size={15} />
              <span>{t.quizBtn}</span>
            </button>
            <button type="button" className="btn btn-primary" onClick={onOpenCompare}>
              <Columns3 size={15} />
              <span>
                {t.comparePackagesBtn}
                {compareIds.length >= 2 ? ` (${compareIds.length})` : ''}
              </span>
            </button>
          </div>
        </div>

        <div className="packages-grid">
          {HEALTH_PACKAGES.map((pkg) => {
            const inCart = hasItem(pkg.id);
            const inCompare = compareIds.includes(pkg.id);

            return (
              <article
                key={pkg.id}
                className={`package-card ${pkg.featured ? 'featured' : ''}`}
              >
                <div className="package-top-row">
                  <span className="pill pill-discount">{pkg.discountPct}% OFF</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    {pkg.badge && (
                      <span className={`pill ${pkg.featured ? 'pill-green' : 'pill-neutral'}`}>
                        {pkg.badge}
                      </span>
                    )}
                    <button
                      type="button"
                      className={`compare-check-pill ${inCompare ? 'active' : ''}`}
                      onClick={() => onToggleCompare(pkg.id)}
                      aria-pressed={inCompare}
                    >
                      {inCompare ? <Check size={12} /> : <Columns3 size={12} />}
                      <span>{inCompare ? 'Comparing' : 'Compare'}</span>
                    </button>
                  </div>
                </div>

                <h3 className="package-title">{pkg.name}</h3>
                <p className="package-tagline">{pkg.tagline}</p>

                <div className="package-meta-row">
                  <span className="pill pill-green mono">
                    <FlaskConical size={12} />
                    {pkg.parametersCount} Parameters
                  </span>
                  <span className="pill pill-neutral">
                    <Clock size={12} />
                    Reports in {pkg.tatHours} hrs
                  </span>
                  <span className={`pill ${pkg.fastingRequired ? 'pill-warm' : 'pill-neutral'}`}>
                    {pkg.fastingRequired ? pkg.fastingHours : 'No Fasting'}
                  </span>
                </div>

                <div className="package-highlights">
                  {pkg.parameterGroups.slice(0, 3).map((group) => (
                    <div key={group.groupName} className="package-highlight-item">
                      <span className="package-highlight-left">
                        <Check size={14} />
                        <span>{group.groupName}</span>
                      </span>
                      <span className="mono" style={{ fontSize: '12px', color: 'var(--ink-muted)' }}>
                        {group.count}
                      </span>
                    </div>
                  ))}
                  {pkg.parameterGroups.length > 3 && (
                    <div className="package-highlight-item" style={{ color: 'var(--brand-primary)', fontWeight: 600 }}>
                      <span>+ {pkg.parameterGroups.length - 3} more profile group included</span>
                    </div>
                  )}
                </div>

                <div className="package-footer">
                  <div className="price-row">
                    <div className="price-block">
                      <span className="price-current">₹{pkg.price.toLocaleString('en-IN')}</span>
                      <span className="price-mrp">₹{pkg.mrp.toLocaleString('en-IN')}</span>
                    </div>
                    <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--brand-primary)' }}>
                      Free Home Pickup
                    </span>
                  </div>

                  <div className="package-actions">
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => onViewPackage(pkg)}
                    >
                      <Eye size={14} />
                      <span>Parameters</span>
                    </button>

                    <button
                      type="button"
                      className={`btn btn-sm ${inCart ? 'btn-added' : 'btn-primary'}`}
                      onClick={() => {
                        if (inCart) {
                          removeItem(pkg.id);
                        } else {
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
                      }}
                    >
                      {inCart ? (
                        <>
                          <Check size={14} />
                          <span>In Cart</span>
                        </>
                      ) : (
                        <>
                          <Plus size={14} />
                          <span>Add to Cart</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
