import React from 'react';
import { CheckCircle2, Route } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

const STEPS = [
  {
    num: '01',
    title: 'Select Tests & Transparent Slot',
    desc: 'Add individual tests or a full-body package to one cart. See upfront fasting notes, sample types, and total cost with zero hidden charges.',
  },
  {
    num: '02',
    title: '30-Min Certified Home Pickup',
    desc: 'A verified phlebotomist arrives with sealed single-use sterile needles, vacutainers, and a temperature-monitored 2–8°C cold-chain carrier.',
  },
  {
    num: '03',
    title: 'Barcoded NABL Partner Testing',
    desc: 'Every vial is barcoded at your doorstep and routed to ISO 15189:2022 NABL-accredited automated diagnostic lines for high analytical precision.',
  },
  {
    num: '04',
    title: 'MD-Verified Digital Report in 6 Hrs',
    desc: 'Receive an easy-to-read encrypted PDF signed by an MD Pathologist via WhatsApp, email, and our live Report Tracker.',
  },
];

export const HowItWorksSection: React.FC = () => {
  const { t } = useLanguage();
  return (
    <section id="how-it-works" className="section">
      <div className="container">
        <div className="section-header">
          <div>
            <div className="eyebrow">
              <Route size={14} />
              <span>Seamless Diagnostic Journey</span>
            </div>
            <h2 className="section-title">{t.howTitle}</h2>
            <p className="section-subtitle">
              Designed around comfort, sterile cold-chain safety, and clinical accuracy from your
              doorstep to final pathologist sign-off.
            </p>
          </div>
        </div>

        <div className="how-grid">
          <div className="steps-list">
            {STEPS.map((step) => (
              <div key={step.num} className="step-card">
                <div className="step-number">{step.num}</div>
                <div>
                  <h3 className="step-title">{step.title}</h3>
                  <p className="step-desc">{step.desc}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="editorial-photo-card">
            <img
              src={`${import.meta.env.BASE_URL}images/home-collection.jpg`}
              alt="Certified Human Health Labs phlebotomist arriving with insulated cold-chain sample kit"
            />
            <div className="editorial-photo-caption">
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', fontWeight: 600 }}>
                <CheckCircle2 size={16} style={{ color: 'var(--brand-primary)' }} />
                2–8°C Cold-Chain &amp; Single-Use Sterile Kits
              </span>
              <span className="pill pill-green">Free on ₹599+</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
