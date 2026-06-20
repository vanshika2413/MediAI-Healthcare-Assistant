import React, { useState, useEffect, useRef } from 'react';
import api from '../utils/api';
import {
  MessageSquare,
  Send,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Copy,
  Check,
  Download,
  Plus,
  Trash2,
  Loader2,
  User,
  HeartPulse,
  Info,
  ExternalLink,
  ChevronRight
} from 'lucide-react';

interface Message {
  sender: 'user' | 'ai';
  content: string;
  timestamp: string;
  _id?: string;
}

interface Session {
  _id: string;
  title: string;
  createdAt: string;
}

const Chatbot: React.FC = () => {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputMessage, setInputMessage] = useState('');

  const [loadingSessions, setLoadingSessions] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [aiGenerating, setAiGenerating] = useState(false);

  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [isListening, setIsListening] = useState(false);

  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    fetchSessions();
    initSpeechRecognition();
    return () => {
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, aiGenerating]);

  // Speech Recognition initialization
  const initSpeechRecognition = () => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (SpeechRecognition) {
      const rec = new SpeechRecognition();
      rec.continuous = false;
      rec.interimResults = false;
      rec.lang = 'en-US';

      rec.onstart = () => setIsListening(true);
      rec.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInputMessage((prev) => (prev ? prev + ' ' + transcript : transcript));
      };
      rec.onerror = (e: any) => {
        console.error('Speech recognition error:', e);
        setIsListening(false);
      };
      rec.onend = () => setIsListening(false);
      recognitionRef.current = rec;
    }
  };

  const fetchSessions = async () => {
    try {
      setLoadingSessions(true);
      const response = await api.get('/api/chat/sessions');
      if (response.data.success) {
        const loadedSessions = response.data.sessions;
        setSessions(loadedSessions);
        if (loadedSessions.length > 0) {
          selectSession(loadedSessions[0]._id);
        } else {
          // If no sessions, automatically start one
          handleNewSession();
        }
      }
    } catch (err) {
      console.error('Error fetching chat sessions:', err);
    } finally {
      setLoadingSessions(false);
    }
  };

  const selectSession = async (sessionId: string) => {
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
      setSpeakingId(null);
    }
    setCurrentSessionId(sessionId);
    setLoadingMessages(true);
    try {
      const response = await api.get(`/api/chat/sessions/${sessionId}`);
      if (response.data.success) {
        setMessages(response.data.session.messages || []);
      }
    } catch (err) {
      console.error('Error loading session messages:', err);
    } finally {
      setLoadingMessages(false);
    }
  };

  const handleNewSession = async () => {
    try {
      const response = await api.post('/api/chat/sessions');
      if (response.data.success) {
        const newSession = response.data.session;
        setSessions((prev) => [newSession, ...prev]);
        setCurrentSessionId(newSession._id);
        setMessages([]);
      }
    } catch (err) {
      console.error('Error starting new consultation session:', err);
    }
  };

  const handleDeleteSession = async (e: React.MouseEvent, sessionId: string) => {
    e.stopPropagation();
    try {
      const response = await api.delete(`/api/chat/sessions/${sessionId}`);
      if (response.data.success) {
        const filtered = sessions.filter((s) => s._id !== sessionId);
        setSessions(filtered);
        
        if (currentSessionId === sessionId) {
          if (filtered.length > 0) {
            selectSession(filtered[0]._id);
          } else {
            handleNewSession();
          }
        }
      }
    } catch (err) {
      console.error('Error deleting session:', err);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage.trim() || !currentSessionId) return;

    const userText = inputMessage.trim();
    setInputMessage('');
    setAiGenerating(true);

    // Append locally for responsive visual flow
    const optimisticMsg: Message = {
      sender: 'user',
      content: userText,
      timestamp: new Date().toISOString()
    };
    setMessages((prev) => [...prev, optimisticMsg]);

    try {
      const response = await api.post(`/api/chat/sessions/${currentSessionId}`, { message: userText });
      if (response.data.success) {
        const updatedSession = response.data.session;
        setMessages(updatedSession.messages);
        
        // Refresh sessions to sync titles (if updated by first message)
        const updatedSessions = sessions.map((s) => {
          if (s._id === currentSessionId) {
            return { ...s, title: updatedSession.title };
          }
          return s;
        });
        setSessions(updatedSessions);
      }
    } catch (err) {
      console.error('Failed to dispatch query to Gemini backend:', err);
      // Fallback optimistic error bubble
      setMessages((prev) => [
        ...prev,
        {
          sender: 'ai',
          content: '⚠️ **Consultation Dispatch Error.** Failed to establish communication with the healthcare backend. Please verify your internet connection or server configurations.',
          timestamp: new Date().toISOString()
        }
      ]);
    } finally {
      setAiGenerating(false);
    }
  };

  const toggleListening = () => {
    if (!recognitionRef.current) {
      alert('Speech recognition is not supported in this browser. Try Chrome.');
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
    } else {
      recognitionRef.current.start();
    }
  };

  const handleCopyMessage = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleTextToSpeech = (text: string, id: string) => {
    if (!('speechSynthesis' in window)) {
      alert('Text to speech is not supported in this browser.');
      return;
    }

    if (speakingId === id) {
      window.speechSynthesis.cancel();
      setSpeakingId(null);
    } else {
      window.speechSynthesis.cancel();
      // Strip markdown before speaking for cleaner audio representation
      const cleanText = text
        .replace(/\*\*|__/g, '')
        .replace(/\*|-/g, '')
        .replace(/#+/g, '');

      const utterance = new SpeechSynthesisUtterance(cleanText);
      utterance.onend = () => setSpeakingId(null);
      utterance.onerror = () => setSpeakingId(null);
      window.speechSynthesis.speak(utterance);
      setSpeakingId(id);
    }
  };

  const handleExportTranscript = () => {
    if (messages.length === 0) return;

    const formattedTranscript = messages
      .map((m) => `[${m.sender.toUpperCase()} - ${new Date(m.timestamp).toLocaleTimeString()}]\n${m.content}\n`)
      .join('\n----------------------------------------\n\n');

    const element = document.createElement('a');
    const file = new Blob([formattedTranscript], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = `MediAI_Consultation_${currentSessionId}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  // Safe manual renderer for clean markdown visual layout inside bubbles
  const renderMessageContent = (content: string) => {
    const lines = content.split('\n');
    return lines.map((line, idx) => {
      let rendered = line;
      // Bold handling
      const boldRegex = /\*\*(.*?)\*\*/g;
      const parts = [];
      let lastIdx = 0;
      let match;

      while ((match = boldRegex.exec(line)) !== null) {
        if (match.index > lastIdx) {
          parts.push(line.substring(lastIdx, match.index));
        }
        parts.push(<strong key={match.index} className="font-bold text-slate-900">{match[1]}</strong>);
        lastIdx = boldRegex.lastIndex;
      }
      
      if (lastIdx < line.length) {
        parts.push(line.substring(lastIdx));
      }

      const hasBold = parts.length > 0;

      // List formatting
      if (line.trim().startsWith('-') || line.trim().startsWith('*')) {
        const textVal = line.replace(/^[-*]\s+/, '');
        return (
          <li key={idx} className="ml-4 list-disc text-xs leading-relaxed mt-1">
            {hasBold ? parts : textVal}
          </li>
        );
      }

      // Standard paragraphs
      return (
        <p key={idx} className="text-xs leading-relaxed mt-1">
          {hasBold ? parts : rendered}
        </p>
      );
    });
  };

  return (
    <div className="flex bg-card h-[calc(100vh-6rem)] rounded-3xl border border-borderColor overflow-hidden shadow-premium">
      
      {/* Session Navigation Column */}
      <div className="w-80 border-r border-borderColor bg-white flex flex-col justify-between hidden md:flex">
        
        {/* Navigation Header */}
        <div className="p-4 border-b border-borderColor space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-extrabold text-sm text-textMain uppercase tracking-wider">Consultations</h3>
            <button
              onClick={handleNewSession}
              className="bg-primary/10 hover:bg-primary/20 text-primary p-2 rounded-xl transition-all cursor-pointer"
              title="Start New Consultation"
            >
              <Plus size={18} />
            </button>
          </div>
        </div>

        {/* Sessions list */}
        <div className="flex-1 overflow-y-auto p-3 space-y-2">
          {loadingSessions ? (
            <div className="flex justify-center py-12">
              <Loader2 className="animate-spin text-primary" size={24} />
            </div>
          ) : sessions.length === 0 ? (
            <div className="text-center py-12 text-slate-400 text-xs">
              No previous consultation logs found.
            </div>
          ) : (
            sessions.map((s) => (
              <div
                key={s._id}
                onClick={() => selectSession(s._id)}
                className={`w-full p-3.5 rounded-2xl border transition-all text-left flex items-center justify-between group cursor-pointer ${
                  currentSessionId === s._id
                    ? 'bg-primary/5 border-primary text-primary font-semibold'
                    : 'bg-slate-50/50 border-borderColor hover:border-slate-300 text-slate-600'
                }`}
              >
                <div className="flex items-center gap-2.5 truncate mr-2">
                  <MessageSquare size={16} className={currentSessionId === s._id ? 'text-primary' : 'text-slate-400'} />
                  <span className="text-xs truncate">{s.title}</span>
                </div>
                <button
                  onClick={(e) => handleDeleteSession(e, s._id)}
                  className="text-slate-400 hover:text-danger opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded-lg hover:bg-danger/10"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))
          )}
        </div>

        {/* Diagnostic info footer */}
        <div className="p-4 border-t border-borderColor bg-slate-50/50">
          <div className="flex items-center gap-2 text-[10px] text-slate-400 leading-normal">
            <Info size={14} className="flex-shrink-0" />
            <span>Consultation history is stored securely in your patient dossier database.</span>
          </div>
        </div>
      </div>

      {/* Main Chat Column */}
      <div className="flex-1 flex flex-col bg-white">
        
        {/* Chat Header */}
        <div className="p-4 border-b border-borderColor flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-3">
            <div className="bg-primary/10 p-2.5 rounded-2xl text-primary">
              <HeartPulse size={20} className="animate-pulse" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-textMain">MediAI Clinical Consultation</h2>
              <span className="text-[10px] text-slate-400 block mt-0.5">Empathy-driven AI Healthcare assistant</span>
            </div>
          </div>

          {messages.length > 0 && (
            <button
              onClick={handleExportTranscript}
              className="bg-slate-50 hover:bg-slate-100 border border-borderColor text-slate-600 text-xs px-3.5 py-2 rounded-xl flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <Download size={14} /> Export Transcript
            </button>
          )}
        </div>

        {/* Message Stream */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {loadingMessages ? (
            <div className="h-full flex flex-col items-center justify-center space-y-2">
              <Loader2 className="animate-spin text-primary" size={32} />
              <span className="text-xs text-slate-500 font-medium">Retrieving chat records...</span>
            </div>
          ) : messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center max-w-md mx-auto space-y-4">
              <div className="bg-primary/5 p-5 rounded-full text-primary">
                <HeartPulse size={48} />
              </div>
              <h3 className="text-base font-bold text-textMain">Begin Patient Consultation</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Describe active medical inquiries, drug concerns, or lifestyle targets. MediAI will structure medical guidance, safety protocols, and next steps.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full pt-4">
                {[
                  'Explain Metformin use',
                  'What foods lower cholesterol?',
                  'Differentiate cold vs allergies',
                  'Fever safety parameters'
                ].map((sugg) => (
                  <button
                    key={sugg}
                    onClick={() => setInputMessage(sugg)}
                    className="p-3 border border-borderColor hover:border-primary bg-slate-50/50 text-left rounded-2xl hover:bg-primary/5 transition-all text-xs text-slate-600 font-semibold cursor-pointer truncate flex items-center justify-between"
                  >
                    <span>{sugg}</span>
                    <ChevronRight size={14} className="text-slate-400" />
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {messages.map((msg, idx) => {
                const isUser = msg.sender === 'user';
                const msgId = msg._id || `msg-${idx}`;
                return (
                  <div key={msgId} className={`flex items-start gap-3.5 ${isUser ? 'justify-end' : 'justify-start'}`}>
                    
                    {/* Bot avatar */}
                    {!isUser && (
                      <div className="bg-primary/10 text-primary p-2 rounded-xl flex-shrink-0 mt-0.5">
                        <HeartPulse size={16} />
                      </div>
                    )}

                    {/* Bubble */}
                    <div className={`p-4 rounded-3xl max-w-xl border space-y-1.5 shadow-sm relative group ${
                      isUser
                        ? 'bg-primary text-white border-primary/20 rounded-tr-none'
                        : 'bg-card text-slate-700 border-borderColor rounded-tl-none'
                    }`}>
                      
                      {/* Message Content */}
                      <div className="space-y-1 text-slate-800">
                        {isUser ? (
                          <p className="text-xs leading-relaxed text-white">{msg.content}</p>
                        ) : (
                          renderMessageContent(msg.content)
                        )}
                      </div>

                      {/* Bubble Action Bar */}
                      <div className={`flex justify-end gap-1.5 pt-2 mt-1 border-t border-slate-100 ${
                        isUser ? 'border-primary-dark/30 text-primary-light' : 'border-borderColor text-slate-400'
                      }`}>
                        <span className="text-[9px] mr-auto self-center opacity-70">
                          {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                        
                        <button
                          onClick={() => handleCopyMessage(msg.content, msgId)}
                          className={`p-1.5 rounded-lg transition-colors cursor-pointer hover:bg-slate-100/50 ${isUser ? 'hover:bg-primary-dark/30 text-white' : 'text-slate-400 hover:text-slate-700'}`}
                          title="Copy text"
                        >
                          {copiedId === msgId ? <Check size={13} /> : <Copy size={13} />}
                        </button>

                        <button
                          onClick={() => handleTextToSpeech(msg.content, msgId)}
                          className={`p-1.5 rounded-lg transition-colors cursor-pointer hover:bg-slate-100/50 ${isUser ? 'hover:bg-primary-dark/30 text-white' : 'text-slate-400 hover:text-slate-700'}`}
                          title={speakingId === msgId ? 'Stop Speaking' : 'Read Aloud'}
                        >
                          {speakingId === msgId ? <VolumeX size={13} /> : <Volume2 size={13} />}
                        </button>
                      </div>
                    </div>

                    {/* User avatar */}
                    {isUser && (
                      <div className="bg-slate-200 text-slate-600 p-2 rounded-xl flex-shrink-0 mt-0.5">
                        <User size={16} />
                      </div>
                    )}
                  </div>
                );
              })}

              {/* Typing state */}
              {aiGenerating && (
                <div className="flex items-start gap-3.5">
                  <div className="bg-primary/10 text-primary p-2 rounded-xl flex-shrink-0">
                    <HeartPulse size={16} className="animate-spin" />
                  </div>
                  <div className="bg-card text-slate-400 border border-borderColor p-4 rounded-3xl rounded-tl-none flex items-center gap-2">
                    <Loader2 size={14} className="animate-spin text-primary" />
                    <span className="text-xs">MediAI is compiling clinical data...</span>
                  </div>
                </div>
              )}

              <div ref={chatEndRef}></div>
            </div>
          )}
        </div>

        {/* Input Bar */}
        <form onSubmit={handleSendMessage} className="p-4 border-t border-borderColor bg-slate-50 flex gap-3 items-center">
          
          {/* Voice Input */}
          <button
            type="button"
            onClick={toggleListening}
            className={`p-3 rounded-2xl border transition-all cursor-pointer ${
              isListening
                ? 'bg-danger text-white border-danger animate-pulse shadow-md'
                : 'bg-white text-slate-500 border-borderColor hover:bg-slate-100'
            }`}
            title={isListening ? 'Stop recording voice' : 'Dictate message'}
          >
            {isListening ? <MicOff size={18} /> : <Mic size={18} />}
          </button>

          {/* Text input */}
          <input
            type="text"
            required
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            placeholder="Describe health parameters or drug classification questions..."
            className="flex-1 px-4.5 py-3 border border-borderColor rounded-2xl text-xs text-textMain placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary bg-white shadow-inner transition-all"
          />

          {/* Send */}
          <button
            type="submit"
            disabled={!inputMessage.trim() || aiGenerating || !currentSessionId}
            className="bg-primary hover:bg-primary-dark text-white p-3.5 rounded-2xl shadow-premium transition-all disabled:opacity-50 cursor-pointer flex-shrink-0"
          >
            <Send size={16} />
          </button>
        </form>
      </div>
    </div>
  );
};

export default Chatbot;