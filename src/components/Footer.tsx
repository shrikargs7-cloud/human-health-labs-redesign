import React from 'react';
import { SITE_CONFIG } from '../data/siteConfig';
import { BrandLogo } from './BrandLogo';

interface FooterProps {
  onOpenCart: () => void;
  onOpenTracker: () => void;
  onOpenPrescription: () => void;
  onOpenPolicy: (policy: 'collection' | 'refund') => void;
  onOpenCompare: () => void;
  onOpenQuiz: () => void;
  onOpenAccreditation: () => void;
  onOpenCorporate: () => void;
  onOpenAdmin: () => void;
  onOpenPhlebo: () => void;
  onOpenDoctor: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  onOpenCart,
  onOpenTracker,
  onOpenPrescription,
  onOpenPolicy,
  onOpenCompare,
  onOpenQuiz,
  onOpenAccreditation,
  onOpenCorporate,
  onOpenAdmin,
  onOpenPhlebo,
  onOpenDoctor,
}) => {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <BrandLogo inverted />
            <p style={{ marginTop: '14px', fontSize: '14px', lineHeight: 1.6, maxWidth: '320px' }}>
              Accurate diagnostics built on clinical rigor, barcoded cold-chain sample transport,
              and compassionate doorstep care across Bengaluru.
            </p>
            <p className="mono" style={{ marginTop: '12px', fontSize: '12px', color: '#8be0ad' }}>
              {SITE_CONFIG.accreditation}
            </p>
          </div>

          <div>
            <h3 className="footer-heading">Diagnostics</h3>
            <div className="footer-links">
              <a href="#packages" className="footer-link">
                Full Body Packages
              </a>
              <button type="button" className="footer-link" onClick={onOpenCompare}>
                Compare Packages Matrix
              </button>
              <button type="button" className="footer-link" onClick={onOpenQuiz}>
                30-Sec Checkup Finder
              </button>
              <a href="#catalog" className="footer-link">
                Individual Blood Tests
              </a>
              <button type="button" className="footer-link" onClick={onOpenPrescription}>
                Upload Prescription
              </button>
              <button type="button" className="footer-link" onClick={onOpenCorporate}>
                Corporate &amp; RWA Camps
              </button>
            </div>
          </div>

          <div>
            <h3 className="footer-heading">Patient Care</h3>
            <div className="footer-links">
              <button type="button" className="footer-link" onClick={onOpenTracker}>
                Track Sample &amp; Smart Report
              </button>
              <button type="button" className="footer-link" onClick={onOpenAccreditation}>
                NABL Certificate &amp; Sample Report
              </button>
              <a href="#centers" className="footer-link">
                Bengaluru Hub Directory
              </a>
              <button
                type="button"
                className="footer-link"
                onClick={() => onOpenPolicy('collection')}
              >
                Sample Collection &amp; Fasting Guide
              </button>
              <button type="button" className="footer-link" onClick={() => onOpenPolicy('refund')}>
                Reschedule &amp; Refund Policy
              </button>
              <button type="button" className="footer-link" onClick={onOpenCart}>
                Book Family Home Collection
              </button>
              <button type="button" className="footer-link" onClick={onOpenAdmin} style={{ color: '#8be0ad', fontWeight: 600 }}>
                Lab Staff Portal (/admin)
              </button>
              <button type="button" className="footer-link" onClick={onOpenPhlebo} style={{ color: '#8be0ad', fontWeight: 600 }}>
                Phlebotomist App (/phlebo)
              </button>
              <button type="button" className="footer-link" onClick={onOpenDoctor} style={{ color: '#8be0ad', fontWeight: 600 }}>
                Doctor Portal (/doctor)
              </button>
            </div>
          </div>

          <div>
            <h3 className="footer-heading">Contact Us</h3>
            <div className="footer-links" style={{ fontSize: '14px' }}>
              <a href={`tel:${SITE_CONFIG.primaryPhone.replace(/\s+/g, '')}`} className="footer-link mono">
                {SITE_CONFIG.primaryPhone}
              </a>
              <a href={`tel:${SITE_CONFIG.secondaryPhone.replace(/\s+/g, '')}`} className="footer-link mono">
                {SITE_CONFIG.secondaryPhone}
              </a>
              <a href={`mailto:${SITE_CONFIG.email}`} className="footer-link">
                {SITE_CONFIG.email}
              </a>
              <span style={{ color: '#a9cdb7' }}>{SITE_CONFIG.hours}</span>
              <span style={{ color: '#a9cdb7', fontSize: '13px' }}>{SITE_CONFIG.address}</span>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© 2026 {SITE_CONFIG.brandName}. All Rights Reserved.</span>
          <span>Indiranagar • Koramangala • HSR • Whitefield • Jayanagar</span>
        </div>
      </div>
    </footer>
  );
};
