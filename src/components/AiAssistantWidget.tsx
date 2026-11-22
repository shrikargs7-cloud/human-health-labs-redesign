import React, { useEffect, useRef, useState } from 'react';
import { Bot, Check, Plus, RotateCcw, Send, Sparkles, X } from 'lucide-react';
import { CartItemInput, useCart } from '../context/CartContext';
import { useLanguage } from '../context/LanguageContext';
import { AiActionLink, generateCareAiReply } from '../utils/careAiEngine';

interface ChatMessage {
  id: string;
  sender: 'ai' | 'user';
  text: string;
  recommendations?: CartItemInput[];
  actions?: AiActionLink[];
}

interface AiAssistantWidgetProps {
  isOpen: boolean;
  onClose: () => void;
  externalPrompt?: { text: string; nonce: number } | null;
  onTriggerAction: (action: AiActionLink['action']) => void;
}

const STARTER_CHIPS = [
  'Feeling tired & hairfall',
  'Best checkup for 60+ parents',
  'Do I need to fast for my cart?',
  'Explain Vitamin D 24.8 ng/mL',
  'Check pickup in 560034',
];

export const AiAssistantWidget: React.FC<AiAssistantWidgetProps> = ({
  isOpen,
  onClose,
  externalPrompt,
  onTriggerAction,
}) => {
  const { items, addItem, hasItem } = useCart();
  const { t } = useLanguage();
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      id: 'ai-welcome',
      sender: 'ai',
      text: t.aiGreeting,
    },
  ]);

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const lastHandledNonceRef = useRef<number>(0);

  const sendQuery = (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}-${Math.random()}`,
      sender: 'user',
      text: trimmed,
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    setTimeout(() => {
      const reply = generateCareAiReply(trimmed, items);
      const aiMsg: ChatMessage = {
        id: `ai-${Date.now()}-${Math.random()}`,
        sender: 'ai',
        text: reply.text,
        recommendations: reply.recommendations,
        actions: reply.actions,
      };
      setMessages((prev) => [...prev, aiMsg]);
      setIsTyping(false);
    }, 220);
  };

  useEffect(() => {
    if (externalPrompt && externalPrompt.nonce !== lastHandledNonceRef.current) {
      lastHandledNonceRef.current = externalPrompt.nonce;
      sendQuery(externalPrompt.text);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [externalPrompt]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <section
      className="ai-widget-panel"
      role="dialog"
      aria-label="HHL Care AI Diagnostic Assistant"
    >
      <div className="ai-widget-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div className="ai-avatar-badge">
            <Sparkles size={16} />
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: '14.5px', color: '#ffffff' }}>
              HHL Care AI
            </div>
            <div style={{ fontSize: '11.5px', color: '#b7dec7' }}>
              Clinical Test &amp; Report Guide
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <button
            type="button"
            className="ai-header-btn"
            onClick={() =>
              setMessages([
                {
                  id: 'ai-reset',
                  sender: 'ai',
                  text: t.aiGreeting,
                },
              ])
            }
            title="Reset conversation"
            aria-label="Reset conversation"
          >
            <RotateCcw size={14} />
          </button>
          <button
            type="button"
            className="ai-header-btn"
            onClick={onClose}
            aria-label="Close Care AI assistant"
          >
            <X size={16} />
          </button>
        </div>
      </div>

      <div ref={scrollRef} className="ai-widget-messages">
        {messages.map((msg) => (
          <div key={msg.id} className={`ai-msg-row ${msg.sender}`}>
            {msg.sender === 'ai' && (
              <div className="ai-msg-icon">
                <Bot size={14} />
              </div>
            )}
            <div className={`ai-msg-bubble ${msg.sender}`}>
              <p>{msg.text}</p>

              {msg.recommendations && msg.recommendations.length > 0 && (
                <div className="ai-rec-list">
                  {msg.recommendations.map((rec) => {
                    const added = hasItem(rec.id);
                    return (
                      <div key={rec.id} className="ai-rec-card">
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontWeight: 700, fontSize: '12.5px', color: 'var(--ink-primary)' }}>
                            {rec.name}
                          </div>
                          <div className="mono" style={{ fontSize: '11.5px', color: 'var(--brand-primary)' }}>
                            ₹{rec.price.toLocaleString('en-IN')} • {rec.tatHours}h TAT
                          </div>
                        </div>
                        <button
                          type="button"
                          className={`btn btn-sm ${added ? 'btn-added' : 'btn-primary'}`}
                          style={{ padding: '6px 10px', fontSize: '11.5px' }}
                          onClick={() => {
                            if (!added) addItem(rec);
                          }}
                        >
                          {added ? <Check size={12} /> : <Plus size={12} />}
                          <span>{added ? 'Added' : 'Add'}</span>
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}

              {msg.actions && msg.actions.length > 0 && (
                <div className="ai-action-row">
                  {msg.actions.map((act) => (
                    <button
                      key={act.label}
                      type="button"
                      className="ai-action-chip"
                      onClick={() => onTriggerAction(act.action)}
                    >
                      {act.label} →
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}

        {isTyping && (
          <div className="ai-msg-row ai">
            <div className="ai-msg-icon">
              <Bot size={14} />
            </div>
            <div className="ai-msg-bubble ai" style={{ fontStyle: 'italic', color: 'var(--ink-muted)' }}>
              Analyzing clinical match…
            </div>
          </div>
        )}
      </div>

      <div className="ai-starter-chips">
        {STARTER_CHIPS.map((chip) => (
          <button
            key={chip}
            type="button"
            className="ai-starter-chip"
            onClick={() => sendQuery(chip)}
          >
            {chip}
          </button>
        ))}
      </div>

      <form
        className="ai-widget-form"
        onSubmit={(e) => {
          e.preventDefault();
          sendQuery(input);
        }}
      >
        <input
          type="text"
          className="ai-widget-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about symptoms, fasting, pincode, or results..."
          aria-label="Ask HHL Care AI"
        />
        <button type="submit" className="btn btn-primary btn-sm" aria-label="Send message">
          <Send size={14} />
        </button>
      </form>

      <div className="ai-disclaimer">
        HHL Care AI provides test guidance &amp; range context only — not a medical diagnosis.
      </div>
    </section>
  );
};
