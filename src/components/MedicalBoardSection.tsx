import React from 'react';
import { Award, ShieldCheck, Stethoscope } from 'lucide-react';
import { MEDICAL_BOARD } from '../data/clinicalExtras';
import { useLanguage } from '../context/LanguageContext';

interface MedicalBoardSectionProps {
  onOpenAccreditation: () => void;
}

export const MedicalBoardSection: React.FC<MedicalBoardSectionProps> = ({
  onOpenAccreditation,
}) => {
  const { t } = useLanguage();

  return (
    <section id="doctors" className="section">
      <div className="container">
        <div className="section-header">
          <div>
            <div className="eyebrow">
              <Stethoscope size={14} />
              <span>{t.doctorsEyebrow}</span>
            </div>
            <h2 className="section-title">{t.doctorsTitle}</h2>
            <p className="section-subtitle">
              Every sample report undergoes automated dual-level quality checks and clinical
              verification by board-certified MD pathologists and biochemists.
            </p>
          </div>
          <button type="button" className="btn btn-secondary" onClick={onOpenAccreditation}>
            <Award size={16} />
            <span>View NABL Certificate &amp; Sample Report</span>
          </button>
        </div>

        <div className="doctors-grid">
          {MEDICAL_BOARD.map((doc) => (
            <article key={doc.id} className="doctor-card">
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '12px' }}>
                <div className="doctor-avatar">{doc.initials}</div>
                <div>
                  <h3 style={{ fontSize: '19px', color: 'var(--brand-deep)' }}>{doc.name}</h3>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--brand-primary)' }}>
                    {doc.credentials}
                  </div>
                </div>
              </div>

              <div style={{ fontSize: '14px', fontWeight: 600, marginBottom: '6px' }}>{doc.role}</div>
              <p style={{ fontSize: '13.5px', color: 'var(--ink-secondary)', marginBottom: '14px', flex: 1 }}>
                {doc.focus}
              </p>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', paddingTop: '12px', borderTop: '1px solid var(--border-subtle)' }}>
                <span className="pill pill-green" style={{ fontSize: '11.5px' }}>
                  <ShieldCheck size={12} />
                  {doc.experience}
                </span>
                <span className="mono" style={{ fontSize: '11.5px', color: 'var(--ink-muted)' }}>
                  {doc.regNo}
                </span>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
