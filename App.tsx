import React, { useState, useEffect, useRef } from 'react';
import { Send, Menu, X } from 'lucide-react';
import { Message, Sender, SimulationSettings, DEFAULT_SETTINGS } from './types';
import { geminiService } from './services/geminiService';
import { ChatMessage } from './components/ChatMessage';
import { SettingsPanel } from './components/SettingsPanel';

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [settings, setSettings] = useState<SimulationSettings>(DEFAULT_SETTINGS);
  const [showMobileSettings, setShowMobileSettings] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  // Initialize the chat when settings settle or on first load
  const startSimulation = async () => {
    setIsTyping(true);
    setMessages([]); // Clear history on restart
    
    try {
      const greeting = await geminiService.generateInitialGreeting(settings);
      
      const initialMessage: Message = {
        id: crypto.randomUUID(),
        text: greeting,
        sender: Sender.AI,
        timestamp: new Date()
      };
      
      setMessages([initialMessage]);
      geminiService.startChat(settings, [initialMessage]);
      setIsInitialized(true);
    } catch (error) {
      console.error("Failed to start simulation:", error);
      setMessages(prev => [...prev, {
        id: crypto.randomUUID(),
        text: "Error connecting to AI service. Please check your API key.",
        sender: Sender.SYSTEM,
        timestamp: new Date()
      }]);
    } finally {
      setIsTyping(false);
    }
  };

  // Run once on mount
  useEffect(() => {
    if (!isInitialized) {
      startSimulation();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSendMessage = async () => {
    if (!inputText.trim() || isTyping) return;

    const userMsg: Message = {
      id: crypto.randomUUID(),
      text: inputText,
      sender: Sender.USER,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMsg]);
    setInputText('');
    setIsTyping(true);

    // Create a placeholder for the streaming AI response
    const aiMsgId = crypto.randomUUID();
    const aiMsgTimestamp = new Date();
    
    setMessages(prev => [...prev, {
      id: aiMsgId,
      text: "...",
      sender: Sender.AI,
      timestamp: aiMsgTimestamp
    }]);

    try {
      let accumalatedText = "";
      
      await geminiService.sendMessageStream(userMsg.text, (chunk) => {
        accumalatedText += chunk;
        setMessages(prev => prev.map(m => 
          m.id === aiMsgId ? { ...m, text: accumalatedText } : m
        ));
      });
      
    } catch (error) {
       setMessages(prev => prev.map(m => 
          m.id === aiMsgId ? { ...m, text: "Connection interrupted. Please try again." } : m
        ));
    } finally {
      setIsTyping(false);
    }
  };

  const handleRestart = () => {
    setShowMobileSettings(false);
    startSimulation();
  };

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden font-sans">
      {/* Mobile Settings Toggle */}
      <div className="md:hidden fixed top-4 right-4 z-50">
        <button 
          onClick={() => setShowMobileSettings(!showMobileSettings)}
          className="p-2 bg-white rounded-full shadow-lg border border-gray-200 text-slate-700"
        >
          {showMobileSettings ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col h-full max-w-5xl mx-auto w-full md:pr-80">
        <header className="px-6 py-4 bg-white border-b border-gray-200 flex justify-between items-center z-10">
          <div>
            <h1 className="text-xl font-bold text-slate-800">Refund Negotiation</h1>
            <p className="text-xs text-slate-500">You are the Agent. The AI is the Customer.</p>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto px-4 py-6 scrollbar-hide">
          <div className="max-w-2xl mx-auto">
            {messages.map(msg => (
              <ChatMessage key={msg.id} message={msg} />
            ))}
            {isTyping && messages[messages.length-1]?.sender !== Sender.AI && (
              <div className="flex items-center space-x-2 mb-4">
                 <div className="flex-shrink-0 w-8 h-8 rounded-full bg-emerald-600 flex items-center justify-center text-white">
                   <span className="animate-pulse">...</span>
                 </div>
                 <span className="text-xs text-gray-400">Customer is typing...</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        </div>

        <div className="p-4 bg-white border-t border-gray-200">
          <div className="max-w-2xl mx-auto relative flex items-center gap-2">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
              placeholder="Type your response as the agent..."
              className="flex-1 bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-3 pr-12 transition-all outline-none"
              disabled={isTyping}
            />
            <button
              onClick={handleSendMessage}
              disabled={!inputText.trim() || isTyping}
              className={`absolute right-2 p-2 rounded-md transition-colors ${
                !inputText.trim() || isTyping 
                  ? 'text-gray-400 bg-transparent cursor-not-allowed' 
                  : 'text-blue-600 hover:bg-blue-50'
              }`}
            >
              <Send size={20} />
            </button>
          </div>
        </div>
      </div>

      {/* Settings Sidebar - Desktop */}
      <div className="hidden md:block w-80 fixed right-0 top-0 h-full p-4 border-l border-gray-200 bg-gray-50/50 backdrop-blur-sm z-20">
        <SettingsPanel 
          settings={settings} 
          onSettingsChange={setSettings} 
          onReset={handleRestart}
          disabled={isTyping}
        />
      </div>

      {/* Settings Sidebar - Mobile */}
      {showMobileSettings && (
        <div className="fixed inset-0 z-40 bg-black/20 backdrop-blur-sm md:hidden">
          <div className="absolute right-0 top-0 h-full w-80 bg-white shadow-2xl p-4 animate-in slide-in-from-right duration-300">
             <SettingsPanel 
              settings={settings} 
              onSettingsChange={setSettings} 
              onReset={handleRestart}
              disabled={isTyping}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default App;