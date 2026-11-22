import React from 'react';
import { Columns3, MessageCircle, ShoppingBag, Sparkles } from 'lucide-react';
import { buildWhatsAppUrl } from '../data/siteConfig';
import { useCart } from '../context/CartContext';

interface FloatingActionsProps {
  isDrawerOpen: boolean;
  onOpenCart: () => void;
  compareCount: number;
  onOpenCompare: () => void;
  isAiOpen: boolean;
  onToggleAi: () => void;
}

export const FloatingActions: React.FC<FloatingActionsProps> = ({
  isDrawerOpen,
  onOpenCart,
  compareCount,
  onOpenCompare,
  isAiOpen,
  onToggleAi,
}) => {
  const { items, grandTotal } = useCart();

  return (
    <>
      {!isDrawerOpen && (items.length > 0 || compareCount >= 2) && (
        <div className="floating-dock-left">
          {items.length > 0 && (
            <button
              type="button"
              className="floating-cart-bar"
              onClick={onOpenCart}
              aria-label="Open Cart and Schedule Pickup"
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', fontSize: '13.5px', fontWeight: 600 }}>
                <ShoppingBag size={16} />
                <span>
                  {items.length} {items.length === 1 ? 'Item' : 'Items'} •{' '}
                  <strong className="mono">₹{grandTotal.toLocaleString('en-IN')}</strong>
                </span>
              </span>
              <span
                style={{
                  backgroundColor: '#a9dfbe',
                  color: '#0b351e',
                  padding: '4px 10px',
                  borderRadius: '999px',
                  fontSize: '12px',
                  fontWeight: 700,
                }}
              >
                Book Slot →
              </span>
            </button>
          )}

          {compareCount >= 2 && (
            <button
              type="button"
              className="floating-compare-pill"
              onClick={onOpenCompare}
            >
              <Columns3 size={15} />
              <span>Compare ({compareCount})</span>
            </button>
          )}
        </div>
      )}

      <div className="floating-dock-right">
        <button
          type="button"
          className="ai-launcher-btn"
          onClick={onToggleAi}
          aria-expanded={isAiOpen}
          aria-label="Ask HHL Care AI Assistant"
        >
          <Sparkles size={17} />
          <span className="ai-launcher-label">Ask Care AI</span>
        </button>

        <a
          href={buildWhatsAppUrl(
            'Hi Human Health Labs, I would like assistance booking a diagnostic test in Bengaluru.'
          )}
          target="_blank"
          rel="noopener noreferrer"
          className="whatsapp-fab"
          aria-label="Chat with Human Health Labs on WhatsApp"
        >
          <MessageCircle size={22} />
        </a>
      </div>
    </>
  );
};
