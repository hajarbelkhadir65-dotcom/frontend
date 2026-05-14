import React, { useEffect, useState, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import '../styles/chatbot.css';

const Chatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      text: "Bonjour ! L'assistant AutoClaim est prêt. Comment puis-je vous aider ?",
      isBot: true,
    },
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, isTyping]);

  const initialBotMessage = "Bonjour ! L'assistant AutoClaim est prêt. Comment puis-je vous aider ?";

  const resetChat = () => {
    setIsOpen(false);
    setInput('');
    setIsTyping(false);
    setMessages([{ text: initialBotMessage, isBot: true }]);
  };

  const [lastToken, setLastToken] = useState(localStorage.getItem('token'));

  // Reset quand localStorage.token disparaît (déconnexion)
  useEffect(() => {
    const handleStorage = (event) => {
      if (!event) return;
      if (event.key === 'token' && (!event.newValue || event.newValue === null)) {
        resetChat();
        setLastToken(null);
      }
    };

    window.addEventListener('storage', handleStorage);

    // Sécurité: au cas où l'événement storage ne se déclenche pas (même onglet)
    const intervalId = window.setInterval(() => {
      const currentToken = localStorage.getItem('token');
      if (!currentToken && lastToken) {
        resetChat();
        setLastToken(null);
      }
    }, 2000);

    return () => {
      window.removeEventListener('storage', handleStorage);
      window.clearInterval(intervalId);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lastToken]);

  const handleSend = async (e) => {
    e.preventDefault();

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
    if (!input.trim() || isTyping) return;


    const userMessage = input;
    setMessages((prev) => [...prev, { text: userMessage, isBot: false }]);
    setInput('');
    setIsTyping(true);

    try {
      const token = localStorage.getItem('token');

      const res = await fetch('http://127.0.0.1:8000/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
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

  const location = useLocation();

  // Widget masqué uniquement sur la page plein écran
  const isFullScreen = location?.pathname === '/client/assistant';

  // (Legacy) on garde ce flag pour compatibilité, mais il n'est plus nécessaire pour le comportement principal
  const forceFab = localStorage.getItem('chatbot_force_fab') === '1';

  const [savedOpen, setSavedOpen] = useState(localStorage.getItem('chatbot_isOpen') === '1');

  // Persist l’état d’ouverture pour éviter la “disparition” après navigation
  useEffect(() => {
    try {
      localStorage.setItem('chatbot_isOpen', isOpen ? '1' : '0');
    } catch {}
  }, [isOpen]);

  useEffect(() => {
    setIsOpen(savedOpen);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const shouldRenderFab = !isFullScreen || forceFab;


  useEffect(() => {
    // reset du flag après rendu
    if (forceFab) {
      try {
        localStorage.removeItem('chatbot_force_fab');
      } catch {}
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!shouldRenderFab) return null;

  return (
    <div style={{ position: 'fixed', bottom: '20px', right: '20px', zIndex: 1000 }}>
      <div
        className="chatbot-fab"
        style={{ zIndex: 10000 }}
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

            <button
              type="button"
              className="chatbot-expand-btn"
              onClick={() => {
                // On va en plein écran : on laisse le flag éteint, donc le widget se masquera
                // et réapparaîtra seulement quand on quittera la page.
                window.location.href = '/client/assistant';
              }}
              aria-label="Ouvrir en plein écran"
            >
              ↗
            </button>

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

