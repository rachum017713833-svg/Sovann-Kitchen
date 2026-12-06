import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Loader2, MessageCircle, Send, X } from 'lucide-react';
import type { Language } from '../data/menu';
import { UI_TEXT } from '../i18n/translations';

interface AskMenuDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  lang: Language;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  isError?: boolean;
}

export function AskMenuDrawer({ isOpen, onClose, lang }: AskMenuDrawerProps) {
  const t = UI_TEXT[lang];
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const askQuestion = async (rawQuestion: string) => {
    const question = rawQuestion.trim();
    if (!question || isLoading) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: question,
    };

    const historyForApi = messages
      .filter((m) => !m.isError)
      .slice(-6)
      .map((m) => ({ role: m.role, text: m.text }));

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/ask-menu', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question,
          lang,
          history: historyForApi,
        }),
      });

      const data = (await response.json()) as { answer?: string; error?: string };

      if (!response.ok || !data.answer) {
        throw new Error(data.error || 'Could not answer right now.');
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `assistant-${Date.now()}`,
          role: 'assistant',
          text: data.answer!,
        },
      ]);
    } catch (err: unknown) {
      const errText =
        err instanceof Error
          ? err.message
          : 'Could not reach the menu assistant. Please try again.';
      setMessages((prev) => [
        ...prev,
        {
          id: `error-${Date.now()}`,
          role: 'assistant',
          text: errText,
          isError: true,
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-end sm:justify-end sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={t.aiTitle}
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#181A18]/45 backdrop-blur-xs"
          />

          {/* Chat Panel */}
          <motion.div
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 40, opacity: 0 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full sm:w-[400px] h-[82dvh] sm:h-[560px] bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl border border-[#E4E7E4] flex flex-col overflow-hidden"
          >
            {/* Mobile grab handle */}
            <div className="sm:hidden pt-3 pb-1 flex justify-center">
              <div className="w-10 h-1.5 rounded-full bg-[#D5DBD6]" />
            </div>

            {/* Header */}
            <div className="px-5 py-4 border-b border-[#E4E7E4] flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <MessageCircle className="w-4 h-4 text-[#C98A1C] shrink-0" aria-hidden="true" />
                  <h2 className="font-display text-lg font-semibold text-[#181A18] truncate">
                    {t.aiTitle}
                  </h2>
                </div>
                <p className="text-xs text-[#5C635E] mt-0.5">{t.aiSubtitle}</p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close chat"
                className="min-h-[44px] min-w-[44px] -mr-2 flex items-center justify-center rounded-xl text-[#5C635E] hover:text-[#181A18] hover:bg-[#F4F5F3] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3.5 bg-[#FAFAFA]">
              {/* Welcome message */}
              <div className="max-w-[88%] rounded-2xl rounded-tl-sm bg-white border border-[#E4E7E4] px-4 py-3 text-sm leading-relaxed text-[#181A18]">
                {t.aiWelcome}
              </div>

              {/* Starter prompts when conversation has not started */}
              {messages.length === 0 && (
                <div className="pt-1 flex flex-col items-start gap-2">
                  {t.aiStarters.map((starter) => (
                    <button
                      key={starter}
                      type="button"
                      onClick={() => askQuestion(starter)}
                      className="min-h-[44px] px-4 py-2 rounded-xl bg-white border border-[#D7DDD8] text-left text-sm font-medium text-[#133C2E] hover:bg-[#F4F8F5] hover:border-[#133C2E] transition-colors cursor-pointer"
                    >
                      {starter}
                    </button>
                  ))}
                </div>
              )}

              {/* Conversation turns */}
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                      msg.role === 'user'
                        ? 'bg-[#133C2E] text-white rounded-tr-sm'
                        : msg.isError
                          ? 'bg-[#FDF2F0] border border-[#F2CFC9] text-[#A63A24] rounded-tl-sm'
                          : 'bg-white border border-[#E4E7E4] text-[#181A18] rounded-tl-sm'
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              ))}

              {isLoading && (
                <div className="flex justify-start">
                  <div className="rounded-2xl rounded-tl-sm bg-white border border-[#E4E7E4] px-4 py-3 text-sm text-[#5C635E] inline-flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin text-[#133C2E]" aria-hidden="true" />
                    <span>{t.aiThinking}</span>
                  </div>
                </div>
              )}

              <div ref={scrollEndRef} />
            </div>

            {/* Composer */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                askQuestion(input);
              }}
              className="p-3.5 border-t border-[#E4E7E4] bg-white flex items-center gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={t.aiPlaceholder}
                disabled={isLoading}
                className="flex-1 min-h-[46px] px-4 py-2 rounded-xl border border-[#DCE1DC] bg-[#FAFAFA] text-sm text-[#181A18] placeholder:text-[#78807A] focus:outline-none focus:bg-white focus:border-[#133C2E]"
              />
              <button
                type="submit"
                disabled={isLoading || !input.trim()}
                aria-label={t.aiSend}
                className="min-h-[46px] min-w-[46px] px-4 rounded-xl bg-[#133C2E] text-white text-sm font-semibold hover:bg-[#0D2B21] disabled:opacity-45 disabled:cursor-not-allowed transition-all inline-flex items-center justify-center cursor-pointer shrink-0"
              >
                <Send className="w-4 h-4" aria-hidden="true" />
              </button>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
