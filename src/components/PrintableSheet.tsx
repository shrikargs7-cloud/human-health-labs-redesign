import React from 'react';
import { ConfirmedBooking } from '../context/CartContext';
import { DemoReportRecord } from '../data/catalog';
import { SmartReportDetail } from '../data/clinicalExtras';
import { SITE_CONFIG } from '../data/siteConfig';

export type PrintablePayload =
  | {
      kind: 'invoice';
      booking: ConfirmedBooking;
    }
  | {
      kind: 'report';
      record: DemoReportRecord;
      detail: SmartReportDetail;
    };

interface PrintableSheetProps {
  payload: PrintablePayload | null;
}

export const PrintableSheet: React.FC<PrintableSheetProps> = ({ payload }) => {
  if (!payload) return null;

  return (
    <div className="printable-sheet" aria-hidden="true">
      <div className="print-header">
        <div>
          <h1 style={{ fontSize: '20px', color: '#0b351e', margin: 0 }}>
            {SITE_CONFIG.brandName}
          </h1>
          <div style={{ fontSize: '11px', color: '#475b50' }}>
            {SITE_CONFIG.address} • {SITE_CONFIG.primaryPhone} • {SITE_CONFIG.email}
          </div>
          <div style={{ fontSize: '11px', fontWeight: 700, color: '#145a32' }}>
            {SITE_CONFIG.accreditation}
          </div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontWeight: 700, fontSize: '14px' }}>
            {payload.kind === 'invoice' ? 'GST TAX INVOICE & BOOKING RECEIPT' : 'OFFICIAL DIAGNOSTIC REPORT'}
          </div>
          <div style={{ fontSize: '11px', color: '#475b50' }}>
            Ref ID: {payload.kind === 'invoice' ? payload.booking.bookingId : payload.record.bookingId}
          </div>
        </div>
      </div>

      {payload.kind === 'invoice' ? (
        <div>
          <p>
            <strong>Patient:</strong> {payload.booking.patientName} ({payload.booking.phone})<br />
            <strong>Collection Slot:</strong> {payload.booking.dateLabel} • {payload.booking.timeSlot}<br />
            <strong>Address / Center:</strong> {payload.booking.address}<br />
            <strong>Payment Mode:</strong>{' '}
            {payload.booking.paymentMode === 'online' ? 'Paid Online (UPI / Card)' : 'Pay at Doorstep'}
          </p>

          <table className="print-table">
            <thead>
              <tr>
                <th>Test / Health Package</th>
                <th>Sample Type</th>
                <th>Amount (INR)</th>
              </tr>
            </thead>
            <tbody>
              {payload.booking.items.map((item) => (
                <tr key={item.cartKey}>
                  <td>{item.name}</td>
                  <td>{item.sampleType}</td>
                  <td>₹{item.price.toLocaleString('en-IN')}</td>
                </tr>
              ))}
              {payload.booking.familyDiscount > 0 && (
                <tr>
                  <td colSpan={2}>Family Bundle Discount (10% Multi-Member)</td>
                  <td>- ₹{payload.booking.familyDiscount.toLocaleString('en-IN')}</td>
                </tr>
              )}
              {payload.booking.couponDiscount && payload.booking.couponDiscount > 0 ? (
                <tr>
                  <td colSpan={2}>Promo Coupon ({payload.booking.couponCode || 'Applied'})</td>
                  <td>- ₹{payload.booking.couponDiscount.toLocaleString('en-IN')}</td>
                </tr>
              ) : null}
              {payload.booking.onlineDiscount > 0 && (
                <tr>
                  <td colSpan={2}>Online Prepaid Discount (5%)</td>
                  <td>- ₹{payload.booking.onlineDiscount.toLocaleString('en-IN')}</td>
                </tr>
              )}
              <tr>
                <td colSpan={2}>Home Sample Collection</td>
                <td>{payload.booking.collectionFee === 0 ? 'FREE' : `₹${payload.booking.collectionFee}`}</td>
              </tr>
              <tr>
                <td colSpan={2}><strong>Grand Total Payable</strong></td>
                <td><strong>₹{payload.booking.grandTotal.toLocaleString('en-IN')}</strong></td>
              </tr>
            </tbody>
          </table>

          <p style={{ fontSize: '11px', color: '#475b50' }}>
            SAC Code: 999316 (Medical &amp; Diagnostic Laboratory Services — Exempt under GST Notification No. 12/2017).
          </p>
        </div>
      ) : (
        <div>
          <p>
            <strong>Patient:</strong> {payload.record.patientName} ({payload.detail.ageGender})<br />
            <strong>Barcode:</strong> {payload.detail.barcode} • <strong>NABL ID:</strong> {payload.detail.nablId}<br />
            <strong>Collection:</strong> {payload.record.bookedDate} • {payload.record.locality}
          </p>

          <table className="print-table">
            <thead>
              <tr>
                <th>Biomarker</th>
                <th>Observed Value</th>
                <th>Biological Ref. Interval</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {payload.detail.biomarkers.map((b) => (
                <tr key={b.name}>
                  <td>
                    <strong>{b.name}</strong>
                    <div style={{ fontSize: '10px', color: '#475b50' }}>{b.category}</div>
                  </td>
                  <td>
                    <strong>
                      {b.value} {b.unit}
                    </strong>
                  </td>
                  <td>
                    {b.minRef} – {b.maxRef} {b.unit}
                  </td>
                  <td>{b.status}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <p>
            <strong>Pathologist Summary:</strong> {payload.detail.doctorSummary}
          </p>
          <div style={{ marginTop: '24px', borderTop: '1px solid #d2ddd5', paddingTop: '10px' }}>
            <strong>Electronically Signed By:</strong> {payload.detail.signedBy} ({payload.detail.verifiedAt})
          </div>
        </div>
      )}
    </div>
  );
};
