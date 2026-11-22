import React from 'react';
import { Award, Barcode, Microscope, ShieldCheck, Stethoscope } from 'lucide-react';

interface QualityAndStatsBandProps {
  onOpenAccreditation: () => void;
}

const PILLARS = [
  {
    icon: Award,
    title: 'NABL Accredited Partner Labs',
    desc: 'All samples are processed exclusively inside ISO 15189:2022 compliant diagnostic centers.',
  },
  {
    icon: Barcode,
    title: '100% Barcoded Chain of Custody',
    desc: 'Every vacutainer receives a unique barcode scanned at pickup, transit, and analyzer loading.',
  },
  {
    icon: Stethoscope,
    title: 'MD Pathologist Dual Sign-off',
    desc: 'Abnormal flags undergo automated re-runs and clinical review before final PDF signature.',
  },
  {
    icon: Microscope,
    title: 'Automated Clinical Analyzers',
    desc: 'CLIA, HPLC, and spectrophotometric reference platforms calibrated with daily IQC controls.',
  },
];

const STATS = [
  { value: '1,000+', label: 'Diagnostic Tests & Profiles' },
  { value: '30 Mins', label: 'Express Home Collection' },
  { value: '6 Hours', label: 'Routine Digital Report TAT' },
  { value: '4.9 / 5', label: 'Bengaluru Patient Rating' },
];

export const QualityAndStatsBand: React.FC<QualityAndStatsBandProps> = ({
  onOpenAccreditation,
}) => {
  return (
    <section id="quality" className="section section-dark">
      <div className="container">
        <div className="quality-grid">
          <div className="editorial-photo-card" style={{ borderColor: 'rgba(255,255,255,0.2)' }}>
            <img
              src={`${import.meta.env.BASE_URL}images/precision-lab.jpg`}
              alt="Automated molecular diagnostic analyzer with barcoded blood collection tubes"
            />
            <div
              className="editorial-photo-caption"
              style={{
                backgroundColor: '#0e3c23',
                color: '#dff2e5',
                borderTopColor: 'rgba(255,255,255,0.12)',
              }}
            >
              <span>Daily Internal Quality Control (IQC) &amp; EQAS</span>
              <span className="mono" style={{ color: '#8be0ad', fontSize: '12px', fontWeight: 600 }}>
                ISO 15189:2022
              </span>
            </div>
          </div>

          <div>
            <div className="eyebrow">
              <ShieldCheck size={14} />
              <span>Why Accuracy Matters</span>
            </div>
            <h2 className="quality-title">Every number guides a real clinical decision.</h2>
            <p className="quality-lead">
              We never compromise on pre-analytical handling. From temperature-controlled sample
              transport to automated analyzer validation, quality is built into every step.
            </p>

            <div className="pillars-grid">
              {PILLARS.map((pillar) => {
                const Icon = pillar.icon;
                return (
                  <div key={pillar.title} className="pillar-card">
                    <Icon size={20} className="pillar-icon" />
                    <h3 className="pillar-title">{pillar.title}</h3>
                    <p className="pillar-desc">{pillar.desc}</p>
                  </div>
                );
              })}
            </div>

            <div style={{ marginTop: '20px' }}>
              <button
                type="button"
                className="btn"
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.12)',
                  color: '#ffffff',
                  borderColor: 'rgba(255, 255, 255, 0.28)',
                }}
                onClick={onOpenAccreditation}
              >
                <Award size={16} />
                <span>View NABL Certificate &amp; Sample Report</span>
              </button>
            </div>
          </div>
        </div>

        <div className="stats-strip">
          {STATS.map((stat) => (
            <div key={stat.label}>
              <div className="stat-value">{stat.value}</div>
              <div className="stat-label">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
