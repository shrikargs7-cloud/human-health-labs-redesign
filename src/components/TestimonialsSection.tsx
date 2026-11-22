import React from 'react';
import { MessageSquareQuote, Star } from 'lucide-react';
import { TESTIMONIALS } from '../data/catalog';

export const TestimonialsSection: React.FC = () => {
  return (
    <section className="section">
      <div className="container">
        <div className="section-header">
          <div>
            <div className="eyebrow">
              <MessageSquareQuote size={14} />
              <span>Patient Voices</span>
            </div>
            <h2 className="section-title">Trusted by Families Across Bengaluru</h2>
            <p className="section-subtitle">
              Real experiences from morning home blood draws, prescription uploads, and preventive
              full-body checkups.
            </p>
          </div>
        </div>

        <div className="testimonials-grid">
          {TESTIMONIALS.map((review) => (
            <article key={review.id} className="testimonial-card">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                <div className="stars-row" aria-label={`${review.rating} out of 5 stars`}>
                  {Array.from({ length: review.rating }).map((_, idx) => (
                    <Star key={idx} size={15} fill="currentColor" />
                  ))}
                </div>
                <span className="pill pill-green" style={{ fontSize: '11px', padding: '3px 9px' }}>
                  {review.packageBooked}
                </span>
              </div>

              <p className="testimonial-quote">&ldquo;{review.quote}&rdquo;</p>

              <div className="testimonial-author">
                <div className="author-avatar">{review.initials}</div>
                <div>
                  <div className="author-name">{review.name}</div>
                  <div className="author-meta">
                    {review.locality} • {review.verifiedDate}
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
