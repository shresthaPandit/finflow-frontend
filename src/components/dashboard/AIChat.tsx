'use client';

import { useState, useRef, useEffect } from 'react';
import { ai, ChatMessage } from '@/lib/api';
import { Sparkles, X, Send, Bot, User } from 'lucide-react';

const SUGGESTIONS = [
  'What is my net balance?',
  'Which category costs the most?',
  'Am I spending more than I earn?',
  'Give me a financial health summary',
];

export default function AIChat() {
  const [open, setOpen]         = useState(false);
  const [input, setInput]       = useState('');
  const [history, setHistory]   = useState<ChatMessage[]>([]);
  const [loading, setLoading]   = useState(false);
  const bottomRef               = useRef<HTMLDivElement>(null);

  // Scroll to bottom whenever messages change
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [history, loading]);

  const send = async (message: string) => {
    if (!message.trim() || loading) return;
    const userMsg: ChatMessage = { role: 'user', content: message.trim() };
    setHistory(h => [...h, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const data = await ai.chat(message.trim(), [...history, userMsg]);
      setHistory(h => [...h, { role: 'assistant', content: data.reply }]);
    } catch (e: unknown) {
      setHistory(h => [...h, {
        role: 'assistant',
        content: e instanceof Error ? `Error: ${e.message}` : 'Something went wrong.',
      }]);
    } finally {
      setLoading(false);
    }
  };

  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(input); }
  };

  return (
    <>
      {/* Floating button */}
      <button onClick={() => setOpen(true)}
        className="fixed bottom-6 right-6 z-40 flex items-center gap-2 px-4 py-2.5 rounded-xl shadow-2xl font-semibold text-sm transition-all hover:scale-105 mono"
        style={{ background: 'var(--accent)', color: '#fff',
          boxShadow: '0 8px 28px rgba(124,106,245,0.4)' }}>
        <Sparkles size={14} />
        Ask AI
      </button>

      {/* Chat panel */}
      {open && (
        <div className="fixed bottom-20 right-6 z-50 w-96 flex flex-col rounded-2xl border overflow-hidden shadow-2xl"
          style={{ background: 'var(--surface)', borderColor: 'var(--border)',
            boxShadow: '0 24px 64px rgba(0,0,0,0.6)', height: 520 }}>

          {/* Header */}
          <div className="flex items-center gap-3 px-4 py-3.5 border-b flex-shrink-0"
            style={{ background: 'var(--surface-2)', borderColor: 'var(--border)' }}>
            <div className="w-8 h-8 rounded-xl flex items-center justify-center"
              style={{ background: 'var(--surface-3)' }}>
              <Sparkles size={15} className="text-white" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-semibold" style={{ color: 'var(--text)' }}>FinFlow AI</p>
              <p className="text-xs" style={{ color: 'var(--text-subtle)' }}>Ask anything about your finances</p>
            </div>
            <button onClick={() => setOpen(false)}
              className="p-1.5 rounded-lg hover:bg-white/10 transition-colors"
              style={{ color: 'var(--text-muted)' }}>
              <X size={16} />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {history.length === 0 && (
              <div className="space-y-4">
                <div className="text-center pt-4">
                  <div className="w-12 h-12 rounded-2xl flex items-center justify-center mx-auto mb-3"
                    style={{ background: 'var(--accent-dim)' }}>
                    <Sparkles size={22} style={{ color: 'var(--accent)' }} />
                  </div>
                  <p className="text-sm font-medium" style={{ color: 'var(--text)' }}>FinFlow AI Analyst</p>
                  <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
                    I have access to your live financial data.<br />Ask me anything.
                  </p>
                </div>
                <div className="space-y-2">
                  {SUGGESTIONS.map(s => (
                    <button key={s} onClick={() => send(s)}
                      className="w-full text-left text-xs px-3 py-2.5 rounded-xl border transition-colors hover:border-amber-500/30"
                      style={{ background: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--text-muted)' }}>
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {history.map((m, i) => (
              <div key={i} className={`flex gap-2.5 ${m.role === 'user' ? 'flex-row-reverse' : ''}`}>
                <div className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5"
                  style={{
                    background: m.role === 'user' ? 'var(--accent)' : 'var(--surface-3)',
                  }}>
                  {m.role === 'user'
                    ? <User size={13} className="text-white" />
                    : <Bot size={13} style={{ color: 'var(--accent)' }} />}
                </div>
                <div className="max-w-[78%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed"
                  style={{
                    background: m.role === 'user'
                      ? 'var(--accent)'
                      : 'var(--surface-2)',
                    color: m.role === 'user' ? '#fff' : 'var(--text-muted)',
                    borderRadius: m.role === 'user' ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
                  }}>
                  {m.content}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex gap-2.5">
                <div className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0"
                  style={{ background: 'var(--surface-3)' }}>
                  <Bot size={13} style={{ color: 'var(--accent)' }} />
                </div>
                <div className="rounded-2xl px-4 py-3" style={{ background: 'var(--surface-2)' }}>
                  <div className="flex gap-1 items-center h-4">
                    {[0, 1, 2].map(i => (
                      <span key={i} className="w-1.5 h-1.5 rounded-full animate-bounce"
                        style={{ background: 'var(--accent)', animationDelay: `${i * 0.15}s` }} />
                    ))}
                  </div>
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <div className="p-3 border-t flex-shrink-0" style={{ borderColor: 'var(--border)' }}>
            <div className="flex items-end gap-2 rounded-xl border px-3 py-2"
              style={{ background: 'var(--surface-2)', borderColor: 'var(--border)' }}>
              <textarea
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={handleKey}
                placeholder="Ask about your finances…"
                rows={1}
                className="flex-1 bg-transparent text-sm outline-none resize-none"
                style={{ color: 'var(--text)', maxHeight: 80 }}
              />
              <button onClick={() => send(input)} disabled={!input.trim() || loading}
                className="p-1.5 rounded-lg transition-all disabled:opacity-30"
                style={{ background: 'var(--accent)', color: '#fff' }}>
                <Send size={14} />
              </button>
            </div>
            <p className="text-xs text-center mt-1.5" style={{ color: 'var(--text-subtle)' }}>
              Enter to send · Shift+Enter for new line
            </p>
          </div>
        </div>
      )}
    </>
  );
}
