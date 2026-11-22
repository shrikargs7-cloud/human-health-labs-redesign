import React from 'react';
import {
  Activity,
  Droplet,
  HeartPulse,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Sun,
  TestTube2,
} from 'lucide-react';
import { HEALTH_CONCERNS, TestCategory } from '../data/catalog';

interface HealthConcernsStripProps {
  activeCategory: TestCategory | 'All';
  onSelectCategory: (category: TestCategory) => void;
}

const ICON_MAP = {
  activity: Activity,
  droplet: Droplet,
  heart: HeartPulse,
  shield: ShieldCheck,
  sun: Sun,
  stethoscope: Stethoscope,
  sparkles: Sparkles,
  testtube: TestTube2,
};

export const HealthConcernsStrip: React.FC<HealthConcernsStripProps> = ({
  activeCategory,
  onSelectCategory,
}) => {
  return (
    <section className="concerns-section" aria-label="Browse by Health Concern">
      <div className="container">
        <div className="concerns-header">
          <h2 className="concerns-heading">Browse by Organ &amp; Health Concern</h2>
          <a href="#catalog" className="nav-link" style={{ fontSize: '13px', color: 'var(--brand-primary)' }}>
            View full test catalog →
          </a>
        </div>

        <div className="concerns-grid">
          {HEALTH_CONCERNS.map((concern) => {
            const Icon = ICON_MAP[concern.iconKey];
            const isActive = activeCategory === concern.id;

            return (
              <button
                key={concern.id}
                type="button"
                className={`concern-card ${isActive ? 'active' : ''}`}
                onClick={() => onSelectCategory(concern.id)}
              >
                <span className="concern-icon">
                  <Icon size={18} />
                </span>
                <span className="concern-name">{concern.label}</span>
                <span className="concern-count">{concern.subtitle}</span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
