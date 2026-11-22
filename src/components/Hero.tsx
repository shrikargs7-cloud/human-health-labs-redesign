import React, { useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Clock,
  MapPin,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Upload,
  X,
} from 'lucide-react';
import { DIAGNOSTIC_TESTS, HEALTH_PACKAGES } from '../data/catalog';
import { checkBengaluruPincode } from '../data/siteConfig';
import { useCart } from '../context/CartContext';
import { useLanguage } from '../context/LanguageContext';

interface HeroProps {
  onOpenPrescription: () => void;
  onOpenQuiz: () => void;
  onSelectSearchCatalog: (query: string) => void;
}

const QUICK_SEARCH_TAGS = ['CBC', 'Full Body Checkup', 'Thyroid', 'Vitamin D', 'HbA1c', 'Lipid Profile'];

export const Hero: React.FC<HeroProps> = ({
  onOpenPrescription,
  onOpenQuiz,
  onSelectSearchCatalog,
}) => {
  const { addItem, removeItem, hasItem } = useCart();
  const { t } = useLanguage();
  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);
  const [pincode, setPincode] = useState('560038');

  const pincodeResult = useMemo(() => checkBengaluruPincode(pincode), [pincode]);

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];

    const pkgMatches = HEALTH_PACKAGES.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.tagline.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
    ).map((p) => ({
      id: p.id,
      type: 'package' as const,
      name: p.name,
      subtitle: `${p.parametersCount} Parameters • ${p.fastingRequired ? p.fastingHours : 'No fasting'}`,
      price: p.price,
      mrp: p.mrp,
      tatHours: p.tatHours,
      fastingRequired: p.fastingRequired,
      fastingNote: p.fastingHours,
      sampleType: p.sampleTypes.join(', '),
    }));

    const testMatches = DIAGNOSTIC_TESTS.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.shortDescription.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        t.code.toLowerCase().includes(q)
    ).map((t) => ({
      id: t.id,
      type: 'test' as const,
      name: t.name,
      subtitle: `${t.sampleType} • ${t.fastingNote}`,
      price: t.price,
      mrp: t.mrp,
      tatHours: t.tatHours,
      fastingRequired: t.fastingRequired,
      fastingNote: t.fastingNote,
      sampleType: t.sampleType,
    }));

    return [...pkgMatches, ...testMatches].slice(0, 8);
  }, [query]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      onSelectSearchCatalog(query.trim());
    }
  };

  return (
    <section id="top" className="hero">
      <div className="container hero-grid">
        <div>
          <div className="hero-trust-row">
            <span className="pill pill-green">
              <ShieldCheck size={14} />
              {t.heroPillNabl}
            </span>
            <span className="pill pill-warm">
              <Clock size={14} />
              {t.heroPillPickup}
            </span>
          </div>

          <h1 className="hero-title">
            {t.heroTitleStart}
            <em>{t.heroTitleEm}</em>
            {t.heroTitleEnd}
          </h1>

          <p className="hero-lead">{t.heroLead}</p>

          <div className="hero-search-card">
            <form onSubmit={handleSearchSubmit} className="hero-search-row">
              <div className="search-input-wrap">
                <Search size={18} className="search-input-icon" />
                <input
                  type="text"
                  className="search-input"
                  value={query}
                  onFocus={() => setFocused(true)}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setFocused(true);
                  }}
                  placeholder={t.searchPlaceholder}
                  aria-label="Search tests or packages"
                />
                {query && (
                  <button
                    type="button"
                    className="search-clear-btn"
                    onClick={() => setQuery('')}
                    aria-label="Clear search"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>
              <button type="submit" className="btn btn-primary">
                {t.findTestsBtn}
              </button>
            </form>

            <div className="quick-tags">
              <span className="quick-tags-label">Popular:</span>
              {QUICK_SEARCH_TAGS.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  className="quick-tag-btn"
                  onClick={() => {
                    setQuery(tag);
                    setFocused(true);
                  }}
                >
                  {tag}
                </button>
              ))}
            </div>

            {focused && query.trim().length > 0 && (
              <div className="hero-search-dropdown" role="listbox" aria-label="Search results">
                {searchResults.length === 0 ? (
                  <div style={{ padding: '16px', textAlign: 'center', fontSize: '14px', color: 'var(--ink-secondary)' }}>
                    No direct match for &ldquo;{query}&rdquo;. Try uploading your prescription for an exact quote.
                  </div>
                ) : (
                  searchResults.map((item) => {
                    const added = hasItem(item.id);
                    return (
                      <div key={item.id} className="search-result-item">
                        <div className="search-result-main">
                          <div className="search-result-title">
                            <span>{item.name}</span>
                            <span className="pill pill-neutral" style={{ fontSize: '11px', padding: '2px 8px' }}>
                              {item.type === 'package' ? 'Package' : 'Test'} • {item.tatHours}h TAT
                            </span>
                          </div>
                          <div className="search-result-meta">{item.subtitle}</div>
                        </div>

                        <div className="search-result-right">
                          <span className="search-result-price">₹{item.price.toLocaleString('en-IN')}</span>
                          <button
                            type="button"
                            className={`btn btn-sm ${added ? 'btn-added' : 'btn-primary'}`}
                            onClick={() => {
                              if (added) {
                                removeItem(item.id);
                              } else {
                                addItem({
                                  id: item.id,
                                  type: item.type,
                                  name: item.name,
                                  price: item.price,
                                  mrp: item.mrp,
                                  fastingRequired: item.fastingRequired,
                                  fastingNote: item.fastingNote,
                                  tatHours: item.tatHours,
                                  sampleType: item.sampleType,
                                });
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
                                Add
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            )}
          </div>

          <div className="pincode-check-bar">
            <MapPin size={16} style={{ color: 'var(--brand-primary)', flexShrink: 0 }} />
            <label htmlFor="hero-pincode" style={{ fontSize: '13px', fontWeight: 600 }}>
              Check pickup:
            </label>
            <input
              id="hero-pincode"
              type="text"
              inputMode="numeric"
              maxLength={6}
              value={pincode}
              onChange={(e) => setPincode(e.target.value.replace(/\D/g, '').slice(0, 6))}
              className="pincode-input"
              placeholder="560038"
            />
            <span className={`pincode-status ${pincodeResult.serviceable ? 'ok' : 'warn'}`}>
              <CheckCircle2 size={15} />
              <span>{pincodeResult.message}</span>
            </span>
          </div>

          <div className="hero-cta-row">
            <a href="#packages" className="btn btn-primary">
              {t.explorePackagesBtn}
            </a>
            <button type="button" className="btn btn-secondary" onClick={onOpenQuiz}>
              <Sparkles size={16} />
              {t.quizBtn}
            </button>
            <button
              type="button"
              className="btn btn-ghost"
              style={{ borderColor: 'var(--border-subtle)', backgroundColor: '#ffffff' }}
              onClick={onOpenPrescription}
            >
              <Upload size={16} />
              {t.uploadRxBtn}
            </button>
          </div>
        </div>

        <div className="hero-media-wrap">
          <div className="hero-image-frame">
            <img
              src={`${import.meta.env.BASE_URL}images/hero-lab.jpg`}
              alt="Clinical pathologist inspecting barcoded diagnostic sample vials in a sunlit laboratory"
            />
          </div>

          <div className="hero-float-card hero-float-top">
            <div className="float-icon-circle">
              <Star size={18} fill="currentColor" style={{ color: 'var(--accent-warm)' }} />
            </div>
            <div>
              <div className="float-title">4.9 / 5 Patient Rating</div>
              <div className="float-sub">Verified Bengaluru Home Visits</div>
            </div>
          </div>

          <div className="hero-float-card hero-float-bottom">
            <div className="float-icon-circle">
              <Clock size={18} />
            </div>
            <div>
              <div className="float-title">Reports in 6 Hours</div>
              <div className="float-sub">Free home pickup on ₹599+</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
