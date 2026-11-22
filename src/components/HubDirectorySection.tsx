import React from 'react';
import { Building2, Clock, ExternalLink, MapPin } from 'lucide-react';
import { BENGALURU_HUBS, BengaluruHub } from '../data/clinicalExtras';
import { useLanguage } from '../context/LanguageContext';

interface HubDirectorySectionProps {
  onSelectWalkInHub: (hub: BengaluruHub) => void;
}

export const HubDirectorySection: React.FC<HubDirectorySectionProps> = ({
  onSelectWalkInHub,
}) => {
  const { t } = useLanguage();

  return (
    <section id="centers" className="section section-tint">
      <div className="container">
        <div className="section-header">
          <div>
            <div className="eyebrow">
              <MapPin size={14} />
              <span>{t.hubsEyebrow}</span>
            </div>
            <h2 className="section-title">{t.hubsTitle}</h2>
            <p className="section-subtitle">
              Rapid 20–40 minute doorstep phlebotomist dispatch across Bengaluru or walk directly
              into any neighborhood diagnostic center.
            </p>
          </div>
        </div>

        <div className="hubs-grid">
          {BENGALURU_HUBS.map((hub) => (
            <article key={hub.id} className="hub-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px', marginBottom: '10px' }}>
                <span className="pill pill-green" style={{ fontSize: '11.5px' }}>
                  <Clock size={12} />
                  {hub.pickupEta}
                </span>
                <span className="mono" style={{ fontSize: '12px', color: 'var(--ink-muted)', fontWeight: 600 }}>
                  {hub.pincode}
                </span>
              </div>

              <h3 style={{ fontSize: '19px', marginBottom: '8px' }}>{hub.name}</h3>
              <p style={{ fontSize: '13.5px', color: 'var(--ink-secondary)', marginBottom: '10px' }}>
                {hub.address}
              </p>

              <div style={{ fontSize: '12.5px', color: 'var(--ink-muted)', marginBottom: '10px' }}>
                <strong>Hours:</strong> {hub.hours}
              </div>
              <div style={{ fontSize: '12px', color: 'var(--ink-muted)', marginBottom: '12px' }}>
                <strong>Dispatch Pincodes:</strong> <span className="mono">{hub.pincodesServed}</span>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '16px' }}>
                {hub.accessibilityTags.map((tag) => (
                  <span key={tag} className="pill pill-neutral" style={{ fontSize: '11px', padding: '3px 8px' }}>
                    {tag}
                  </span>
                ))}
              </div>

              <div style={{ marginTop: 'auto', display: 'flex', gap: '8px', paddingTop: '12px', borderTop: '1px solid var(--border-subtle)' }}>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  style={{ flex: 1 }}
                  onClick={() => onSelectWalkInHub(hub)}
                >
                  <Building2 size={14} />
                  <span>Book Walk-In</span>
                </button>
                <a
                  href={hub.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-secondary btn-sm"
                >
                  <ExternalLink size={14} />
                  <span>Maps</span>
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
