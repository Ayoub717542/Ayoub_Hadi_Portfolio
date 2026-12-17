// Floating chat button + terminal-style window. Visitors ask questions about Hadi,
// answered by the AI through functions/api/chat.ts.

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { CodeXml, CornerDownLeft, X } from 'lucide-react';
import { useLang } from '../i18n';

interface Message {
  role: 'user' | 'model';
  text: string;
}

const HELLO_DELAY_MS = 4000;
const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function ChatBot() {
  const { t } = useLang();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [typed, setTyped] = useState(0); // letters of the last answer shown so far
  const [hello, setHello] = useState(false);
  const listEnd = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const wasOpen = useRef(false);

  const last = messages[messages.length - 1];
  const typing = last?.role === 'model' && typed < last.text.length;
  const suggestions = [t('chatSuggestProjects'), t('chatSuggestStack'), t('chatSuggestHire')];

  // Typing animation: show the last answer a few letters at a time.
  useEffect(() => {
    if (!typing) return;
    const id = setTimeout(() => setTyped((n) => n + 3), 15);
    return () => clearTimeout(id);
  }, [typing, typed]);

  // Always show the newest message.
  useEffect(() => {
    listEnd.current?.scrollIntoView({ block: 'end' });
  }, [messages, loading, typed]);

  // "Hello" bubble near the button, once per visitor.
  useEffect(() => {
    try {
      if (localStorage.getItem('chatHello')) return;
    } catch {}
    const id = setTimeout(() => setHello(true), HELLO_DELAY_MS);
    return () => clearTimeout(id);
  }, []);

  // Move focus into the chat when it opens, and back to the button when it closes.
  useEffect(() => {
    if (open && !wasOpen.current) inputRef.current?.focus();
    else if (!open && wasOpen.current) buttonRef.current?.focus();
    wasOpen.current = open;
  }, [open]);

  function toggle() {
    setOpen(!open);
    setHello(false);
    try {
      localStorage.setItem('chatHello', '1');
    } catch {}
  }

  async function send(text: string) {
    text = text.trim();
    if (!text || loading || typing) return;

    const next: Message[] = [...messages, { role: 'user', text }];
    setMessages(next);
    setInput('');
    setLoading(true);
    let answer = t('chatUnavailable');
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: next }),
      });
      const data = await res.json().catch(() => null);
      if (res.ok && typeof data?.answer === 'string' && data.answer) answer = data.answer;
    } catch {}
    setTyped(reduceMotion() ? answer.length : 0);
    setMessages([...next, { role: 'model', text: answer }]);
    setLoading(false);
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    send(input);
  }

  return (
    <div className="fixed bottom-5 end-[max(1.5rem,calc((100vw-72rem)/2+2.5rem))] z-50 flex flex-col items-end font-mono">
      {open && (
        // stopPropagation: scrolling inside the chat must not move to the next page (usePaging.ts)
        <div
          id="ai-assistant"
          role="dialog"
          aria-label={t('chat')}
          onWheel={(e) => e.stopPropagation()}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              setOpen(false);
              setHello(false);
            }
          }}
          className="chat-pop mb-4 flex h-[30rem] max-h-[calc(100dvh-7rem)] w-[min(24rem,calc(100vw-2.5rem))] flex-col overflow-hidden rounded-xl border border-chat-line bg-chat-bg text-[13px] text-chat-text shadow-xl"
        >
          {/* Title bar like a terminal window */}
          <div className="flex items-center gap-2 border-b border-chat-line bg-chat-bar px-4 py-2.5">
            <span className="size-3 rounded-full bg-chat-line" />
            <span className="size-3 rounded-full bg-chat-line" />
            <span className="size-3 rounded-full bg-chat-line" />
            <span className="ms-2 flex-1 truncate text-xs text-chat-dim" dir="ltr">
              hadi@portfolio: ~/ask-ai
            </span>
            <button
              type="button"
              onClick={toggle}
              aria-label={t('chatClose')}
              className="text-chat-dim hover:text-chat-text"
            >
              <X className="size-4" />
            </button>
          </div>

          <div className="flex-1 space-y-4 overflow-y-auto p-4 leading-relaxed">
            <div>
              <p className="text-chat-dim" dir="ltr">
                $ ai --about hadi
              </p>
              <p className="text-chat-green">✓ {t('chatReady')}</p>
            </div>

            {messages.map((m, i) => {
              const isLast = i === messages.length - 1;
              return m.role === 'user' ? (
                <p key={i} className="whitespace-pre-wrap">
                  <span className="text-chat-blue">&gt; </span>
                  {m.text}
                </p>
              ) : (
                <p key={i} className="whitespace-pre-wrap text-chat-text">
                  <span className="text-chat-purple">◆ </span>
                  {isLast ? m.text.slice(0, typed) : m.text}
                  {isLast && typing && <span className="chat-cursor">█</span>}
                </p>
              );
            })}

            {loading && (
              <p className="text-chat-dim">
                <span className="text-chat-purple">◆ </span>
                {t('chatThinking')}
                <span className="chat-cursor">█</span>
              </p>
            )}

            {messages.length === 0 && (
              <div className="flex flex-wrap gap-2 pt-2">
                {suggestions.map((s) => (
                  <button
                    type="button"
                    key={s}
                    onClick={() => send(s)}
                    className="rounded-md border border-chat-line px-2.5 py-1 text-xs text-chat-dim transition-colors hover:border-chat-blue hover:text-chat-blue"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}
            <div ref={listEnd} />
            {/* Screen readers hear the finished answer once, not every letter of the animation */}
            <p className="sr-only" role="status">
              {!loading && last?.role === 'model' && !typing ? last.text : ''}
            </p>
          </div>

          <form onSubmit={onSubmit} className="flex items-center gap-2 border-t border-chat-line bg-chat-bar px-4 py-3">
            <span className="text-chat-green">&gt;_</span>
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t('chatPlaceholder')}
              aria-label={t('chatPlaceholder')}
              maxLength={1000}
              className="flex-1 bg-transparent text-chat-text placeholder:text-chat-dim"
            />
            <button
              type="submit"
              disabled={loading || typing}
              aria-label={t('chatSend')}
              className="rounded border border-chat-line p-1.5 text-chat-dim hover:text-chat-text disabled:opacity-40"
            >
              <CornerDownLeft className="size-3.5" />
            </button>
          </form>
        </div>
      )}

      {hello && !open && (
        <button
          type="button"
          onClick={toggle}
          className="chat-pop mb-3 rounded-lg border border-line bg-bg px-3 py-2 text-xs shadow-lg"
        >
          {t('chatHello')}
        </button>
      )}

      {/* The button: </> icon */}
      <button
        ref={buttonRef}
        type="button"
        onClick={toggle}
        aria-label={open ? t('chatClose') : t('chatOpen')}
        aria-expanded={open}
        aria-controls="ai-assistant"
        className="flex size-14 items-center justify-center rounded-full bg-accent text-white shadow-lg transition-colors hover:bg-accent/85"
      >
        {open ? <X className="size-6" /> : <CodeXml className="size-6" />}
      </button>
    </div>
  );
}
