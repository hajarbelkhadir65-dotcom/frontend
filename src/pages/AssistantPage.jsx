import React, { useEffect, useMemo, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';

const AssistantPage = () => {
  const navigate = useNavigate();
  const [messages, setMessages] = useState([
    {
      text: "Bonjour ! L'assistant AutoClaim est prêt. Comment puis-je vous aider ?",
      isBot: true,
      ts: Date.now(),
    },
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef(null);

  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;

  const storageKey = useMemo(() => {
    const role = localStorage.getItem('role') || 'client';
    return `chatbot_${role}`;
  }, []);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length) setMessages(parsed);
      }
    } catch {
      // ignore
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(messages));
    } catch {
      // ignore
    }
  }, [messages, storageKey]);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, isTyping]);

  useEffect(() => {
    const handleStorage = (event) => {
      if (!event) return;
      if (event.key === 'token' && (!event.newValue || event.newValue === null)) {
        localStorage.removeItem(storageKey);
        setMessages([
          {
            text: "Bonjour ! L'assistant AutoClaim est prêt. Comment puis-je vous aider ?",
            isBot: true,
            ts: Date.now(),
          },
        ]);
        setInput('');
        setIsTyping(false);
      }
    };

    window.addEventListener('storage', handleStorage);
    const intervalId = window.setInterval(() => {
      const current = localStorage.getItem('token');
      if (!current && token) {
        localStorage.removeItem(storageKey);
        setMessages([
          {
            text: "Bonjour ! L'assistant AutoClaim est prêt. Comment puis-je vous aider ?",
            isBot: true,
            ts: Date.now(),
          },
        ]);
        setInput('');
        setIsTyping(false);
      }
    }, 2000);

    return () => {
      window.removeEventListener('storage', handleStorage);
      window.clearInterval(intervalId);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storageKey, token]);

  const handleSend = async (e) => {
    e.preventDefault();

    const currentToken = localStorage.getItem('token');
    if (!currentToken) {
      try {
        localStorage.removeItem(storageKey);
      } catch {}
      setMessages([
        {
          text: "Bonjour ! L'assistant AutoClaim est prêt. Comment puis-je vous aider ?",
          isBot: true,
          ts: Date.now(),
        },
      ]);
      setInput('');
      setIsTyping(false);
      return;
    }

    if (!input.trim() || isTyping) return;

    const userMessage = input;
    setMessages((prev) => [...prev, { text: userMessage, isBot: false, ts: Date.now() }]);
    setInput('');
    setIsTyping(true);

    try {
      const res = await fetch('http://127.0.0.1:8000/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Authorization: `Bearer ${currentToken}`,
        },
        body: JSON.stringify({ message: userMessage }),
      });

      if (!res.ok) throw new Error(`Erreur ${res.status}`);

      const data = await res.json();
      setMessages((prev) => [...prev, { text: data.reply, isBot: true, ts: Date.now() }]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { text: 'Désolé, une erreur est survenue lors de la communication avec le serveur. 😢', isBot: true, ts: Date.now() },
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  const formatTime = (ts) =>
    new Date(ts).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });

  return (
    <div className="assistant-page-root" style={{ minHeight: '100vh' }}>
      <Sidebar role="client" />

      <div className="assistant-page-main">
        <div className="assistant-page-header">
          <div className="assistant-page-brand">
            <img className="chatbot-logo-img" src="/images/logo.png" alt="AutoClaim" />
            <div>
              <div className="assistant-page-title">Assistant AutoClaim</div>
              <div className="assistant-page-subtitle">Conseiller sinistres &amp; assistance</div>
            </div>
          </div>

          <div className="assistant-page-top-actions">
            <button className="assistant-page-action" onClick={() => setInput('📎 Je veux envoyer des documents : ')}>
              📎 Envoyer des documents
            </button>
            <button className="assistant-page-action" onClick={() => setInput('📷 Je veux envoyer des photos : ')}>
              📷 Envoyer des photos
            </button>
            <button className="assistant-page-action" onClick={() => setInput('📄 Envoyer des documents : ')}>
              📄 Envoyer des documents
            </button>
            <button className="assistant-page-action" onClick={() => setInput("👨 Je souhaite contacter un conseiller : ")}>👨 Contacter un conseiller</button>
            <button className="assistant-page-action secondary" onClick={() => {
              localStorage.removeItem(storageKey);
              setMessages([{ text: "Bonjour ! L'assistant AutoClaim est prêt. Comment puis-je vous aider ?", isBot: true, ts: Date.now() }]);
              setInput('');
              setIsTyping(false);
            }}>
              🔄 Démarrer une nouvelle conversation
            </button>
          </div>
        </div>

        <div className="assistant-page-layout">
          <main className="assistant-page-chat">
            <div className="assistant-page-messages" ref={scrollRef}>
              {messages.map((m, idx) => (
                <div
                  key={`${idx}`}
                  className={m.isBot ? 'chatbot-msg chatbot-msg-bot' : 'chatbot-msg chatbot-msg-user'}
                >
                  <div className="assistant-page-msg-text">{m.text}</div>
                  <div className="assistant-page-msg-time">{formatTime(m.ts)}</div>
                </div>
              ))}
              {isTyping && (
                <div className="chatbot-msg chatbot-msg-bot chatbot-typing">
                  <i>L'IA réfléchit...</i>
                </div>
              )}
            </div>

            <form onSubmit={handleSend} className="chatbot-input-area assistant-page-input">
              <input
                className="chatbot-input"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Posez votre question..."
                disabled={isTyping}
              />
              <button type="submit" className="chatbot-send" disabled={isTyping}>
                {isTyping ? '...' : 'Envoyer'}
              </button>
            </form>
          </main>
        </div>
      </div>
    </div>
  );
};

export default AssistantPage;

