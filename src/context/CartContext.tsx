import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { SITE_CONFIG } from '../data/siteConfig';
import { DemoReportRecord, DEMO_REPORTS } from '../data/catalog';

export type FamilyRelation = 'Self' | 'Mother' | 'Father' | 'Spouse' | 'Child' | 'Other';

export interface FamilyMember {
  id: string;
  name: string;
  relation: FamilyRelation;
  age?: string;
}

export interface CartItemInput {
  id: string;
  type: 'package' | 'test' | 'scan';
  name: string;
  price: number;
  mrp: number;
  fastingRequired: boolean;
  fastingNote?: string;
  tatHours: number;
  sampleType: string;
}

export interface CartItem extends CartItemInput {
  cartKey: string;
  memberId: string;
}

export interface ConfirmedBooking {
  bookingId: string;
  patientName: string;
  phone: string;
  email: string;
  serviceType: 'home' | 'lab';
  hubName?: string;
  pincode: string;
  address: string;
  dateLabel: string;
  timeSlot: string;
  items: CartItem[];
  membersSummary: Array<{ memberName: string; relation: string; items: string[] }>;
  subtotal: number;
  familyDiscount: number;
  couponCode?: string;
  couponDiscount?: number;
  onlineDiscount: number;
  collectionFee: number;
  grandTotal: number;
  paymentMode: 'online' | 'doorstep';
  anyFastingRequired: boolean;
  sixMonthReminder: boolean;
}

interface CartContextValue {
  items: CartItem[];
  members: FamilyMember[];
  activeMemberId: string;
  setActiveMemberId: (id: string) => void;
  addFamilyMember: (name: string, relation: FamilyRelation, age?: string) => string;
  removeFamilyMember: (id: string) => void;
  assignItemMember: (cartKey: string, newMemberId: string) => void;
  addItem: (item: CartItemInput, memberId?: string) => void;
  removeItem: (idOrCartKey: string) => void;
  toggleItem: (item: CartItemInput, memberId?: string) => void;
  clearCart: () => void;
  hasItem: (id: string, memberId?: string) => boolean;
  subtotal: number;
  mrpTotal: number;
  totalSavings: number;
  distinctMemberCount: number;
  familyDiscount: number;
  subtotalAfterFamilyDiscount: number;
  collectionFee: number;
  grandTotal: number;
  computeOnlineDiscount: (paymentMode: 'online' | 'doorstep') => number;
  anyFastingRequired: boolean;
  maxTatHours: number;
  amountForFreeCollection: number;
  sessionBookings: Record<string, DemoReportRecord>;
  recordConfirmedBooking: (booking: ConfirmedBooking) => void;
}

const CART_STORAGE_KEY = 'hhl_cart_v2';
const MEMBERS_STORAGE_KEY = 'hhl_members_v2';

const DEFAULT_MEMBERS: FamilyMember[] = [
  { id: 'member-self', name: 'Self', relation: 'Self' },
];

const CartContext = createContext<CartContextValue | null>(null);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [members, setMembers] = useState<FamilyMember[]>(() => {
    try {
      const saved = localStorage.getItem(MEMBERS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Ignore storage errors
    }
    return DEFAULT_MEMBERS;
  });

  const [activeMemberId, setActiveMemberId] = useState<string>('member-self');

  const [items, setItems] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignore storage errors
    }
    return [];
  });

  const [sessionBookings, setSessionBookings] = useState<Record<string, DemoReportRecord>>(() => ({
    ...DEMO_REPORTS,
  }));

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage errors
    }
  }, [items]);

  useEffect(() => {
    try {
      localStorage.setItem(MEMBERS_STORAGE_KEY, JSON.stringify(members));
    } catch {
      // Ignore storage errors
    }
  }, [members]);

  const addFamilyMember = (name: string, relation: FamilyRelation, age?: string): string => {
    const newId = `member-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const cleanName = name.trim() || relation;
    setMembers((prev) => [...prev, { id: newId, name: cleanName, relation, age: age?.trim() }]);
    setActiveMemberId(newId);
    return newId;
  };

  const removeFamilyMember = (id: string) => {
    if (id === 'member-self') return;
    setMembers((prev) => prev.filter((m) => m.id !== id));
    setItems((prev) => prev.filter((item) => item.memberId !== id));
    if (activeMemberId === id) {
      setActiveMemberId('member-self');
    }
  };

  const assignItemMember = (cartKey: string, newMemberId: string) => {
    setItems((prev) => {
      const target = prev.find((i) => i.cartKey === cartKey);
      if (!target) return prev;
      const nextKey = `${target.id}::${newMemberId}`;
      const alreadyExists = prev.some((i) => i.cartKey === nextKey);
      if (alreadyExists) {
        return prev.filter((i) => i.cartKey !== cartKey);
      }
      return prev.map((i) =>
        i.cartKey === cartKey ? { ...i, memberId: newMemberId, cartKey: nextKey } : i
      );
    });
  };

  const addItem = (item: CartItemInput, memberId?: string) => {
    const targetMember = memberId || activeMemberId || 'member-self';
    const cartKey = `${item.id}::${targetMember}`;
    setItems((prev) =>
      prev.some((existing) => existing.cartKey === cartKey)
        ? prev
        : [...prev, { ...item, memberId: targetMember, cartKey }]
    );
  };

  const removeItem = (idOrCartKey: string) => {
    setItems((prev) =>
      prev.filter((item) => {
        if (item.cartKey === idOrCartKey) return false;
        if (item.id === idOrCartKey && item.memberId === activeMemberId) return false;
        return item.id !== idOrCartKey;
      })
    );
  };

  const toggleItem = (item: CartItemInput, memberId?: string) => {
    const targetMember = memberId || activeMemberId || 'member-self';
    const cartKey = `${item.id}::${targetMember}`;
    setItems((prev) =>
      prev.some((existing) => existing.cartKey === cartKey)
        ? prev.filter((existing) => existing.cartKey !== cartKey)
        : [...prev, { ...item, memberId: targetMember, cartKey }]
    );
  };

  const clearCart = () => setItems([]);

  const hasItem = (id: string, memberId?: string) => {
    if (memberId) {
      return items.some((item) => item.id === id && item.memberId === memberId);
    }
    return (
      items.some((item) => item.id === id && item.memberId === activeMemberId) ||
      items.some((item) => item.id === id)
    );
  };

  const recordConfirmedBooking = (booking: ConfirmedBooking) => {
    const newReportRecord: DemoReportRecord = {
      bookingId: booking.bookingId,
      patientName:
        booking.membersSummary.length > 1
          ? `${booking.patientName} (+${booking.membersSummary.length - 1} family)`
          : booking.patientName,
      bookedDate: `${booking.dateLabel}, ${booking.timeSlot}`,
      locality:
        booking.serviceType === 'home'
          ? `Home Collection (${booking.pincode})`
          : booking.hubName || 'Indiranagar Hub Visit',
      items: booking.items.map((i) => i.name),
      status: 'Sample Collected',
      steps: [
        {
          title: 'Booking Confirmed',
          detail: `${booking.items.length} item(s) • ${booking.paymentMode === 'online' ? 'Paid Online (UPI/Card)' : 'Pay at Doorstep'} • ₹${booking.grandTotal.toLocaleString('en-IN')}`,
          time: 'Just now',
          state: 'done',
        },
        {
          title:
            booking.serviceType === 'home'
              ? 'Phlebotomist Dispatch Scheduled'
              : 'Lab Desk Check-in Scheduled',
          detail: `${booking.dateLabel} • ${booking.timeSlot}`,
          time: 'Upcoming',
          state: 'current',
        },
        {
          title: 'NABL Lab Processing',
          detail: 'Automated barcoded analysis & dual QC',
          time: 'Pending pickup',
          state: 'pending',
        },
        {
          title: 'MD Pathologist Sign-off & Release',
          detail: 'Encrypted PDF delivered on WhatsApp & Email',
          time: 'Pending',
          state: 'pending',
        },
      ],
    };

    setSessionBookings((prev) => ({
      ...prev,
      [booking.bookingId]: newReportRecord,
    }));
  };

  const totals = useMemo(() => {
    const subtotal = items.reduce((sum, item) => sum + item.price, 0);
    const mrpTotal = items.reduce((sum, item) => sum + item.mrp, 0);
    const distinctMemberCount = new Set(items.map((i) => i.memberId)).size;
    const familyDiscount = distinctMemberCount >= 2 ? Math.round(subtotal * 0.1) : 0;
    const subtotalAfterFamilyDiscount = Math.max(0, subtotal - familyDiscount);
    const totalSavings = Math.max(0, mrpTotal - subtotal) + familyDiscount;
    const collectionFee =
      items.length === 0 || subtotal >= SITE_CONFIG.freeHomeCollectionMin
        ? 0
        : SITE_CONFIG.homeCollectionFee;
    const grandTotal = subtotalAfterFamilyDiscount + collectionFee;
    const anyFastingRequired = items.some((item) => item.fastingRequired);
    const maxTatHours = items.reduce((max, item) => Math.max(max, item.tatHours), 0);
    const amountForFreeCollection = Math.max(0, SITE_CONFIG.freeHomeCollectionMin - subtotal);

    return {
      subtotal,
      mrpTotal,
      totalSavings,
      distinctMemberCount,
      familyDiscount,
      subtotalAfterFamilyDiscount,
      collectionFee,
      grandTotal,
      anyFastingRequired,
      maxTatHours,
      amountForFreeCollection,
    };
  }, [items]);

  const computeOnlineDiscount = (paymentMode: 'online' | 'doorstep') =>
    paymentMode === 'online' ? Math.round(totals.subtotalAfterFamilyDiscount * 0.05) : 0;

  return (
    <CartContext.Provider
      value={{
        items,
        members,
        activeMemberId,
        setActiveMemberId,
        addFamilyMember,
        removeFamilyMember,
        assignItemMember,
        addItem,
        removeItem,
        toggleItem,
        clearCart,
        hasItem,
        ...totals,
        computeOnlineDiscount,
        sessionBookings,
        recordConfirmedBooking,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within CartProvider');
  }
  return ctx;
}
