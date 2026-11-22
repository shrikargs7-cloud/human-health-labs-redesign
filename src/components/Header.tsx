import React, { useState } from 'react';
import {
  Clock,
  FileSearch,
  MapPin,
  Menu,
  Phone,
  ShieldCheck,
  ShoppingBag,
  Upload,
  X,
} from 'lucide-react';
import { SITE_CONFIG } from '../data/siteConfig';
import { useCart } from '../context/CartContext';
import { useLanguage } from '../context/LanguageContext';
import { Language } from '../data/translations';
import { BrandLogo } from './BrandLogo';

interface HeaderProps {
  onOpenCart: () => void;
  onOpenTracker: () => void;
  onOpenPrescription: () => void;
}

const LANG_OPTIONS: Array<{ code: Language; label: string }> = [
  { code: 'en', label: 'EN' },
  { code: 'kn', label: 'ಕನ್ನಡ' },
  { code: 'hi', label: 'हिन्दी' },
];

export const Header: React.FC<HeaderProps> = ({
  onOpenCart,
  onOpenTracker,
  onOpenPrescription,
}) => {
  const { items } = useCart();
  const { language, setLanguage, t } = useLanguage();
  const [mobileOpen, setMobileOpen] = useState(false);

  const closeMobile = () => setMobileOpen(false);

  return (
    <>
      <div className="top-strip">
        <div className="container top-strip-inner">
          <div className="top-strip-items">
            <span className="top-strip-item">
              <Clock size={14} />
              <span>{t.pickupBadge}</span>
            </span>
            <span className="top-strip-item">
              <ShieldCheck size={14} />
              <span>{t.reportsBadge}</span>
            </span>
            <span className="top-strip-item">
              <MapPin size={14} />
              <span>{SITE_CONFIG.city} Metro</span>
            </span>
          </div>

          <div className="top-strip-right">
            <div className="lang-switcher" role="group" aria-label="Language selection">
              {LANG_OPTIONS.map((opt) => (
                <button
                  key={opt.code}
                  type="button"
                  className={`lang-btn ${language === opt.code ? 'active' : ''}`}
                  onClick={() => setLanguage(opt.code)}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <a href={`tel:${SITE_CONFIG.primaryPhone.replace(/\s+/g, '')}`} className="top-strip-link">
              <Phone size={13} />
              <span className="mono">{SITE_CONFIG.primaryPhone}</span>
            </a>
          </div>
        </div>
      </div>

      <header className="site-header">
        <div className="container nav-inner">
          <a href="#top" className="brand-link">
            <BrandLogo />
          </a>

          <nav className="nav-links" aria-label="Primary Navigation">
            <a href="#packages" className="nav-link">
              {t.navPackages}
            </a>
            <a href="#catalog" className="nav-link">
              {t.navTests}
            </a>
            <a href="#centers" className="nav-link">
              {t.navCenters}
            </a>
            <a href="#doctors" className="nav-link">
              {t.navDoctors}
            </a>
            <a href="#corporate" className="nav-link">
              {t.navCorporate}
            </a>
            <a href="#faqs" className="nav-link">
              {t.navFaqs}
            </a>
          </nav>

          <div className="nav-actions">
            <button
              type="button"
              className="btn btn-ghost btn-sm nav-utility-desktop"
              onClick={onOpenTracker}
            >
              <FileSearch size={15} />
              <span>{t.trackReport}</span>
            </button>

            <button
              type="button"
              className="btn btn-secondary btn-sm nav-utility-desktop"
              onClick={onOpenPrescription}
            >
              <Upload size={15} />
              <span>{t.uploadRx}</span>
            </button>

            <button
              type="button"
              className="cart-trigger"
              onClick={onOpenCart}
              aria-label={`Open Lab Cart (${items.length} items)`}
            >
              <ShoppingBag size={16} />
              <span>Cart</span>
              <span className="cart-count">{items.length}</span>
            </button>

            <button
              type="button"
              className="btn btn-primary btn-sm nav-utility-desktop"
              onClick={onOpenCart}
            >
              {t.bookTest}
            </button>

            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="mobile-drawer">
            <div style={{ display: 'flex', gap: '8px', paddingBottom: '8px', borderBottom: '1px solid var(--border-subtle)' }}>
              {LANG_OPTIONS.map((opt) => (
                <button
                  key={opt.code}
                  type="button"
                  className={`filter-pill ${language === opt.code ? 'active' : ''}`}
                  onClick={() => setLanguage(opt.code)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <a href="#packages" onClick={closeMobile}>
              {t.navPackages}
            </a>
            <a href="#catalog" onClick={closeMobile}>
              {t.navTests}
            </a>
            <a href="#centers" onClick={closeMobile}>
              {t.navCenters}
            </a>
            <a href="#doctors" onClick={closeMobile}>
              {t.navDoctors}
            </a>
            <a href="#corporate" onClick={closeMobile}>
              {t.navCorporate}
            </a>
            <a href="#faqs" onClick={closeMobile}>
              {t.navFaqs}
            </a>
            <button
              type="button"
              className="mobile-nav-item"
              onClick={() => {
                closeMobile();
                onOpenTracker();
              }}
            >
              <span>{t.trackReport}</span>
              <FileSearch size={16} />
            </button>
            <button
              type="button"
              className="mobile-nav-item"
              onClick={() => {
                closeMobile();
                onOpenPrescription();
              }}
            >
              <span>{t.uploadRx}</span>
              <Upload size={16} />
            </button>
          </div>
        )}
      </header>
    </>
  );
};
