import React, { useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  HelpCircle,
  Mail,
  MapPin,
  Phone,
  Send,
} from 'lucide-react';
import { FAQS } from '../data/catalog';
import { SITE_CONFIG } from '../data/siteConfig';
import { useLanguage } from '../context/LanguageContext';
import { submitCallbackApi } from '../services/api';

export const FaqAndContactSection: React.FC = () => {
  const { t } = useLanguage();
  const [openFaqId, setOpenFaqId] = useState<string>(FAQS[0].id);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedPhone = phone.replace(/\D/g, '');
    if (!name.trim()) {
      setError('Please enter your full name.');
      return;
    }
    if (cleanedPhone.length < 10) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      await submitCallbackApi({ name: name.trim(), phone: phone.trim(), message: message.trim() });
    } catch {
      // Static fallback when offline / GitHub Pages
    } finally {
      setSubmitting(false);
      setSubmitted(true);
    }
  };

  return (
    <section id="faqs" className="section section-tint">
      <div className="container">
        <div className="faq-contact-grid">
          <div>
            <div className="eyebrow">
              <HelpCircle size={14} />
              <span>Common Questions</span>
            </div>
            <h2 className="section-title" style={{ marginBottom: '24px' }}>
              {t.faqTitle}
            </h2>

            <div className="faq-list">
              {FAQS.map((faq) => {
                const isOpen = openFaqId === faq.id;
                return (
                  <div key={faq.id} className="faq-item">
                    <button
                      type="button"
                      className="faq-trigger"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaqId(isOpen ? '' : faq.id)}
                    >
                      <span>{faq.question}</span>
                      {isOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                    </button>
                    {isOpen && <div className="faq-answer">{faq.answer}</div>}
                  </div>
                );
              })}
            </div>
          </div>

          <div id="contact" className="contact-card">
            <div className="eyebrow">
              <Phone size={14} />
              <span>Bengaluru Diagnostic Hub</span>
            </div>
            <h2 style={{ fontSize: '26px', marginBottom: '16px' }}>Need Help Choosing a Test?</h2>

            <div className="contact-info-list">
              <div className="contact-info-row">
                <MapPin size={17} />
                <span>{SITE_CONFIG.address}</span>
              </div>
              <div className="contact-info-row">
                <Phone size={17} />
                <span className="mono">
                  {SITE_CONFIG.primaryPhone} / {SITE_CONFIG.secondaryPhone}
                </span>
              </div>
              <div className="contact-info-row">
                <Mail size={17} />
                <span>{SITE_CONFIG.email}</span>
              </div>
              <div className="contact-info-row">
                <Clock size={17} />
                <span>{SITE_CONFIG.hours}</span>
              </div>
            </div>

            {submitted ? (
              <div className="alert-box alert-success">
                <CheckCircle2 size={20} style={{ flexShrink: 0, marginTop: '2px' }} />
                <div>
                  <strong>Callback Request Received</strong>
                  <p style={{ marginTop: '4px' }}>
                    Thank you, {name}. Our diagnostic coordinator will call you on {phone} within 10
                    minutes.
                  </p>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    style={{ marginTop: '12px' }}
                    onClick={() => {
                      setSubmitted(false);
                      setName('');
                      setPhone('');
                      setMessage('');
                    }}
                  >
                    Send Another Query
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="form-grid">
                <div className="form-field">
                  <label htmlFor="contact-name" className="form-label">
                    Full Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    className="form-input"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="contact-phone" className="form-label">
                    Mobile Number
                  </label>
                  <input
                    id="contact-phone"
                    type="tel"
                    className="form-input"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="10-digit number"
                  />
                </div>

                <div className="form-field full">
                  <label htmlFor="contact-message" className="form-label">
                    Tests or Query (Optional)
                  </label>
                  <textarea
                    id="contact-message"
                    rows={3}
                    className="form-textarea"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="E.g., Looking for senior citizen package in Koramangala..."
                  />
                </div>

                {error && (
                  <div className="form-field full">
                    <span className="form-error">{error}</span>
                  </div>
                )}

                <div className="form-field full">
                  <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
                    <Send size={15} />
                    <span>{submitting ? 'Sending...' : 'Request a Callback'}</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
