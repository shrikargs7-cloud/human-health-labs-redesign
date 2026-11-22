import React from 'react';
import { Building2, Users } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

interface CorporateCampsSectionProps {
  onOpenCorporateModal: () => void;
}

export const CorporateCampsSection: React.FC<CorporateCampsSectionProps> = ({
  onOpenCorporateModal,
}) => {
  const { t } = useLanguage();

  return (
    <section id="corporate" className="section" style={{ paddingTop: '24px', paddingBottom: '28px' }}>
      <div className="container">
        <div className="rx-banner" style={{ background: 'linear-gradient(125deg, #0b351e 0%, #145a32 100%)', color: '#ffffff', borderColor: '#1f7a46' }}>
          <div className="rx-banner-left">
            <div className="rx-icon-badge" style={{ backgroundColor: 'rgba(255,255,255,0.14)', color: '#a9dfbe' }}>
              <Building2 size={24} />
            </div>
            <div>
              <div className="mono" style={{ fontSize: '11.5px', color: '#a9dfbe', marginBottom: '4px' }}>
                B2B &amp; RWA ON-SITE CAMPS
              </div>
              <h2 className="rx-banner-title" style={{ color: '#ffffff' }}>
                {t.corpTitle}
              </h2>
              <p className="rx-banner-sub" style={{ color: '#d7ecdf' }}>
                Host an on-site preventive blood testing camp for Bengaluru tech parks, startups,
                and gated communities (25 to 1,000+ participants) with bulk rates from ₹699/person.
              </p>
            </div>
          </div>

          <div className="rx-banner-actions">
            <button
              type="button"
              className="btn btn-lg"
              style={{ backgroundColor: '#ffffff', color: 'var(--brand-deep)', fontWeight: 700 }}
              onClick={onOpenCorporateModal}
            >
              <Users size={16} />
              <span>Request Camp Quote</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
