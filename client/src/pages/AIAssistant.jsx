import { useState, useRef, useEffect } from 'react';
import api from '../utils/api';
import { Bot, Send, User, Sparkles, Lightbulb, TrendingUp, Target, RotateCcw } from 'lucide-react';

const SUGGESTIONS = [
  { icon: TrendingUp, text: 'How to increase sales for my small business?' },
  { icon: Lightbulb, text: 'Marketing ideas for a local shop with limited budget' },
  { icon: Target, text: 'How to improve customer retention?' },
  { icon: Sparkles, text: 'Best productivity tips for entrepreneurs' },
];

function Message({ msg }) {
  const isUser = msg.role === 'user';
  return (
    <div className={`flex gap-3 animate-slide-up ${isUser ? 'flex-row-reverse' : ''}`}>
      <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${isUser ? 'bg-brand-500' : 'bg-surface-600 border border-white/10'}`}>
        {isUser ? <User size={15} className="text-white" /> : <Bot size={15} className="text-brand-400" />}
      </div>
      <div className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${isUser ? 'bg-brand-500 text-white rounded-tr-md' : 'glass text-gray-200 rounded-tl-md'}`}>
        {msg.role === 'assistant' ? (
          <div className="prose prose-invert prose-sm max-w-none" dangerouslySetInnerHTML={{
            __html: msg.content
              .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
              .replace(/^### (.+)$/gm, '<h3 class="text-white font-semibold mt-3 mb-1">$1</h3>')
              .replace(/^## (.+)$/gm, '<h2 class="text-white font-bold mt-4 mb-2">$1</h2>')
              .replace(/^- (.+)$/gm, '<li class="ml-4 list-disc">$1</li>')
              .replace(/^\d+\. (.+)$/gm, '<li class="ml-4 list-decimal">$1</li>')
              .replace(/\n\n/g, '<br/><br/>')
              .replace(/\n/g, '<br/>')
          }} />
        ) : msg.content}
      </div>
    </div>
  );
}

export default function AIAssistant() {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: `Hello! I'm your **Business Assistant AI** 🚀\n\nI can help you with:\n- **Sales strategies** to grow revenue\n- **Marketing ideas** on any budget\n- **Productivity tips** for your team\n- **Customer retention** techniques\n- **Business planning** and goal setting\n\nWhat would you like to explore today?`
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const sendMessage = async (text) => {
    const content = text || input.trim();
    if (!content || loading) return;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content }]);
    setLoading(true);
    try {
      const { data } = await api.post('/ai/chat', { message: content });
      setMessages(prev => [...prev, { role: 'assistant', content: data.response }]);
    } catch {
      setMessages(prev => [...prev, { role: 'assistant', content: 'Sorry, I had trouble connecting. Please try again.' }]);
    } finally { setLoading(false); }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  };

  const clearChat = () => {
    setMessages([{ role: 'assistant', content: `Chat cleared. How can I help you? Ask me anything about your business!` }]);
  };

  return (
    <div className="h-[calc(100vh-8rem)] flex flex-col animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-brand-500/15 border border-brand-500/20 flex items-center justify-center">
            <Bot size={20} className="text-brand-400" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">AI Assistant</h2>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse-slow" />
              <span className="text-xs text-gray-500">Online · Powered by AI</span>
            </div>
          </div>
        </div>
        <button onClick={clearChat} className="btn-secondary flex items-center gap-2 text-sm">
          <RotateCcw size={14} /> Clear
        </button>
      </div>

      {/* Chat area */}
      <div className="flex-1 overflow-y-auto space-y-4 pr-1 pb-4">
        {messages.map((msg, i) => <Message key={i} msg={msg} />)}

        {loading && (
          <div className="flex gap-3">
            <div className="w-8 h-8 rounded-xl bg-surface-600 border border-white/10 flex items-center justify-center">
              <Bot size={15} className="text-brand-400" />
            </div>
            <div className="glass rounded-2xl rounded-tl-md px-4 py-3">
              <div className="flex gap-1 items-center h-4">
                <span className="w-2 h-2 rounded-full bg-brand-400 animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="w-2 h-2 rounded-full bg-brand-400 animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="w-2 h-2 rounded-full bg-brand-400 animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Suggestions (only show if just 1 message) */}
      {messages.length === 1 && (
        <div className="grid grid-cols-2 gap-2 mb-4">
          {SUGGESTIONS.map(({ icon: Icon, text }) => (
            <button key={text} onClick={() => sendMessage(text)}
              className="flex items-center gap-2 p-3 glass glass-hover rounded-xl text-left group">
              <Icon size={14} className="text-brand-400 shrink-0" />
              <span className="text-xs text-gray-400 group-hover:text-white transition-colors leading-snug">{text}</span>
            </button>
          ))}
        </div>
      )}

      {/* Input */}
      <div className="glass rounded-2xl p-2 flex gap-2">
        <textarea
          className="flex-1 bg-transparent text-white placeholder-gray-500 text-sm px-3 py-2.5 focus:outline-none resize-none"
          placeholder="Ask anything about your business..."
          rows={1}
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
        />
        <button onClick={() => sendMessage()} disabled={!input.trim() || loading}
          className="btn-primary px-4 rounded-xl self-end shrink-0 disabled:opacity-30">
          <Send size={16} />
        </button>
      </div>
      <p className="text-xs text-gray-600 text-center mt-2">Press Enter to send · Shift+Enter for new line</p>
    </div>
  );
}
