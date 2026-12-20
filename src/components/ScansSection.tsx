import React, { useState } from 'react';
import { Building2, Check, Clock, Plus, ScanLine } from 'lucide-react';
import { IMAGING_SCANS, ScanCategory } from '../data/imagingScans';
import { useCart } from '../context/CartContext';

interface ScansSectionProps {
  onBookCentreVisit: () => void;
}

const SCAN_CATEGORIES: ScanCategory[] = ['All', 'MRI & CT', 'Ultrasound & X-Ray', 'Cardiac & Bone'];

export const ScansSection: React.FC<ScansSectionProps> = ({ onBookCentreVisit }) => {
  const { addItem, removeItem, hasItem } = useCart();
  const [activeCat, setActiveCat] = useState<ScanCategory>('All');

  const visible =
    activeCat === 'All'
      ? IMAGING_SCANS
      : IMAGING_SCANS.filter((s) => s.category === activeCat);

  return (
    <section id="scans" className="section">
      <div className="container">
        <div className="section-header">
          <div>
            <div className="eyebrow">
              <ScanLine size={14} />
              <span>Partner Diagnostic Centres</span>
            </div>
            <h2 className="section-title">Imaging, Radiology &amp; Cardiac Scans</h2>
            <p className="section-subtitle">
              Book MRI, CT, Ultrasound, X-Ray, 2D Echo &amp; DEXA scans at our Bengaluru centres
              with same-day appointment slots and MD Radiologist reporting.
            </p>
          </div>
          <span className="pill pill-warm">
            <Building2 size={14} />
            Centre Visit Only
          </span>
        </div>

        <div className="category-pills-row" style={{ marginBottom: '20px' }}>
          {SCAN_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`filter-pill ${activeCat === cat ? 'active' : ''}`}
              onClick={() => setActiveCat(cat)}
            >
              {cat === 'All' ? `All Scans (${IMAGING_SCANS.length})` : cat}
            </button>
          ))}
        </div>

        <div className="tests-grid">
          {visible.map((scan) => {
            const added = hasItem(scan.id);
            return (
              <article key={scan.id} className="test-card">
                <div className="test-card-top">
                  <span className="test-code">{scan.code}</span>
                  <span className="pill pill-warm" style={{ fontSize: '11px', padding: '3px 9px' }}>
                    {scan.category}
                  </span>
                </div>

                <h3 className="test-name">{scan.name}</h3>
                <p className="test-desc">{scan.shortDescription}</p>

                <div className="test-meta-pills">
                  <span className="pill pill-neutral" style={{ fontSize: '11.5px' }}>
                    <Clock size={12} />
                    Report in {scan.tatHours} hrs
                  </span>
                  <span className="pill pill-neutral" style={{ fontSize: '11.5px' }}>
                    {scan.fastingNote}
                  </span>
                </div>

                <div className="test-footer">
                  <div className="test-price-wrap">
                    <span className="test-price">₹{scan.price.toLocaleString('en-IN')}</span>
                    <span className="test-mrp">₹{scan.mrp.toLocaleString('en-IN')}</span>
                  </div>

                  <button
                    type="button"
                    className={`btn btn-sm ${added ? 'btn-added' : 'btn-primary'}`}
                    onClick={() => {
                      if (added) {
                        removeItem(scan.id);
                      } else {
                        addItem({
                          id: scan.id,
                          type: 'scan',
                          name: scan.name,
                          price: scan.price,
                          mrp: scan.mrp,
                          fastingRequired: scan.fastingRequired,
                          fastingNote: scan.fastingNote,
                          tatHours: scan.tatHours,
                          sampleType: scan.sampleType,
                        });
                        onBookCentreVisit();
                      }
                    }}
                  >
                    {added ? (
                      <>
                        <Check size={14} />
                        Added
                      </>
                    ) : (
                      <>
                        <Plus size={14} />
                        Book Scan
                      </>
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
