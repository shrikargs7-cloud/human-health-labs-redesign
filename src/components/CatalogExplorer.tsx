import React, { useMemo, useState } from 'react';
import { Check, Clock, Plus, Search, SlidersHorizontal, TestTube2, X } from 'lucide-react';
import { DIAGNOSTIC_TESTS, TestCategory } from '../data/catalog';
import { useCart } from '../context/CartContext';
import { useLanguage } from '../context/LanguageContext';

interface CatalogExplorerProps {
  activeCategory: TestCategory | 'All';
  onChangeCategory: (category: TestCategory | 'All') => void;
  searchQuery: string;
  onChangeSearchQuery: (q: string) => void;
}

const CATEGORIES: Array<TestCategory | 'All'> = [
  'All',
  'Blood & CBC',
  'Diabetes',
  'Thyroid',
  'Heart',
  'Vitamins',
  'Liver & Kidney',
  'Hormones',
];

type SortMode = 'popular' | 'price-asc' | 'price-desc' | 'fastest';

export const CatalogExplorer: React.FC<CatalogExplorerProps> = ({
  activeCategory,
  onChangeCategory,
  searchQuery,
  onChangeSearchQuery,
}) => {
  const { addItem, removeItem, hasItem } = useCart();
  const { t } = useLanguage();
  const [noFastingOnly, setNoFastingOnly] = useState(false);
  const [sortMode, setSortMode] = useState<SortMode>('popular');
  const [showAll, setShowAll] = useState(false);

  const filteredTests = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const matched = DIAGNOSTIC_TESTS.filter((test) => {
      if (activeCategory !== 'All' && test.category !== activeCategory) {
        return false;
      }
      if (noFastingOnly && test.fastingRequired) {
        return false;
      }
      if (q) {
        const hay = `${test.name} ${test.shortDescription} ${test.code} ${test.category} ${test.parametersIncluded.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...matched].sort((a, b) => {
      if (sortMode === 'price-asc') return a.price - b.price;
      if (sortMode === 'price-desc') return b.price - a.price;
      if (sortMode === 'fastest') return a.tatHours - b.tatHours;
      // popular first
      return Number(Boolean(b.popular)) - Number(Boolean(a.popular));
    });
  }, [activeCategory, noFastingOnly, searchQuery, sortMode]);

  const visibleTests = showAll ? filteredTests : filteredTests.slice(0, 9);

  return (
    <section id="catalog" className="section section-tint">
      <div className="container">
        <div className="section-header">
          <div>
            <div className="eyebrow">
              <TestTube2 size={14} />
              <span>{t.catalogEyebrow}</span>
            </div>
            <h2 className="section-title">{t.catalogTitle}</h2>
            <p className="section-subtitle">
              Combine multiple tests in one doorstep visit. Every test shows sample type, fasting
              requirements, and guaranteed turnaround time before you book.
            </p>
          </div>
        </div>

        <div className="catalog-toolbar">
          <div className="catalog-controls-top">
            <div className="catalog-search-wrap">
              <Search size={17} className="search-input-icon" />
              <input
                type="text"
                className="search-input"
                style={{ height: '42px' }}
                value={searchQuery}
                onChange={(e) => onChangeSearchQuery(e.target.value)}
                placeholder="Filter by test name, biomarker, or code (e.g. HbA1c, Ferritin, TSH)..."
                aria-label="Filter individual tests"
              />
              {searchQuery && (
                <button
                  type="button"
                  className="search-clear-btn"
                  onClick={() => onChangeSearchQuery('')}
                  aria-label="Clear filter"
                >
                  <X size={14} />
                </button>
              )}
            </div>

            <button
              type="button"
              className={`toggle-chip ${noFastingOnly ? 'active' : ''}`}
              onClick={() => setNoFastingOnly((prev) => !prev)}
              aria-pressed={noFastingOnly}
            >
              <SlidersHorizontal size={15} />
              <span>No Fasting Required</span>
            </button>

            <select
              className="sort-select"
              value={sortMode}
              onChange={(e) => setSortMode(e.target.value as SortMode)}
              aria-label="Sort tests"
            >
              <option value="popular">Sort: Popular First</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="fastest">Fastest Reports</option>
            </select>
          </div>

          <div className="category-pills-row" role="tablist" aria-label="Test categories">
            {CATEGORIES.map((category) => (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={activeCategory === category}
                className={`filter-pill ${activeCategory === category ? 'active' : ''}`}
                onClick={() => {
                  onChangeCategory(category);
                  setShowAll(false);
                }}
              >
                {category === 'All' ? 'All Tests (28)' : category}
              </button>
            ))}
          </div>
        </div>

        <div className="catalog-status-bar">
          <span>
            Showing <strong>{visibleTests.length}</strong> of <strong>{filteredTests.length}</strong>{' '}
            matching diagnostic tests
          </span>
          {(activeCategory !== 'All' || noFastingOnly || searchQuery) && (
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => {
                onChangeCategory('All');
                setNoFastingOnly(false);
                onChangeSearchQuery('');
              }}
            >
              Reset all filters
            </button>
          )}
        </div>

        {filteredTests.length === 0 ? (
          <div className="empty-catalog-box">
            <h3 style={{ fontSize: '20px', marginBottom: '8px' }}>No matching tests found</h3>
            <p style={{ color: 'var(--ink-secondary)', marginBottom: '16px' }}>
              Try clearing your filters or searching a broader term like Thyroid, CBC, or Vitamin.
            </p>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                onChangeCategory('All');
                setNoFastingOnly(false);
                onChangeSearchQuery('');
              }}
            >
              Show All Diagnostic Tests
            </button>
          </div>
        ) : (
          <>
            <div className="tests-grid">
              {visibleTests.map((test) => {
                const inCart = hasItem(test.id);

                return (
                  <article key={test.id} className="test-card">
                    <div className="test-card-top">
                      <span className="test-code">{test.code}</span>
                      <span className="pill pill-green" style={{ fontSize: '11px', padding: '3px 9px' }}>
                        {test.category}
                      </span>
                    </div>

                    <h3 className="test-name">{test.name}</h3>
                    <p className="test-desc">{test.shortDescription}</p>

                    <div className="test-meta-pills">
                      <span className="pill pill-neutral" style={{ fontSize: '11.5px' }}>
                        <Clock size={12} />
                        {test.tatHours} hrs
                      </span>
                      <span
                        className={`pill ${test.fastingRequired ? 'pill-warm' : 'pill-neutral'}`}
                        style={{ fontSize: '11.5px' }}
                      >
                        {test.fastingRequired ? 'Fasting Req.' : 'No Fasting'}
                      </span>
                      <span className="pill pill-neutral" style={{ fontSize: '11.5px' }}>
                        {test.sampleType}
                      </span>
                    </div>

                    <div className="test-footer">
                      <div className="test-price-wrap">
                        <span className="test-price">₹{test.price.toLocaleString('en-IN')}</span>
                        <span className="test-mrp">₹{test.mrp.toLocaleString('en-IN')}</span>
                      </div>

                      <button
                        type="button"
                        className={`btn btn-sm ${inCart ? 'btn-added' : 'btn-primary'}`}
                        onClick={() => {
                          if (inCart) {
                            removeItem(test.id);
                          } else {
                            addItem({
                              id: test.id,
                              type: 'test',
                              name: test.name,
                              price: test.price,
                              mrp: test.mrp,
                              fastingRequired: test.fastingRequired,
                              fastingNote: test.fastingNote,
                              tatHours: test.tatHours,
                              sampleType: test.sampleType,
                            });
                          }
                        }}
                      >
                        {inCart ? (
                          <>
                            <Check size={14} />
                            <span>Added</span>
                          </>
                        ) : (
                          <>
                            <Plus size={14} />
                            <span>Add</span>
                          </>
                        )}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>

            {filteredTests.length > 9 && (
              <div className="catalog-more-wrap">
                <button
                  type="button"
                  className="btn btn-secondary btn-lg"
                  onClick={() => setShowAll((prev) => !prev)}
                >
                  {showAll
                    ? 'Show Fewer Tests'
                    : `Show All ${filteredTests.length} Matching Tests`}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
};
