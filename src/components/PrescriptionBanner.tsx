import React from 'react';
import { FileText, MessageCircle, Upload } from 'lucide-react';
import { buildWhatsAppUrl } from '../data/siteConfig';

interface PrescriptionBannerProps {
  onOpenPrescription: () => void;
}

export const PrescriptionBanner: React.FC<PrescriptionBannerProps> = ({
  onOpenPrescription,
}) => {
  return (
    <section className="section" style={{ paddingTop: '52px', paddingBottom: '24px' }}>
      <div className="container">
        <div className="rx-banner">
          <div className="rx-banner-left">
            <div className="rx-icon-badge">
              <FileText size={24} />
            </div>
            <div>
              <h2 className="rx-banner-title">Have a Doctor&rsquo;s Prescription?</h2>
              <p className="rx-banner-sub">
                Skip searching individual test codes. Upload a photo or PDF of your prescription
                and our clinical coordinator will build your exact cart and confirm a 30-min pickup
                slot in 10 minutes.
              </p>
            </div>
          </div>

          <div className="rx-banner-actions">
            <button type="button" className="btn btn-primary" onClick={onOpenPrescription}>
              <Upload size={16} />
              <span>Upload Prescription</span>
            </button>
            <a
              href={buildWhatsAppUrl('Hi Human Health Labs, I want to share my doctor prescription for a lab test quote.')}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-secondary"
            >
              <MessageCircle size={16} />
              <span>WhatsApp Rx</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};
