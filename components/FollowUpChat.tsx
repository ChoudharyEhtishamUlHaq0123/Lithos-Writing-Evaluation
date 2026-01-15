
import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage, EvaluationReport } from '../types';

interface FollowUpChatProps {
  report: EvaluationReport;
  onSendMessage: (content: string) => Promise<void>;
  messages: ChatMessage[];
  isThinking: boolean;
}

const FollowUpChat: React.FC<FollowUpChatProps> = ({ report, onSendMessage, messages, isThinking }) => {
  const [input, setInput] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isThinking]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isThinking) return;
    onSendMessage(input);
    setInput('');
  };

  return (
    <section className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden flex flex-col h-[600px]">
      <div className="bg-slate-900 px-6 py-4 flex justify-between items-center">
        <h2 className="text-xs font-bold text-white uppercase tracking-[0.3em]">Evaluation Analytical Assistant</h2>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Active Report Context</span>
        </div>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-8 bg-slate-50/30">
        {messages.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center text-center px-12">
            <div className="w-12 h-12 border border-slate-200 rounded flex items-center justify-center mb-4">
              <span className="text-slate-300 font-serif text-2xl">?</span>
            </div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Diagnostic Consultation Ready</p>
            <p className="text-sm text-slate-500 leading-relaxed">
              Inquire about specific metrics, request actionable rephrasing, or cross-examine logic gaps identified in the diagnostic report.
            </p>
          </div>
        )}

        {messages.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] ${msg.role === 'user' ? 'bg-slate-100' : 'bg-white border border-slate-200 shadow-sm'} p-5 rounded-lg`}>
              {msg.role === 'model' && (
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3 border-b border-slate-100 pb-2">
                  Lithos Analytical Insight
                </div>
              )}
              <div className={`text-sm leading-relaxed ${msg.role === 'user' ? 'text-slate-700 font-medium' : 'text-slate-600'}`}>
                {msg.content.split('\n').map((line, i) => (
                  <p key={i} className={line.startsWith('-') || line.startsWith('•') || /^\d+\./.test(line) ? 'ml-4' : 'mb-2'}>
                    {line}
                  </p>
                ))}
              </div>
            </div>
          </div>
        ))}

        {isThinking && (
          <div className="flex justify-start">
            <div className="bg-white border border-slate-200 p-5 rounded-lg shadow-sm">
              <div className="flex gap-1">
                <div className="w-1 h-1 bg-slate-400 rounded-full animate-bounce"></div>
                <div className="w-1 h-1 bg-slate-400 rounded-full animate-bounce [animation-delay:0.2s]"></div>
                <div className="w-1 h-1 bg-slate-400 rounded-full animate-bounce [animation-delay:0.4s]"></div>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="p-4 bg-white border-t border-slate-200">
        <form onSubmit={handleSubmit} className="relative">
          <input
            type="text"
            className="w-full input-box-light focus:ring-1 focus:ring-slate-900 focus:border-slate-900 outline-none transition-all text-sm"
            placeholder="Submit inquiry or cross-examination based on the report..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={isThinking}
          />
          <button
            type="submit"
            disabled={!input.trim() || isThinking}
            className="absolute right-4 top-1/2 -translate-y-1/2 p-2 text-slate-400 hover:text-slate-900 disabled:opacity-30"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
            </svg>
          </button>
        </form>
        <div className="mt-2 text-[10px] text-slate-400 text-center uppercase tracking-widest">
          Strict Reference to Diagnostic Framework & Metadata
        </div>
      </div>
    </section>
  );
};

export default FollowUpChat;
