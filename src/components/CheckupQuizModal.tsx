import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Sparkles, X } from 'lucide-react';
import { DIAGNOSTIC_TESTS, HEALTH_PACKAGES } from '../data/catalog';
import { CartItemInput, useCart } from '../context/CartContext';

interface CheckupQuizModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCompleteToCart: () => void;
}

const AGE_GROUPS = ['18–30 yrs', '31–45 yrs', '46–59 yrs', '60+ yrs'] as const;
const GENDERS = ['Female', 'Male', 'Prefer not to say'] as const;
const GOAL_OPTIONS = [
  'Annual Full Baseline',
  'Fatigue / Hairfall',
  'Diabetes / Blood Sugar',
  'Heart & Cholesterol',
  'Thyroid / Weight',
  'Vitamin D & B12',
  'PCOS / Hormones',
];

export const CheckupQuizModal: React.FC<CheckupQuizModalProps> = ({
  isOpen,
  onClose,
  onCompleteToCart,
}) => {
  const { addItem } = useCart();
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [ageGroup, setAgeGroup] = useState<string>('31–45 yrs');
  const [gender, setGender] = useState<string>('Female');
  const [goals, setGoals] = useState<string[]>(['Annual Full Baseline']);
  const [fastingOk, setFastingOk] = useState<boolean>(true);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const toggleGoal = (goal: string) => {
    setGoals((prev) =>
      prev.includes(goal) ? prev.filter((g) => g !== goal) : [...prev, goal]
    );
  };

  const buildRecommendation = (): {
    headline: string;
    rationale: string;
    items: CartItemInput[];
  } => {
    if (!fastingOk) {
      const noFastTests = ['test-cbc', 'test-hba1c', 'test-thyroid-total', 'test-vit-d']
        .map((id) => DIAGNOSTIC_TESTS.find((t) => t.id === id))
        .filter((t): t is NonNullable<typeof t> => Boolean(t))
        .map((t) => ({
          id: t.id,
          type: 'test' as const,
          name: t.name,
          price: t.price,
          mrp: t.mrp,
          fastingRequired: t.fastingRequired,
          fastingNote: t.fastingNote,
          tatHours: t.tatHours,
          sampleType: t.sampleType,
        }));

      return {
        headline: 'Zero-Fasting Anytime Screening Bundle',
        rationale:
          'Curated specifically because you prefer no overnight fasting: covers 3-month HbA1c sugar, Thyroid, Complete Blood Count, and Vitamin D at any hour of the day.',
        items: noFastTests,
      };
    }

    let pkgId = 'pkg-full-body-84';
    if (ageGroup === '60+ yrs') {
      pkgId = 'pkg-senior-complete';
    } else if (goals.includes('Heart & Cholesterol') && !goals.includes('Annual Full Baseline')) {
      pkgId = 'pkg-heart-care';
    } else if (goals.includes('Diabetes / Blood Sugar') && !goals.includes('Annual Full Baseline')) {
      pkgId = 'pkg-diabetes-care';
    } else if (
      gender === 'Female' &&
      (goals.includes('Fatigue / Hairfall') || goals.includes('PCOS / Hormones'))
    ) {
      pkgId = 'pkg-womens-wellness';
    } else if (ageGroup === '18–30 yrs' && goals.length === 1 && goals[0] === 'Annual Full Baseline') {
      pkgId = 'pkg-wellness-basic';
    }

    const pkg = HEALTH_PACKAGES.find((p) => p.id === pkgId) || HEALTH_PACKAGES[0];
    const items: CartItemInput[] = [
      {
        id: pkg.id,
        type: 'package',
        name: pkg.name,
        price: pkg.price,
        mrp: pkg.mrp,
        fastingRequired: pkg.fastingRequired,
        fastingNote: pkg.fastingHours,
        tatHours: pkg.tatHours,
        sampleType: pkg.sampleTypes.join(', '),
      },
    ];

    if (goals.includes('PCOS / Hormones')) {
      const pcos = DIAGNOSTIC_TESTS.find((t) => t.id === 'test-pcos-panel');
      if (pcos) {
        items.push({
          id: pcos.id,
          type: 'test',
          name: pcos.name,
          price: pcos.price,
          mrp: pcos.mrp,
          fastingRequired: pcos.fastingRequired,
          fastingNote: pcos.fastingNote,
          tatHours: pcos.tatHours,
          sampleType: pcos.sampleType,
        });
      }
    }

    if (pkg.id === 'pkg-wellness-basic' && goals.includes('Vitamin D & B12')) {
      const vitD = DIAGNOSTIC_TESTS.find((t) => t.id === 'test-vit-d');
      if (vitD) {
        items.push({
          id: vitD.id,
          type: 'test',
          name: vitD.name,
          price: vitD.price,
          mrp: vitD.mrp,
          fastingRequired: vitD.fastingRequired,
          fastingNote: vitD.fastingNote,
          tatHours: vitD.tatHours,
          sampleType: vitD.sampleType,
        });
      }
    }

    return {
      headline: pkg.name,
      rationale: `Matched for ${ageGroup} (${gender}) prioritizing ${goals.join(', ') || 'preventive wellness'} with morning home sample collection.`,
      items,
    };
  };

  const recommendation = buildRecommendation();
  const totalBundlePrice = recommendation.items.reduce((s, i) => s + i.price, 0);
  const totalBundleMrp = recommendation.items.reduce((s, i) => s + i.mrp, 0);

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quiz-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-panel" style={{ maxWidth: '640px' }}>
        <div className="modal-header">
          <div>
            <div className="eyebrow" style={{ marginBottom: '4px' }}>
              <Sparkles size={13} />
              <span>30-Second Clinical Recommender</span>
            </div>
            <h2 id="quiz-modal-title" className="modal-title">
              Find Your Ideal Health Checkup
            </h2>
          </div>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            aria-label="Close checkup quiz"
          >
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          <div className="quiz-progress">
            {[1, 2, 3, 4].map((s) => (
              <div
                key={s}
                className={`quiz-progress-bar ${step >= s ? 'active' : ''}`}
              />
            ))}
          </div>

          {step === 1 && (
            <div>
              <h3 style={{ fontSize: '19px', marginBottom: '12px' }}>
                1. Who is this diagnostic checkup for?
              </h3>
              <div style={{ marginBottom: '16px' }}>
                <div className="form-label" style={{ marginBottom: '8px' }}>
                  Age Group
                </div>
                <div className="quiz-options-grid">
                  {AGE_GROUPS.map((age) => (
                    <button
                      key={age}
                      type="button"
                      className={`quiz-option-btn ${ageGroup === age ? 'active' : ''}`}
                      onClick={() => setAgeGroup(age)}
                    >
                      {age}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="form-label" style={{ marginBottom: '8px' }}>
                  Biological Sex (for reference ranges)
                </div>
                <div className="quiz-options-grid">
                  {GENDERS.map((g) => (
                    <button
                      key={g}
                      type="button"
                      className={`quiz-option-btn ${gender === g ? 'active' : ''}`}
                      onClick={() => setGender(g)}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div>
              <h3 style={{ fontSize: '19px', marginBottom: '6px' }}>
                2. Select health priorities or symptoms
              </h3>
              <p style={{ fontSize: '13.5px', color: 'var(--ink-secondary)', marginBottom: '14px' }}>
                Choose one or more areas you want evaluated.
              </p>
              <div className="quiz-options-grid">
                {GOAL_OPTIONS.map((goal) => (
                  <button
                    key={goal}
                    type="button"
                    className={`quiz-option-btn ${goals.includes(goal) ? 'active' : ''}`}
                    onClick={() => toggleGoal(goal)}
                  >
                    {goal}
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 3 && (
            <div>
              <h3 style={{ fontSize: '19px', marginBottom: '6px' }}>
                3. Do you prefer an overnight fasting or non-fasting panel?
              </h3>
              <p style={{ fontSize: '13.5px', color: 'var(--ink-secondary)', marginBottom: '14px' }}>
                Fasting enables Lipid Cholesterol &amp; Fasting Glucose accuracy; non-fasting lets
                you test any time of day.
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <button
                  type="button"
                  className={`quiz-option-btn ${fastingOk ? 'active' : ''}`}
                  style={{ textAlign: 'left', padding: '14px 16px' }}
                  onClick={() => setFastingOk(true)}
                >
                  <strong>Morning Fasting OK (6:30–8:30 AM)</strong>
                  <div style={{ fontSize: '12.5px', color: 'var(--ink-secondary)', marginTop: '3px' }}>
                    Recommended for Comprehensive Full Body, Lipid &amp; Diabetes packages
                  </div>
                </button>
                <button
                  type="button"
                  className={`quiz-option-btn ${!fastingOk ? 'active' : ''}`}
                  style={{ textAlign: 'left', padding: '14px 16px' }}
                  onClick={() => setFastingOk(false)}
                >
                  <strong>No Fasting (Anytime Sample)</strong>
                  <div style={{ fontSize: '12.5px', color: 'var(--ink-secondary)', marginTop: '3px' }}>
                    Focuses on CBC, HbA1c (90-day sugar), Thyroid &amp; Vitamin D
                  </div>
                </button>
              </div>
            </div>
          )}

          {step === 4 && (
            <div>
              <div className="alert-box alert-success" style={{ marginBottom: '14px' }}>
                <CheckCircle2 size={20} style={{ flexShrink: 0, marginTop: '2px' }} />
                <div>
                  <strong>Recommended: {recommendation.headline}</strong>
                  <p style={{ marginTop: '4px' }}>{recommendation.rationale}</p>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {recommendation.items.map((item) => (
                  <div
                    key={item.id}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '12px 14px',
                      borderRadius: '12px',
                      border: '1px solid var(--border-subtle)',
                      backgroundColor: 'var(--bg-canvas)',
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '14px' }}>{item.name}</div>
                      <div style={{ fontSize: '12px', color: 'var(--ink-muted)' }}>
                        {item.fastingNote || 'Standard prep'} • {item.tatHours}h digital report
                      </div>
                    </div>
                    <span className="mono" style={{ fontWeight: 700, color: 'var(--brand-deep)' }}>
                      ₹{item.price.toLocaleString('en-IN')}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="modal-footer">
          {step > 1 ? (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setStep((prev) => (prev - 1) as 1 | 2 | 3 | 4)}
            >
              <ArrowLeft size={15} />
              Back
            </button>
          ) : (
            <span style={{ fontSize: '13px', color: 'var(--ink-muted)' }}>Step 1 of 3</span>
          )}

          {step < 4 ? (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setStep((prev) => (prev + 1) as 1 | 2 | 3 | 4)}
            >
              <span>{step === 3 ? 'See My Recommendation' : 'Continue'}</span>
              <ArrowRight size={15} />
            </button>
          ) : (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                recommendation.items.forEach((item) => addItem(item));
                setStep(1);
                onClose();
                onCompleteToCart();
              }}
            >
              Add Bundle (₹{totalBundlePrice.toLocaleString('en-IN')}{' '}
              <span style={{ textDecoration: 'line-through', opacity: 0.75, fontSize: '12px' }}>
                ₹{totalBundleMrp.toLocaleString('en-IN')}
              </span>
              ) →
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
