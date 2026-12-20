import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Building2,
  Calendar,
  CheckCircle2,
  CreditCard,
  FileSearch,
  Home,
  MessageCircle,
  Plus,
  Printer,
  Stethoscope,
  Tag,
  Trash2,
  UserPlus,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { DIAGNOSTIC_TESTS, HEALTH_PACKAGES } from '../data/catalog';
import { BENGALURU_HUBS, BengaluruHub, NO_EXTRA_PRICK_ADDONS } from '../data/clinicalExtras';
import { buildWhatsAppUrl, checkBengaluruPincode, SITE_CONFIG } from '../data/siteConfig';
import { ConfirmedBooking, FamilyRelation, useCart } from '../context/CartContext';
import {
  createLiveBooking,
  createPaymentOrder,
  fetchLiveSlots,
  LiveSlotItem,
  subscribePublicEvents,
  validateCouponApi,
} from '../services/api';

interface CartBookingDrawerProps {
  isOpen: boolean;
  initialServiceMode?: { serviceType: 'home' | 'lab'; hub?: BengaluruHub } | null;
  initialReferralCode?: string;
  onClose: () => void;
  onTrackBooking: (bookingId: string) => void;
  onPrintInvoice: (booking: ConfirmedBooking) => void;
}

const TIME_SLOTS = [
  { id: 'slot-1', label: '6:30 – 7:30 AM', fastingTag: true },
  { id: 'slot-2', label: '7:30 – 8:30 AM', fastingTag: true },
  { id: 'slot-3', label: '8:30 – 10:00 AM', fastingTag: false },
  { id: 'slot-4', label: '10:00 – 12:00 PM', fastingTag: false },
  { id: 'slot-5', label: '2:00 – 4:00 PM', fastingTag: false },
  { id: 'slot-6', label: '5:00 – 7:00 PM', fastingTag: false },
];

const RELATIONS: FamilyRelation[] = ['Mother', 'Father', 'Spouse', 'Child', 'Other'];

function getNextDays(count: number) {
  const days: Array<{ key: string; label: string }> = [];
  const base = new Date();
  for (let i = 0; i < count; i++) {
    const d = new Date(base);
    d.setDate(base.getDate() + i);
    const key = d.toISOString().slice(0, 10);
    const label =
      i === 0
        ? 'Today'
        : i === 1
          ? 'Tomorrow'
          : d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
    days.push({ key, label });
  }
  return days;
}

export const CartBookingDrawer: React.FC<CartBookingDrawerProps> = ({
  isOpen,
  initialServiceMode,
  initialReferralCode,
  onClose,
  onTrackBooking,
  onPrintInvoice,
}) => {
  const {
    items,
    members,
    activeMemberId,
    setActiveMemberId,
    addFamilyMember,
    removeFamilyMember,
    assignItemMember,
    addItem,
    removeItem,
    clearCart,
    hasItem,
    subtotal,
    totalSavings,
    familyDiscount,
    distinctMemberCount,
    subtotalAfterFamilyDiscount,
    collectionFee,
    anyFastingRequired,
    amountForFreeCollection,
    recordConfirmedBooking,
  } = useCart();

  const dateOptions = useMemo(() => getNextDays(5), []);
  const [step, setStep] = useState<'cart' | 'schedule' | 'confirmed'>('cart');
  const [serviceType, setServiceType] = useState<'home' | 'lab'>('home');
  const [selectedHubId, setSelectedHubId] = useState<string>(BENGALURU_HUBS[0].id);
  const [paymentMode, setPaymentMode] = useState<'online' | 'doorstep'>('online');
  const [pincode, setPincode] = useState('560038');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [selectedDate, setSelectedDate] = useState(dateOptions[1].label);
  const [selectedSlot, setSelectedSlot] = useState(TIME_SLOTS[0].label);
  const [liveSlots, setLiveSlots] = useState<LiveSlotItem[] | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [persistedLive, setPersistedLive] = useState(false);
  const [formError, setFormError] = useState('');
  const [confirmed, setConfirmed] = useState<ConfirmedBooking | null>(null);
  const [sixMonthReminder, setSixMonthReminder] = useState(true);

  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<{
    code: string;
    discountType: 'flat' | 'percent';
    discountValue: number;
    minOrder: number;
    discount: number;
  } | null>(null);
  const [couponError, setCouponError] = useState('');
  const [couponLoading, setCouponLoading] = useState(false);
  const [referralCode, setReferralCode] = useState(initialReferralCode || '');

  const [showAddMember, setShowAddMember] = useState(false);
  const [newMemberName, setNewMemberName] = useState('');
  const [newMemberRelation, setNewMemberRelation] = useState<FamilyRelation>('Mother');

  const pincodeCheck = useMemo(() => checkBengaluruPincode(pincode), [pincode]);
  const selectedHub = BENGALURU_HUBS.find((h) => h.id === selectedHubId) || BENGALURU_HUBS[0];

  const hasScanItem = useMemo(() => items.some((i) => i.type === 'scan'), [items]);

  const effectiveCouponDiscount =
    appliedCoupon && subtotalAfterFamilyDiscount >= appliedCoupon.minOrder
      ? appliedCoupon.discountType === 'flat'
        ? Math.min(subtotalAfterFamilyDiscount, Math.round(appliedCoupon.discountValue))
        : Math.round((subtotalAfterFamilyDiscount * appliedCoupon.discountValue) / 100)
      : 0;
  const subtotalAfterCoupon = Math.max(0, subtotalAfterFamilyDiscount - effectiveCouponDiscount);
  const onlineDiscount =
    paymentMode === 'online' ? Math.round(subtotalAfterCoupon * 0.05) : 0;
  const effectiveCollectionFee = serviceType === 'lab' || hasScanItem ? 0 : collectionFee;
  const finalPayable = Math.max(
    0,
    subtotalAfterCoupon - onlineDiscount + effectiveCollectionFee
  );

  useEffect(() => {
    if (initialReferralCode) {
      setReferralCode(initialReferralCode.toUpperCase());
    }
  }, [initialReferralCode]);

  useEffect(() => {
    if (hasScanItem && serviceType !== 'lab') {
      setServiceType('lab');
    }
  }, [hasScanItem, serviceType]);

  useEffect(() => {
    if (initialServiceMode) {
      setServiceType(hasScanItem ? 'lab' : initialServiceMode.serviceType);
      if (initialServiceMode.hub) {
        setSelectedHubId(initialServiceMode.hub.id);
      }
    }
  }, [initialServiceMode, hasScanItem]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (isOpen && step === 'confirmed' && items.length > 0) {
      setStep('cart');
    }
  }, [isOpen, items.length, step]);

  const selectedDateKey =
    dateOptions.find((d) => d.label === selectedDate)?.key || dateOptions[1].key;

  useEffect(() => {
    if (!isOpen || step !== 'schedule') return;
    let active = true;
    fetchLiveSlots({
      dateKey: selectedDateKey,
      serviceType,
      pincode,
      hubId: selectedHubId,
    })
      .then((res) => {
        if (active) setLiveSlots(res.slots);
      })
      .catch(() => {
        if (active) setLiveSlots(null);
      });

    const unsub = subscribePublicEvents({
      onSlotUpdated: (payload) => {
        if (payload.dateKey === selectedDateKey) {
          setLiveSlots(payload.slots);
        }
      },
    });

    return () => {
      active = false;
      unsub();
    };
  }, [isOpen, step, selectedDateKey, serviceType, pincode, selectedHubId]);

  if (!isOpen) return null;

  const quickSuggestions = [DIAGNOSTIC_TESTS[0], DIAGNOSTIC_TESTS[4], HEALTH_PACKAGES[0]];

  const noExtraPrickSuggestions = NO_EXTRA_PRICK_ADDONS.filter(
    (addon) => !hasItem(addon.testId, activeMemberId)
  ).slice(0, 2);

  const handleAddFamilyMember = (e: React.FormEvent) => {
    e.preventDefault();
    addFamilyMember(newMemberName || newMemberRelation, newMemberRelation);
    setNewMemberName('');
    setShowAddMember(false);
  };

  const handleApplyCoupon = async (overrideCode?: string) => {
    const code = (overrideCode ?? couponInput).trim().toUpperCase();
    if (!code) {
      setCouponError('Enter a promo code to apply.');
      return;
    }
    setCouponError('');
    setCouponLoading(true);
    try {
      const res = await validateCouponApi(code, subtotalAfterFamilyDiscount);
      setAppliedCoupon({
        ...res.coupon,
        discount: res.discount,
      });
      setCouponInput(res.coupon.code);
    } catch (err) {
      setAppliedCoupon(null);
      setCouponError((err as Error).message || 'Invalid coupon code.');
    } finally {
      setCouponLoading(false);
    }
  };

  const handleConfirmBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) {
      setFormError('Please enter patient / primary contact full name.');
      return;
    }
    const cleanPhone = phone.replace(/\D/g, '');
    if (cleanPhone.length < 10) {
      setFormError('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (serviceType === 'home') {
      if (pincode.replace(/\D/g, '').length !== 6) {
        setFormError('Please enter a valid 6-digit Bengaluru pincode.');
        return;
      }
      if (address.trim().length < 8) {
        setFormError('Please enter your complete house/flat number & street address.');
        return;
      }
    }

    setFormError('');
    setSubmitting(true);

    const groupedByMember = members
      .map((m) => ({
        memberName: m.name,
        relation: m.relation,
        items: items.filter((i) => i.memberId === m.id).map((i) => i.name),
      }))
      .filter((g) => g.items.length > 0);

    const payloadItems = items.map((item) => {
      const m = members.find((mem) => mem.id === item.memberId);
      return {
        id: item.id,
        memberId: item.memberId,
        memberName: m?.name || 'Self',
        memberRelation: m?.relation || 'Self',
        name: item.name,
      };
    });

    const activeCouponCode =
      appliedCoupon && effectiveCouponDiscount > 0 ? appliedCoupon.code : undefined;
    const effectiveServiceType: 'home' | 'lab' = hasScanItem ? 'lab' : serviceType;

    try {
      let paymentRef = '';
      if (paymentMode === 'online') {
        const payOrder = await createPaymentOrder({
          serviceType: effectiveServiceType,
          paymentMode,
          couponCode: activeCouponCode,
          items: payloadItems,
        });
        paymentRef = payOrder.orderId;
      }

      const liveRes = await createLiveBooking({
        patientName: fullName.trim(),
        phone: phone.trim(),
        email: email.trim(),
        serviceType: effectiveServiceType,
        hubId: effectiveServiceType === 'lab' ? selectedHubId : undefined,
        pincode: effectiveServiceType === 'home' ? pincode : selectedHub.pincode,
        address: effectiveServiceType === 'home' ? address.trim() : selectedHub.address,
        dateKey: selectedDateKey,
        dateLabel: selectedDate,
        timeSlot: selectedSlot,
        paymentMode,
        paymentRef,
        couponCode: activeCouponCode,
        referralCode: referralCode.trim().toUpperCase() || undefined,
        sixMonthReminder: true,
        items: payloadItems,
      });

      const srv = liveRes.booking;
      const booking: ConfirmedBooking = {
        bookingId: srv.bookingId,
        patientName: srv.patientName,
        phone: srv.phone,
        email: srv.email,
        serviceType: srv.serviceType,
        hubName: srv.hubName,
        pincode: srv.pincode,
        address: srv.address,
        dateLabel: srv.dateLabel,
        timeSlot: srv.timeSlot,
        items: [...items],
        membersSummary: srv.membersSummary,
        subtotal: srv.subtotal,
        familyDiscount: srv.familyDiscount,
        couponCode: srv.couponCode || undefined,
        couponDiscount: srv.couponDiscount || 0,
        onlineDiscount: srv.onlineDiscount,
        collectionFee: srv.collectionFee,
        grandTotal: srv.grandTotal,
        paymentMode: srv.paymentMode,
        anyFastingRequired: srv.anyFastingRequired,
        sixMonthReminder: srv.sixMonthReminder,
      };

      setLiveSlots(liveRes.slots);
      setPersistedLive(true);
      recordConfirmedBooking(booking);
      setConfirmed(booking);
      setSixMonthReminder(true);
      setAppliedCoupon(null);
      setCouponInput('');
      setCouponError('');
      clearCart();
      setStep('confirmed');
    } catch (err) {
      const message = (err as Error).message || '';
      const isApiValidationOrConflict =
        message.includes('slot') ||
        message.includes('address') ||
        message.includes('mobile') ||
        message.includes('Unknown') ||
        message.includes('Coupon') ||
        message.includes('coupon');

      if (isApiValidationOrConflict) {
        setFormError(message);
        setSubmitting(false);
        return;
      }

      // Static fallback (e.g., GitHub Pages without Node API server)
      const randomCode = Math.floor(1000 + Math.random() * 9000);
      const bookingId = `HHL-2026-${randomCode}`;

      const booking: ConfirmedBooking = {
        bookingId,
        patientName: fullName.trim(),
        phone: phone.trim(),
        email: email.trim() || SITE_CONFIG.email,
        serviceType: effectiveServiceType,
        hubName: effectiveServiceType === 'lab' ? selectedHub.name : undefined,
        pincode: effectiveServiceType === 'home' ? pincode : selectedHub.pincode,
        address:
          effectiveServiceType === 'home'
            ? `${address.trim()}, Bengaluru ${pincode}`
            : selectedHub.address,
        dateLabel: selectedDate,
        timeSlot: selectedSlot,
        items: [...items],
        membersSummary: groupedByMember,
        subtotal,
        familyDiscount,
        couponCode: activeCouponCode,
        couponDiscount: effectiveCouponDiscount,
        onlineDiscount,
        collectionFee: effectiveCollectionFee,
        grandTotal: finalPayable,
        paymentMode,
        anyFastingRequired,
        sixMonthReminder: true,
      };

      setPersistedLive(false);
      recordConfirmedBooking(booking);
      setConfirmed(booking);
      setSixMonthReminder(true);
      setAppliedCoupon(null);
      setCouponInput('');
      setCouponError('');
      clearCart();
      setStep('confirmed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="drawer-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Diagnostic Cart and Booking Drawer"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="drawer-panel">
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            {step === 'schedule' && (
              <button
                type="button"
                className="modal-close-btn"
                style={{ width: '32px', height: '32px' }}
                onClick={() => setStep('cart')}
                aria-label="Back to cart"
              >
                <ArrowLeft size={16} />
              </button>
            )}
            <div>
              <h2 className="modal-title" style={{ fontSize: '20px' }}>
                {step === 'cart' && `Your Lab Cart (${items.length})`}
                {step === 'schedule' && 'Slot, Address & Payment'}
                {step === 'confirmed' && 'Booking Confirmed'}
              </h2>
            </div>
          </div>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            aria-label="Close booking drawer"
          >
            <X size={18} />
          </button>
        </div>

        <div className="drawer-body">
          {step === 'cart' && (
            <>
              {/* Family Member Selector & 10% Multi-Member Banner */}
              <div className="family-bar">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '12.5px', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                    <Users size={14} style={{ color: 'var(--brand-primary)' }} />
                    Booking For ({distinctMemberCount >= 2 ? '10% Family Discount Active!' : 'Add 2+ members for 10% Off'})
                  </span>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    style={{ padding: '4px 8px', fontSize: '12px', color: 'var(--brand-primary)' }}
                    onClick={() => setShowAddMember((prev) => !prev)}
                  >
                    <UserPlus size={13} />
                    Add Member
                  </button>
                </div>

                <div className="family-chips">
                  {members.map((m) => {
                    const isActive = m.id === activeMemberId;
                    const count = items.filter((i) => i.memberId === m.id).length;
                    return (
                      <div key={m.id} style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                        <button
                          type="button"
                          className={`family-chip ${isActive ? 'active' : ''}`}
                          onClick={() => setActiveMemberId(m.id)}
                        >
                          <span>{m.name}</span>
                          {count > 0 && <span className="mono">({count})</span>}
                        </button>
                        {m.id !== 'member-self' && (
                          <button
                            type="button"
                            onClick={() => removeFamilyMember(m.id)}
                            aria-label={`Remove family member ${m.name}`}
                            style={{ border: 'none', background: 'transparent', color: 'var(--ink-muted)', padding: '2px' }}
                          >
                            <X size={12} />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>

                {showAddMember && (
                  <form
                    onSubmit={handleAddFamilyMember}
                    style={{ display: 'flex', gap: '6px', marginTop: '10px', flexWrap: 'wrap' }}
                  >
                    <input
                      type="text"
                      className="form-input"
                      style={{ flex: 1, minWidth: '120px', padding: '7px 10px', fontSize: '13px' }}
                      placeholder="Name (e.g. Lakshmi)"
                      value={newMemberName}
                      onChange={(e) => setNewMemberName(e.target.value)}
                    />
                    <select
                      className="form-select"
                      style={{ width: '115px', padding: '7px 8px', fontSize: '13px' }}
                      value={newMemberRelation}
                      onChange={(e) => setNewMemberRelation(e.target.value as FamilyRelation)}
                    >
                      {RELATIONS.map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </select>
                    <button type="submit" className="btn btn-primary btn-sm">
                      Save
                    </button>
                  </form>
                )}
              </div>

              {items.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '16px 8px' }}>
                  <h3 style={{ fontSize: '19px', marginBottom: '8px' }}>
                    Your cart for {members.find((m) => m.id === activeMemberId)?.name || 'Self'} is empty
                  </h3>
                  <p style={{ fontSize: '13.5px', color: 'var(--ink-secondary)', marginBottom: '18px' }}>
                    Add tests or a preventive package to schedule a 30-min Bengaluru home collection.
                  </p>

                  <div style={{ textAlign: 'left', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--ink-muted)', textTransform: 'uppercase' }}>
                      Quick Add Popular Options
                    </div>
                    {quickSuggestions.map((item) => {
                      const isPkg = 'parametersCount' in item;
                      return (
                        <div
                          key={item.id}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: '12px',
                            padding: '12px',
                            borderRadius: '12px',
                            border: '1px solid var(--border-subtle)',
                            backgroundColor: 'var(--bg-canvas)',
                          }}
                        >
                          <div>
                            <div style={{ fontWeight: 700, fontSize: '14px' }}>{item.name}</div>
                            <div className="mono" style={{ fontSize: '12.5px', color: 'var(--brand-primary)' }}>
                              ₹{item.price.toLocaleString('en-IN')}
                            </div>
                          </div>
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            onClick={() =>
                              addItem({
                                id: item.id,
                                type: isPkg ? 'package' : 'test',
                                name: item.name,
                                price: item.price,
                                mrp: item.mrp,
                                fastingRequired: item.fastingRequired,
                                fastingNote: isPkg ? item.fastingHours : item.fastingNote,
                                tatHours: item.tatHours,
                                sampleType: isPkg ? item.sampleTypes.join(', ') : item.sampleType,
                              })
                            }
                          >
                            <Plus size={14} />
                            Add
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {hasScanItem ? (
                    <div className="alert-box alert-warm">
                      <AlertCircle size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
                      <div>
                        <strong>Centre Visit Scan Included:</strong> Imaging &amp; radiology scans
                        are performed at our Bengaluru diagnostic centres (₹0 collection fee).
                      </div>
                    </div>
                  ) : amountForFreeCollection > 0 ? (
                    <div className="alert-box alert-warm">
                      <AlertCircle size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
                      <div>
                        Add <strong>₹{amountForFreeCollection.toLocaleString('en-IN')}</strong> more
                        to unlock <strong>Free Home Sample Collection</strong> (otherwise ₹99 pickup
                        fee applies).
                      </div>
                    </div>
                  ) : (
                    <div className="alert-box alert-success">
                      <CheckCircle2 size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
                      <div>
                        <strong>Free Home Sample Collection Unlocked!</strong> Certified cold-chain
                        pickup included at ₹0.
                      </div>
                    </div>
                  )}

                  {anyFastingRequired && (
                    <div className="alert-box alert-warm">
                      <AlertCircle size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
                      <div>
                        <strong>Fasting Required:</strong> One or more items require 8–12 hours
                        overnight fasting. We recommend picking a <strong>6:30–8:30 AM</strong> slot.
                      </div>
                    </div>
                  )}

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {items.map((item) => {
                      const member = members.find((m) => m.id === item.memberId);
                      return (
                        <div
                          key={item.cartKey}
                          style={{
                            display: 'flex',
                            alignItems: 'flex-start',
                            justifyContent: 'space-between',
                            gap: '12px',
                            padding: '13px',
                            borderRadius: '14px',
                            border: '1px solid var(--border-subtle)',
                            backgroundColor: 'var(--bg-canvas)',
                          }}
                        >
                          <div>
                            <div style={{ fontWeight: 700, fontSize: '14px' }}>{item.name}</div>
                            <div style={{ fontSize: '12px', color: 'var(--ink-muted)', marginTop: '3px' }}>
                              {item.sampleType} • {item.tatHours} hrs
                            </div>
                            <div style={{ marginTop: '7px', display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center' }}>
                              <span className={`pill ${item.fastingRequired ? 'pill-warm' : 'pill-neutral'}`} style={{ fontSize: '11px' }}>
                                {item.fastingRequired ? item.fastingNote || 'Fasting Req.' : 'No Fasting'}
                              </span>
                              {members.length > 1 ? (
                                <select
                                  className="form-select"
                                  style={{ width: 'auto', padding: '3px 8px', fontSize: '11.5px', fontWeight: 600 }}
                                  value={item.memberId}
                                  aria-label={`Assign ${item.name} to family member`}
                                  onChange={(e) => assignItemMember(item.cartKey, e.target.value)}
                                >
                                  {members.map((m) => (
                                    <option key={m.id} value={m.id}>
                                      For: {m.name}
                                    </option>
                                  ))}
                                </select>
                              ) : (
                                <span className="pill pill-green" style={{ fontSize: '11px' }}>
                                  For: {member?.name || 'Self'}
                                </span>
                              )}
                            </div>
                          </div>

                          <div style={{ textAlign: 'right', flexShrink: 0 }}>
                            <div className="mono" style={{ fontWeight: 700, fontSize: '15px', color: 'var(--brand-deep)' }}>
                              ₹{item.price.toLocaleString('en-IN')}
                            </div>
                            <button
                              type="button"
                              onClick={() => removeItem(item.cartKey)}
                              aria-label={`Remove ${item.name}`}
                              style={{
                                marginTop: '8px',
                                border: 'none',
                                background: 'transparent',
                                color: 'var(--danger)',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '4px',
                                fontSize: '12px',
                                fontWeight: 600,
                                padding: 0,
                              }}
                            >
                              <Trash2 size={13} />
                              Remove
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* No Extra Prick Smart Add-Ons */}
                  {noExtraPrickSuggestions.length > 0 && (
                    <div className="addons-box">
                      <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--brand-deep)', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                        Smart Add-Ons • Uses Same Blood Draw (No Extra Prick)
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {noExtraPrickSuggestions.map((addon) => (
                          <div
                            key={addon.testId}
                            style={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              gap: '10px',
                              backgroundColor: '#ffffff',
                              padding: '10px 12px',
                              borderRadius: '10px',
                              border: '1px solid var(--border-subtle)',
                            }}
                          >
                            <div>
                              <div style={{ fontWeight: 700, fontSize: '13px' }}>{addon.name}</div>
                              <div style={{ fontSize: '11.5px', color: 'var(--ink-secondary)' }}>
                                {addon.reason}
                              </div>
                            </div>
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              onClick={() =>
                                addItem({
                                  id: addon.testId,
                                  type: 'test',
                                  name: addon.name,
                                  price: addon.addonPrice,
                                  mrp: addon.mrp,
                                  fastingRequired: addon.fastingRequired,
                                  fastingNote: 'No fasting required',
                                  tatHours: addon.tatHours,
                                  sampleType: addon.sampleType,
                                })
                              }
                            >
                              + ₹{addon.addonPrice}
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </>
          )}

          {step === 'schedule' && (
            <form id="booking-checkout-form" onSubmit={handleConfirmBooking}>
              <div className="segmented-toggle" role="group" aria-label="Service type">
                <button
                  type="button"
                  disabled={hasScanItem}
                  className={`segment-btn ${serviceType === 'home' ? 'active' : ''}`}
                  onClick={() => setServiceType('home')}
                >
                  <Home size={14} style={{ display: 'inline', marginRight: '6px', verticalAlign: '-2px' }} />
                  Home Collection
                </button>
                <button
                  type="button"
                  className={`segment-btn ${serviceType === 'lab' ? 'active' : ''}`}
                  onClick={() => setServiceType('lab')}
                >
                  <Building2 size={14} style={{ display: 'inline', marginRight: '6px', verticalAlign: '-2px' }} />
                  Visit Lab Center
                </button>
              </div>

              {hasScanItem && (
                <div className="alert-box alert-warm" style={{ marginBottom: '14px' }}>
                  <AlertCircle size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
                  <div>
                    <strong>Centre Visit Required:</strong> Your cart includes an imaging/radiology
                    scan. We&apos;ve switched your booking to <strong>Visit Lab Center</strong> (₹0
                    collection fee).
                  </div>
                </div>
              )}

              <div className="form-grid">
                <div className="form-field">
                  <label htmlFor="bk-name" className="form-label">
                    Primary Contact / Patient Name *
                  </label>
                  <input
                    id="bk-name"
                    type="text"
                    className="form-input"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="E.g., Aarav Sharma"
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="bk-phone" className="form-label">
                    Mobile Number (WhatsApp) *
                  </label>
                  <input
                    id="bk-phone"
                    type="tel"
                    className="form-input"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="10-digit mobile number"
                  />
                </div>

                <div className="form-field full">
                  <label htmlFor="bk-email" className="form-label">
                    Email for Digital PDF Report
                  </label>
                  <input
                    id="bk-email"
                    type="email"
                    className="form-input"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                  />
                </div>

                {serviceType === 'home' ? (
                  <>
                    <div className="form-field full">
                      <label htmlFor="bk-pincode" className="form-label">
                        Bengaluru Pincode *
                      </label>
                      <input
                        id="bk-pincode"
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        className="form-input mono"
                        value={pincode}
                        onChange={(e) => setPincode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      />
                      <span
                        className={`pincode-status ${pincodeCheck.serviceable ? 'ok' : 'warn'}`}
                        style={{ fontSize: '12px' }}
                      >
                        {pincodeCheck.message}
                      </span>
                    </div>

                    <div className="form-field full">
                      <label htmlFor="bk-address" className="form-label">
                        Complete Doorstep Address *
                      </label>
                      <textarea
                        id="bk-address"
                        rows={2}
                        className="form-textarea"
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder="Flat / Villa No., Apartment Name, Street & Landmark"
                      />
                    </div>
                  </>
                ) : (
                  <div className="form-field full">
                    <label htmlFor="bk-hub" className="form-label">
                      Select Bengaluru Diagnostic Hub
                    </label>
                    <select
                      id="bk-hub"
                      className="form-select"
                      value={selectedHubId}
                      onChange={(e) => setSelectedHubId(e.target.value)}
                    >
                      {BENGALURU_HUBS.map((h) => (
                        <option key={h.id} value={h.id}>
                          {h.name} ({h.pincode})
                        </option>
                      ))}
                    </select>
                    <div style={{ fontSize: '12px', color: 'var(--ink-secondary)', marginTop: '4px' }}>
                      {selectedHub.address} • {selectedHub.hours}
                    </div>
                  </div>
                )}

                <div className="form-field full">
                  <span className="form-label">
                    <Calendar size={13} style={{ display: 'inline', marginRight: '5px' }} />
                    Select Collection Date
                  </span>
                  <div className="date-pills">
                    {dateOptions.map((d) => (
                      <button
                        key={d.key}
                        type="button"
                        className={`slot-pill ${selectedDate === d.label ? 'active' : ''}`}
                        onClick={() => setSelectedDate(d.label)}
                      >
                        {d.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="form-field full">
                  <span className="form-label">
                    Select Preferred Time Window{' '}
                    {liveSlots && (
                      <span className="pill pill-green" style={{ fontSize: '10.5px', padding: '2px 7px', marginLeft: '6px' }}>
                        ● Real-Time Slots
                      </span>
                    )}
                  </span>
                  <div className="slots-grid">
                    {TIME_SLOTS.map((slot) => {
                      const liveMeta = liveSlots?.find((s) => s.label === slot.label);
                      const isFull = liveMeta?.status === 'full';
                      return (
                        <button
                          key={slot.id}
                          type="button"
                          disabled={isFull}
                          className={`slot-pill ${selectedSlot === slot.label ? 'active' : ''}`}
                          onClick={() => setSelectedSlot(slot.label)}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '6px' }}>
                            <span>{slot.label}</span>
                            {liveMeta && (
                              <span
                                className="mono"
                                style={{
                                  fontSize: '10.5px',
                                  color: isFull ? 'var(--danger)' : 'var(--brand-primary)',
                                }}
                              >
                                {isFull ? 'FULL' : `${liveMeta.remaining} left`}
                              </span>
                            )}
                          </div>
                          {slot.fastingTag && (
                            <div style={{ fontSize: '10.5px', color: 'var(--brand-primary)', marginTop: '2px' }}>
                              Best for fasting
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="form-field full">
                  <label htmlFor="bk-coupon" className="form-label">
                    <Tag size={13} style={{ display: 'inline', marginRight: '5px', verticalAlign: '-2px' }} />
                    Promo Coupon Code (Optional)
                  </label>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <input
                      id="bk-coupon"
                      type="text"
                      className="form-input mono"
                      style={{ flex: 1, textTransform: 'uppercase' }}
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                      placeholder="Enter HHL100 or HEALTH10"
                    />
                    {appliedCoupon ? (
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => {
                          setAppliedCoupon(null);
                          setCouponInput('');
                          setCouponError('');
                        }}
                      >
                        Remove
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        disabled={couponLoading}
                        onClick={() => void handleApplyCoupon()}
                      >
                        {couponLoading ? 'Checking...' : 'Apply'}
                      </button>
                    )}
                  </div>
                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginTop: '6px', alignItems: 'center' }}>
                    <span style={{ fontSize: '11.5px', color: 'var(--ink-muted)' }}>Try:</span>
                    {['HHL100', 'HEALTH10'].map((hint) => (
                      <button
                        key={hint}
                        type="button"
                        className="pill pill-neutral"
                        style={{ fontSize: '11px', padding: '2px 8px', cursor: 'pointer', border: '1px solid var(--border-subtle)' }}
                        onClick={() => void handleApplyCoupon(hint)}
                      >
                        {hint}
                      </button>
                    ))}
                  </div>
                  {appliedCoupon && effectiveCouponDiscount > 0 && (
                    <span style={{ fontSize: '12px', color: 'var(--brand-primary)', fontWeight: 600, marginTop: '4px', display: 'block' }}>
                      Coupon {appliedCoupon.code} applied — you save ₹{effectiveCouponDiscount.toLocaleString('en-IN')}!
                    </span>
                  )}
                  {couponError && (
                    <span className="form-error">{couponError}</span>
                  )}
                </div>

                <div className="form-field full">
                  <label htmlFor="bk-ref" className="form-label">
                    <Stethoscope size={13} style={{ display: 'inline', marginRight: '5px', verticalAlign: '-2px' }} />
                    Doctor Referral Code (Optional)
                  </label>
                  <input
                    id="bk-ref"
                    type="text"
                    className="form-input mono"
                    style={{ textTransform: 'uppercase' }}
                    value={referralCode}
                    onChange={(e) => setReferralCode(e.target.value.toUpperCase())}
                    placeholder="E.g., DOC-SHARMA"
                  />
                  {referralCode && (
                    <span style={{ fontSize: '11.5px', color: 'var(--ink-muted)', marginTop: '3px', display: 'block' }}>
                      Your report will also be shared with the referring clinic.
                    </span>
                  )}
                </div>

                <div className="form-field full">
                  <span className="form-label">Payment Mode</span>
                  <div className="segmented-toggle" style={{ marginBottom: 0 }}>
                    <button
                      type="button"
                      className={`segment-btn ${paymentMode === 'online' ? 'active' : ''}`}
                      onClick={() => setPaymentMode('online')}
                    >
                      <CreditCard size={13} style={{ display: 'inline', marginRight: '5px', verticalAlign: '-2px' }} />
                      Pay Online (Extra 5% Off)
                    </button>
                    <button
                      type="button"
                      className={`segment-btn ${paymentMode === 'doorstep' ? 'active' : ''}`}
                      onClick={() => setPaymentMode('doorstep')}
                    >
                      <Wallet size={13} style={{ display: 'inline', marginRight: '5px', verticalAlign: '-2px' }} />
                      Pay at Doorstep
                    </button>
                  </div>
                </div>

                {formError && (
                  <div className="form-field full">
                    <span className="form-error">{formError}</span>
                  </div>
                )}
              </div>
            </form>
          )}

          {step === 'confirmed' && confirmed && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div className="alert-box alert-success">
                <CheckCircle2 size={22} style={{ flexShrink: 0, marginTop: '2px' }} />
                <div>
                  <div style={{ fontSize: '16px', fontWeight: 700 }}>Sample Pickup Scheduled!</div>
                  <div className="mono" style={{ fontSize: '13px', marginTop: '4px' }}>
                    Booking ID: <strong>{confirmed.bookingId}</strong>{' '}
                    {persistedLive && (
                      <span className="pill pill-green" style={{ fontSize: '10.5px', padding: '2px 7px', marginLeft: '6px' }}>
                        Saved to Live Database
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div
                style={{
                  border: '1px solid var(--border-subtle)',
                  borderRadius: '14px',
                  padding: '15px',
                  backgroundColor: 'var(--bg-canvas)',
                  fontSize: '13.5px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '7px',
                }}
              >
                <div>
                  <strong>Primary Contact:</strong> {confirmed.patientName} ({confirmed.phone})
                </div>
                <div>
                  <strong>Slot:</strong> {confirmed.dateLabel} • {confirmed.timeSlot}
                </div>
                <div>
                  <strong>Location:</strong> {confirmed.address}
                </div>
                <div>
                  <strong>Payment Mode:</strong>{' '}
                  {confirmed.paymentMode === 'online'
                    ? 'Paid Online (UPI / Card — 5% Off Applied)'
                    : 'Pay at Doorstep (UPI / Cash after sample draw)'}
                </div>
                {confirmed.membersSummary.map((m) => (
                  <div key={m.memberName}>
                    <strong>{m.memberName}:</strong> {m.items.join(', ')}
                  </div>
                ))}
                {confirmed.couponDiscount && confirmed.couponDiscount > 0 ? (
                  <div style={{ color: 'var(--brand-primary)', fontWeight: 600 }}>
                    <strong>Promo Applied ({confirmed.couponCode}):</strong> - ₹
                    {confirmed.couponDiscount.toLocaleString('en-IN')}
                  </div>
                ) : null}
                <div className="mono" style={{ fontWeight: 700, color: 'var(--brand-deep)', paddingTop: '6px' }}>
                  Total Payable: ₹{confirmed.grandTotal.toLocaleString('en-IN')}
                </div>
              </div>

              <label
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  padding: '11px 14px',
                  borderRadius: '12px',
                  border: '1px solid var(--border-subtle)',
                  backgroundColor: '#ffffff',
                  fontSize: '13px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                <input
                  type="checkbox"
                  checked={sixMonthReminder}
                  onChange={(e) => setSixMonthReminder(e.target.checked)}
                />
                <span>Remind me on WhatsApp in 6 months for follow-up screening</span>
              </label>

              {confirmed.anyFastingRequired && (
                <div className="alert-box alert-warm">
                  <AlertCircle size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
                  <div>
                    <strong>Preparation Checklist:</strong> Fast 10–12 hours overnight (plain
                    drinking water is encouraged).
                  </div>
                </div>
              )}

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <button
                  type="button"
                  className="btn btn-primary btn-block"
                  onClick={() => {
                    onClose();
                    onTrackBooking(confirmed.bookingId);
                  }}
                >
                  <FileSearch size={16} />
                  <span>Track This Sample ({confirmed.bookingId})</span>
                </button>

                <button
                  type="button"
                  className="btn btn-secondary btn-block"
                  onClick={() => onPrintInvoice(confirmed)}
                >
                  <Printer size={16} />
                  <span>Print / Save GST Tax Invoice</span>
                </button>

                <a
                  href={buildWhatsAppUrl(
                    `Booking ID ${confirmed.bookingId} for ${confirmed.patientName} (${confirmed.dateLabel} ${confirmed.timeSlot}) - Total ₹${confirmed.grandTotal}`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-ghost btn-block"
                  style={{ borderColor: 'var(--border-subtle)' }}
                >
                  <MessageCircle size={16} />
                  <span>Send Receipt on WhatsApp</span>
                </a>
              </div>
            </div>
          )}
        </div>

        {step !== 'confirmed' && items.length > 0 && (
          <div className="drawer-footer">
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12.5px', color: 'var(--ink-secondary)', marginBottom: '3px' }}>
              <span>Tests Subtotal ({items.length})</span>
              <span className="mono">₹{subtotal.toLocaleString('en-IN')}</span>
            </div>
            {familyDiscount > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12.5px', color: 'var(--brand-primary)', fontWeight: 600, marginBottom: '3px' }}>
                <span>Family Bundle Discount (10%)</span>
                <span className="mono">- ₹{familyDiscount.toLocaleString('en-IN')}</span>
              </div>
            )}
            {effectiveCouponDiscount > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12.5px', color: 'var(--brand-primary)', fontWeight: 600, marginBottom: '3px' }}>
                <span>Promo Coupon ({appliedCoupon?.code})</span>
                <span className="mono">- ₹{effectiveCouponDiscount.toLocaleString('en-IN')}</span>
              </div>
            )}
            {step === 'schedule' && onlineDiscount > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12.5px', color: 'var(--brand-primary)', fontWeight: 600, marginBottom: '3px' }}>
                <span>Online UPI/Card Instant Off (5%)</span>
                <span className="mono">- ₹{onlineDiscount.toLocaleString('en-IN')}</span>
              </div>
            )}
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12.5px', color: 'var(--ink-secondary)', marginBottom: '8px' }}>
              <span>{serviceType === 'lab' ? 'Lab Walk-in' : 'Home Collection Fee'}</span>
              <span className="mono">
                {effectiveCollectionFee === 0 ? (
                  <strong style={{ color: 'var(--brand-primary)' }}>FREE</strong>
                ) : (
                  `₹${effectiveCollectionFee}`
                )}
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', paddingTop: '8px', borderTop: '1px solid var(--border-subtle)', marginBottom: '12px' }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: '15px' }}>Total Payable</div>
                {totalSavings + effectiveCouponDiscount > 0 && (
                  <div style={{ fontSize: '11.5px', color: 'var(--brand-primary)', fontWeight: 600 }}>
                    You save ₹{(totalSavings + effectiveCouponDiscount + (step === 'schedule' ? onlineDiscount : 0)).toLocaleString('en-IN')}
                  </div>
                )}
              </div>
              <div className="mono" style={{ fontSize: '20px', fontWeight: 700, color: 'var(--brand-deep)' }}>
                ₹{(step === 'schedule' ? finalPayable : subtotalAfterCoupon + effectiveCollectionFee).toLocaleString('en-IN')}
              </div>
            </div>

            {step === 'cart' ? (
              <button
                key="btn-to-schedule"
                type="button"
                className="btn btn-primary btn-block btn-lg"
                onClick={(e) => {
                  e.preventDefault();
                  setStep('schedule');
                }}
              >
                Continue to Slot &amp; Payment →
              </button>
            ) : (
              <button
                key="btn-confirm-booking"
                type="submit"
                form="booking-checkout-form"
                className="btn btn-primary btn-block btn-lg"
                disabled={submitting}
              >
                {submitting
                  ? 'Confirming Real-Time Slot...'
                  : `Confirm Booking (₹${finalPayable.toLocaleString('en-IN')})`}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
