import React, { useState, useEffect, useRef } from 'react';
import '../styles/chatbot.css';

const Chatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      text: "Bonjour ! L'assistant AutoAssure est prêt. Comment puis-je vous aider ?",
      isBot: true,
    },
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, isTyping]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || isTyping) return;

    const userMessage = input;
    setMessages((prev) => [...prev, { text: userMessage, isBot: false }]);
    setInput('');
    setIsTyping(true);

    try {
      // Récupération du token stocké lors de la connexion
      const token = localStorage.getItem('token');

      const res = await fetch('http://127.0.0.1:8000/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          // On envoie le token pour que Laravel reconnaisse l'utilisateur
          Authorization: token ? `Bearer ${token}` : '',
        },
        body: JSON.stringify({ message: userMessage }),
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.message || `Erreur ${res.status}`);
      }

      const data = await res.json();
      setMessages((prev) => [...prev, { text: data.reply, isBot: true }]);
    } catch (error) {
      console.error('Erreur Chatbot:', error);
      setMessages((prev) => [
        ...prev,
        {
          text: 'Désolé, une erreur est survenue lors de la communication avec le serveur. 😢',
          isBot: true,
        },
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div style={{ position: 'fixed', bottom: '20px', right: '20px', zIndex: 1000 }}>
      {/* Bulle flottante */}
      <div
        className="chatbot-fab"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Ouvrir/fermer le chatbot"
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') setIsOpen(!isOpen);
        }}
      >
        {isOpen ? '✕' : '💬'}
      </div>

      {/* Fenêtre de Chat */}
      {isOpen && (
        <div className="chatbot-window">
            <div className="chatbot-header">
              <div className="chatbot-header-left">
                  <div className="chatbot-logo" aria-hidden="true">
                    <img className="chatbot-logo-img" src="/images/logo.png" alt="AutoClaim logo" />
                  </div>
                <div>
                  <div className="chatbot-header-title">Assistant AutoClaim</div>
                  <div className="chatbot-header-subtitle">Conseiller sinistres &amp; assistance</div>
                </div>
              </div>
              <div className="chatbot-header-status">
                <span className="chatbot-status-dot" />
                <span>En ligne</span>
              </div>
          </div>

          <div className="chatbot-messages" ref={scrollRef}>
            {messages.map((m, i) => (
              <div
                key={i}
                className={m.isBot ? 'chatbot-msg chatbot-msg-bot' : 'chatbot-msg chatbot-msg-user'}
              >
                {m.text.split('\n').map((line, index) => (
                  <span key={index}>
                    {line}
                    <br />
                  </span>
                ))}
              </div>
            ))}

            {isTyping && (
              <div className="chatbot-msg chatbot-msg-bot chatbot-typing">
                <i>L'IA réfléchit...</i>
              </div>
            )}
          </div>

          <form onSubmit={handleSend} className="chatbot-input-area">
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
        </div>
      )}
    </div>
  );
};

export default Chatbot;

