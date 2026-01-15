
import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import EvaluationForm from './components/EvaluationForm';
import FollowUpChat from './components/FollowUpChat';
import HistoryManager from './components/HistoryManager';
import { EvaluationRequest, EvaluationReport, ChatMessage, WritingCategory, HistoryEntry } from './types';
import { evaluateWriting, chatWithEvaluation } from './geminiService';

const LOCAL_STORAGE_KEY = 'lithos_evaluation_history_feed_v3';

const App: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  
  // Chat State (Global across history)
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [isChatThinking, setIsChatThinking] = useState(false);

  // Load history from local storage on mount
  useEffect(() => {
    const savedHistory = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (savedHistory) {
      try {
        const parsed = JSON.parse(savedHistory);
        setHistory(parsed);
        // Expand the most recent one by default if it exists
        if (parsed.length > 0) {
          setExpandedId(parsed[0].id);
        }
      } catch (e) {
        console.error("Failed to parse history", e);
      }
    }
  }, []);

  // Save history to local storage whenever it changes
  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(history));
  }, [history]);

  const handleEvaluation = async (request: EvaluationRequest) => {
    setLoading(true);
    setError(null);
    
    try {
      const result = await evaluateWriting(request);
      
      // Save to history
      const newId = crypto.randomUUID();
      const newEntry: HistoryEntry = {
        id: newId,
        timestamp: new Date().toLocaleString(),
        title: `Manuscript Evaluation: ${request.category} (${new Date().toLocaleDateString()})`,
        report: result,
        request: request
      };
      
      setHistory(prev => [newEntry, ...prev]);
      setExpandedId(newId); // Auto-expand newest
      setChatMessages([]); // Optional: reset chat context for new evaluation, or keep for continuity

      setTimeout(() => {
        document.getElementById(`entry-${newId}`)?.scrollIntoView({ behavior: 'smooth' });
      }, 500);
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred during evaluation.');
    } finally {
      setLoading(false);
    }
  };

  const handleFollowUpMessage = async (content: string) => {
    const activeEntry = history.find(h => h.id === expandedId) || history[0];
    if (!activeEntry) return;
    
    const newUserMessage: ChatMessage = { role: 'user', content };
    const updatedHistory = [...chatMessages, newUserMessage];
    setChatMessages(updatedHistory);
    setIsChatThinking(true);

    try {
      const response = await chatWithEvaluation(
        activeEntry.report, 
        updatedHistory, 
        activeEntry.request.category, 
        history
      );
      setChatMessages([...updatedHistory, { role: 'model', content: response }]);
    } catch (err: any) {
      setError(err.message || 'Chat system diagnostic error.');
    } finally {
      setIsChatThinking(false);
    }
  };

  const handleDeleteHistory = (id: string) => {
    setHistory(prev => prev.filter(h => h.id !== id));
    if (expandedId === id) setExpandedId(null);
  };

  const handleUpdateTitle = (id: string, newTitle: string) => {
    setHistory(prev => prev.map(h => h.id === id ? { ...h, title: newTitle } : h));
  };

  const currentYear = new Date().getFullYear();

  return (
    <div className="min-h-screen flex flex-col bg-slate-50/50">
      <Header />
      
      <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-12 text-center max-w-3xl mx-auto">
          <h1 className="text-4xl font-bold text-slate-900 tracking-tight mb-4 uppercase">Lithos Evaluation Protocol</h1>
          <p className="text-slate-600 leading-relaxed text-lg">
            A persistent feed of rigorous linguistic and structural manuscript assessments. 
            Submit new work or cross-examine historical diagnostics via the analytical assistant.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Main Feed Column */}
          <div className="lg:col-span-8 space-y-12">
            
            {/* New Evaluation Input */}
            <section className="animate-in fade-in duration-500">
              <div className="flex items-center gap-4 mb-6">
                <h2 className="text-[10px] font-bold text-slate-900 uppercase tracking-[0.4em]">Initialize Diagnostic</h2>
                <div className="h-[1px] flex-1 bg-slate-200"></div>
              </div>
              <EvaluationForm onSubmit={handleEvaluation} isLoading={loading} />
            </section>

            {error && (
              <div className="bg-rose-50 border border-rose-200 text-rose-700 p-6 rounded-lg text-sm font-medium">
                <h4 className="font-bold mb-2 uppercase tracking-wide">System Diagnostic Error</h4>
                {error}
              </div>
            )}

            {loading && (
              <div className="flex flex-col items-center justify-center py-24 space-y-6 bg-white border border-slate-100 rounded-lg animate-pulse">
                <div className="w-16 h-16 border-4 border-slate-100 border-t-slate-900 rounded-full animate-spin"></div>
                <div className="text-center">
                  <h3 className="text-xs font-bold text-slate-900 uppercase tracking-[0.3em] mb-2">Analyzing Manuscript Structures</h3>
                  <p className="text-slate-500 text-sm max-w-xs">Quantifying linguistic complexity and critical integrity...</p>
                </div>
              </div>
            )}

            {/* Evaluation History Feed */}
            <HistoryManager 
              history={history} 
              onDelete={handleDeleteHistory}
              onUpdateTitle={handleUpdateTitle}
              expandedId={expandedId}
              setExpandedId={setExpandedId}
            />
          </div>

          {/* Assistant Sidebar */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-6">
            <div className="flex items-center gap-4 mb-2">
              <h2 className="text-[10px] font-bold text-slate-900 uppercase tracking-[0.4em]">Consultancy Module</h2>
              <div className="h-[1px] flex-1 bg-slate-200"></div>
            </div>
            
            <div className="bg-white border border-slate-200 rounded-lg p-5 mb-4">
              <p className="text-[11px] text-slate-500 leading-relaxed italic">
                The assistant is context-aware of your entire evaluation feed. You may query specific reports or request comparative analytics.
              </p>
            </div>

            <FollowUpChat 
              report={history.find(h => h.id === expandedId)?.report || history[0]?.report} 
              messages={chatMessages} 
              onSendMessage={handleFollowUpMessage} 
              isThinking={isChatThinking} 
            />
            
            <div className="text-center">
               <button 
                onClick={() => setChatMessages([])}
                className="text-[9px] font-bold text-slate-400 uppercase tracking-widest hover:text-slate-900 transition-colors"
               >
                 Clear Chat Thread
               </button>
            </div>
          </aside>
        </div>
      </main>

      <footer className="bg-white border-t border-slate-200 py-12 mt-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="text-slate-400 text-[10px] font-bold uppercase tracking-[0.5em] mb-4">Lithos Analytical Systems</div>
          <p className="text-slate-400 text-xs">
            © {currentYear} Lithos Protocol. All evaluations are persistently stored in local memory.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default App;
