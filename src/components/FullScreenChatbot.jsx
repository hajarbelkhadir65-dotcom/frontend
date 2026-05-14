import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';

const FullScreenChatbot = ({ initialMessages }) => {
  const navigate = useNavigate();
  const [messages, setMessages] = useState(initialMessages || []);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef(null);

  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;

  useEffect(() => {
    setMessages((prev) => (prev?.length ? prev : (initialMessages || [])));
  }, [initialMessages]);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, isTyping]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || isTyping) return;
    if (!localStorage.getItem('token')) {
      setMessages((prev) => [
        ...prev,
        {
          text: 'Pour commencer, vous devez d\u2019abord vous inscrire ou vous connecter ✅',
          isBot: true,
        },
      ]);
      setInput('');
      setIsTyping(false);
      return;
    }


    const userMessage = input;
    setMessages((prev) => [...prev, { text: userMessage, isBot: false }]);
    setInput('');
    setIsTyping(true);

    try {
      const res = await fetch('http://127.0.0.1:8000/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Authorization: token ? `Bearer ${token}` : '',
        },
        body: JSON.stringify({ message: userMessage }),
      });

      if (!res.ok) throw new Error(`Erreur ${res.status}`);
      const data = await res.json();
      setMessages((prev) => [...prev, { text: data.reply, isBot: true }]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { text: 'Désolé, une erreur est survenue. 😢', isBot: true },
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="chatbot-page-shell">
      <div className="chatbot-page-top">
        <div className="chatbot-page-brand">
          <img src="/images/logo.png" alt="AutoClaim" className="chatbot-logo-img" />
          <div>
            <div className="chatbot-header-title">Assistant AutoClaim</div>
            <div className="chatbot-header-subtitle">Conseiller sinistres &amp; assistance</div>
          </div>
        </div>

        <div className="chatbot-page-actions">
          <button className="chatbot-page-btn" onClick={() => navigate('/client/declarer-sinistre')}>Déclarer un sinistre</button>
          <button className="chatbot-page-btn" onClick={() => setInput('Envoyer des photos : ') }>Envoyer des photos</button>
          <button className="chatbot-page-btn" onClick={() => navigate('/client/mes-sinistres')}>Suivre mon dossier</button>
          <button className="chatbot-page-btn" onClick={() => setInput('Documents nécessaires : ') }>Documents nécessaires</button>
          <button
            className="chatbot-page-btn secondary"
            onClick={() => {
              localStorage.setItem('chatbot_force_fab', '1');
              navigate('/client/dashboard');
            }}
          >
            Retour
          </button>

        </div>
      </div>

      <div className="chatbot-page-body">
        <aside className="chatbot-page-sidebar">
          <nav className="chatbot-page-nav">
            <button className="chatbot-page-nav-item" onClick={() => navigate('/client/declarer-sinistre')}>🚗 Déclarer un sinistre</button>
            <button className="chatbot-page-nav-item" onClick={() => navigate('/client/mes-sinistres')}>📂 Mes dossiers</button>
            <button className="chatbot-page-nav-item" onClick={() => navigate('/client/mes-sinistres')}>🕓 Historique</button>
            <button className="chatbot-page-nav-item" onClick={() => setInput('Documents nécessaires : ')}>📄 Documents requis</button>
            <button className="chatbot-page-nav-item" onClick={() => setInput('FAQ : ')}>❓ FAQ</button>
          </nav>
        </aside>

        <main className="chatbot-page-chat">
          <div className="chatbot-page-messages" ref={scrollRef}>
            {messages.map((m, i) => (
              <div
                key={i}
                className={m.isBot ? 'chatbot-msg chatbot-msg-bot' : 'chatbot-msg chatbot-msg-user'}
              >
                <div className="chatbot-msg-text">{m.text}</div>
                <div className="chatbot-msg-time">{new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</div>
              </div>
            ))}
            {isTyping && (
              <div className="chatbot-msg chatbot-msg-bot chatbot-typing">
                <i>L'IA réfléchit...</i>
              </div>
            )}
          </div>

          <form onSubmit={handleSend} className="chatbot-input-area chatbot-page-input">
            <input
              className="chatbot-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Posez votre question..."
              disabled={isTyping}
            />
            <button type="submit" className="chatbot-send" disabled={isTyping}>Envoyer</button>
          </form>
        </main>
      </div>
    </div>
  );
};

export default FullScreenChatbot;

