import React, { useState, useRef, useEffect } from 'react';
import { aiAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Send, Bot, User, Sparkles, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';
import './AICoachPage.css';

const STARTERS = [
  "How should I prepare for a system design interview?",
  "What's the STAR method for behavioral questions?",
  "How do I negotiate salary after an offer?",
  "What are the most common React interview questions?",
  "How do I explain gaps in my employment?",
  "Tips for improving my coding speed in interviews?",
];

export default function AICoachPage() {
  const { user } = useAuth();
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: `Hi ${user?.name?.split(' ')[0] || 'there'}! 👋 I'm your AI Interview Coach. I can help you:\n\n• Prepare for technical & behavioral interviews\n• Practice common questions for your target role\n• Improve your answers and communication\n• Get resume and career advice\n\nWhat would you like to work on today?`
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef();
  const textareaRef = useRef();

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async (text) => {
    const msg = text || input.trim();
    if (!msg || loading) return;
    setInput('');

    const userMsg = { role: 'user', content: msg };
    setMessages(prev => [...prev, userMsg]);
    setLoading(true);

    try {
      const context = user?.targetRole
        ? `User is preparing for ${user.targetRole} role. Experience: ${user.experienceLevel}.`
        : '';

      const { data } = await aiAPI.chat({
        message: msg,
        context,
        history: messages.slice(-6),
      });

      setMessages(prev => [...prev, { role: 'assistant', content: data.reply }]);
    } catch (err) {
      toast.error('Failed to get AI response.');
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: 'Sorry, I ran into an issue. Please try again!'
      }]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const clearChat = () => {
    setMessages([{
      role: 'assistant',
      content: `Chat cleared! What would you like to work on?`
    }]);
  };

  return (
    <div className="coach-page">
      {/* Header */}
      <div className="coach-header">
        <div className="coach-title">
          <div className="coach-icon"><Bot size={20} /></div>
          <div>
            <h1>AI Interview Coach</h1>
            <p className="text-muted text-sm">Powered by Claude AI · Always available</p>
          </div>
        </div>
        <button className="btn btn-ghost btn-sm" onClick={clearChat} title="Clear conversation">
          <RefreshCw size={15} /> Clear
        </button>
      </div>

      {/* Messages */}
      <div className="chat-area">
        <div className="messages-container">
          {messages.map((msg, i) => (
            <div key={i} className={`message ${msg.role} animate-fadeIn`}>
              <div className="msg-avatar">
                {msg.role === 'assistant'
                  ? <div className="ai-avatar"><Bot size={16} /></div>
                  : <div className="user-avatar-chat">{user?.name?.[0]?.toUpperCase()}</div>
                }
              </div>
              <div className="msg-bubble">
                <div className="msg-content">
                  {msg.content.split('\n').map((line, j) => (
                    <React.Fragment key={j}>
                      {line}
                      {j < msg.content.split('\n').length - 1 && <br />}
                    </React.Fragment>
                  ))}
                </div>
              </div>
            </div>
          ))}

          {loading && (
            <div className="message assistant animate-fadeIn">
              <div className="msg-avatar">
                <div className="ai-avatar"><Bot size={16} /></div>
              </div>
              <div className="msg-bubble">
                <div className="typing-dots">
                  <span /><span /><span />
                </div>
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Starter prompts */}
        {messages.length <= 1 && (
          <div className="starters">
            <p className="starters-label"><Sparkles size={13} /> Suggested questions</p>
            <div className="starters-grid">
              {STARTERS.map((s, i) => (
                <button key={i} className="starter-btn" onClick={() => sendMessage(s)}>
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Input */}
      <div className="chat-input-area">
        <div className="chat-input-wrapper">
          <textarea
            ref={textareaRef}
            className="chat-input"
            placeholder="Ask anything about interview prep..."
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            rows={1}
            disabled={loading}
          />
          <button
            className="send-btn"
            onClick={() => sendMessage()}
            disabled={!input.trim() || loading}
          >
            <Send size={18} />
          </button>
        </div>
        <p className="input-hint text-xs text-muted">Press Enter to send · Shift+Enter for new line</p>
      </div>
    </div>
  );
}
