import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MessageSquare, X, Send, Sparkles, User, MessageCircle } from 'lucide-react';
import { ChatMessage } from '../types';

export default function SupportChat() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-msg',
      sender: 'assistant',
      text: 'Halo Chingu! Selamat datang di Customer Service K-Pop Pastel Store! 🦄💖 Aku adalah asisten virtualmu. Ada yang ingin kamu tanyakan mengenai pre-order terbaru, sistem restock stok real-time, atau rincian pembayaran lokal? Aku siap membantumu!',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping, isOpen]);

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim()) return;

    const userMsg: ChatMessage = {
      id: 'user-' + Date.now(),
      sender: 'user',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText('');
    setIsTyping(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: [...messages, userMsg] })
      });
      const data = await response.json();
      
      const assistantMsg: ChatMessage = {
        id: 'assistant-' + Date.now(),
        sender: 'assistant',
        text: data.reply || 'Maaf Chingu, terjadi kesalahan jaringan. Ada yang bisa saya bantu lagi? 💕',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      console.error('Chat API Error:', err);
      // Fallback
      const fallbackMsg: ChatMessage = {
        id: 'assistant-err-' + Date.now(),
        sender: 'assistant',
        text: 'Chingu, CS kami lagi agak ramai nih. Tapi tenang, pesanan po atau album-mu aman kok! Ada pertanyaan spesifik yang ingin kamu tanyakan kembali? 😊🌸',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages((prev) => [...prev, fallbackMsg]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleQuickQuestion = (qn: string) => {
    handleSendMessage(qn);
  };

  return (
    <div className="fixed bottom-6 right-6 z-40">
      {/* Balloon Trigger Button */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center justify-center w-14 h-14 rounded-full bg-sky-400 hover:bg-sky-500 text-white shadow-2xl relative cursor-pointer"
        id="chat-trigger-button"
        aria-label="Open support chat"
      >
        <AnimatePresence mode="wait">
          {isOpen ? (
            <motion.div
              key="close-icon"
              initial={{ rotate: -90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: 90, opacity: 0 }}
              transition={{ duration: 0.15 }}
            >
              <X className="w-6 h-6" />
            </motion.div>
          ) : (
            <motion.div
              key="chat-icon"
              initial={{ rotate: 90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: -90, opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="relative"
            >
              <MessageCircle className="w-6 h-6" />
              {/* Pulsing indicator */}
              <span className="absolute -top-1.5 -right-1.5 w-3 h-3 bg-rose-400 border-2 border-sky-400 rounded-full animate-ping" />
              <span className="absolute -top-1.5 -right-1.5 w-3 h-3 bg-rose-400 border-2 border-sky-400 rounded-full" />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.button>

      {/* Chat Windows Container */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.9 }}
            transition={{ type: 'spring', stiffness: 260, damping: 25 }}
            className="absolute bottom-16 right-0 w-80 sm:w-96 h-[500px] bg-white rounded-3xl shadow-3xl flex flex-col overflow-hidden border border-sky-100"
            id="chat-window-container"
          >
            {/* Header */}
            <div className="p-4 bg-sky-400 text-white flex items-center justify-between border-b gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center backdrop-blur-sm self-center">
                  <Sparkles className="w-5 h-5 text-amber-200 fill-amber-200" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold tracking-tight leading-tighter">
                    Chingu CS Assistant
                  </h3>
                  <div className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-emerald-300 animate-pulse" />
                    <span className="text-[10px] text-sky-100 font-mono">
                      Online • AI Powered
                    </span>
                  </div>
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1.5 hover:bg-white/10 rounded-xl transition-colors text-sky-100 hover:text-white"
                id="close-chat-btn"
                aria-label="Close"
              >
                <X className="w-4.5 h-4.5" />
              </button>
            </div>

            {/* Chat Body */}
            <div
              ref={scrollRef}
              className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/70"
              id="chat-messages-box"
            >
              {messages.map((msg) => {
                const isMe = msg.sender === 'user';
                return (
                  <div
                    key={msg.id}
                    className={`flex items-end gap-2 ${isMe ? 'flex-row-reverse' : 'flex-row'}`}
                  >
                    {/* Avatar */}
                    {!isMe && (
                      <div className="w-7 h-7 rounded-full bg-sky-100 text-sky-500 flex items-center justify-center text-[10px] font-bold shrink-0 shadow-sm">
                        🌸
                      </div>
                    )}
                    {isMe && (
                      <div className="w-7 h-7 rounded-full bg-indigo-100 text-indigo-500 flex items-center justify-center text-[10px] font-bold shrink-0 shadow-sm">
                        <User className="w-4 h-4" />
                      </div>
                    )}

                    {/* Balloon Bubble */}
                    <div className="flex flex-col max-w-[75%] gap-0.5">
                      <div
                        className={`text-xs p-3 rounded-2xl ${
                          isMe
                            ? 'bg-sky-400 text-white rounded-br-none'
                            : 'bg-white text-slate-700 border border-slate-100 rounded-bl-none shadow'
                        } leading-relaxed break-words`}
                      >
                        {msg.text}
                      </div>
                      <span
                        className={`text-[9px] font-mono text-slate-400 ${
                          isMe ? 'text-right' : 'text-left'
                        } mt-1`}
                      >
                        {msg.timestamp}
                      </span>
                    </div>
                  </div>
                );
              })}

              {isTyping && (
                <div className="flex items-end gap-2">
                  <div className="w-7 h-7 rounded-full bg-sky-100 text-sky-500 flex items-center justify-center text-[10px] font-bold shrink-0 shadow-sm">
                    🌸
                  </div>
                  <div className="bg-white p-3 rounded-2xl rounded-bl-none border border-slate-100 shadow flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 bg-slate-300 rounded-full animate-bounce delay-0" />
                    <span className="w-2.5 h-2.5 bg-slate-300 rounded-full animate-bounce [animation-delay:0.2s]" />
                    <span className="w-2.5 h-2.5 bg-slate-300 rounded-full animate-bounce [animation-delay:0.4s]" />
                  </div>
                </div>
              )}
            </div>

            {/* Quick Prompts */}
            <div className="px-3 py-2 bg-slate-50 border-t border-slate-100 overflow-x-auto flex gap-1.5 whitespace-nowrap scrollbar-none">
              <button
                onClick={() => handleQuickQuestion('Bagaimana jaminan pre-order?')}
                className="cursor-pointer text-[10px] bg-white border border-slate-200 hover:border-sky-300 hover:bg-sky-50 text-slate-600 rounded-full py-1.5 px-3 transition-all font-medium whitespace-nowrap"
                id="quick-po"
              >
                📦 Estimasi Pre-Order
              </button>
              <button
                onClick={() => handleQuickQuestion('Gimana dapet notifikasi restock?')}
                className="cursor-pointer text-[10px] bg-white border border-slate-200 hover:border-sky-300 hover:bg-sky-50 text-slate-600 rounded-full py-1.5 px-3 transition-all font-medium whitespace-nowrap"
                id="quick-restock"
              >
                🔔 Notifikasi Restock
              </button>
              <button
                onClick={() => handleQuickQuestion('Metode pembayaran apa saja?')}
                className="cursor-pointer text-[10px] bg-white border border-slate-200 hover:border-sky-300 hover:bg-sky-50 text-slate-600 rounded-full py-1.5 px-3 transition-all font-medium whitespace-nowrap"
                id="quick-pay"
              >
                💳 Pembayaran Lokal
              </button>
              <button
                onClick={() => handleQuickQuestion('Boleh tau detail album band Kickflip?')}
                className="cursor-pointer text-[10px] bg-white border border-slate-200 hover:border-sky-300 hover:bg-sky-50 text-slate-600 rounded-full py-1.5 px-3 transition-all font-medium whitespace-nowrap"
                id="quick-kickflip"
              >
                🛹 Rookie: Kickflip Album
              </button>
            </div>

            {/* Input Bar */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage(inputText);
              }}
              className="p-3 bg-white border-t border-slate-100 flex items-center gap-2"
              id="chat-form"
            >
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Tulis pesan untuk Chingu CS..."
                className="flex-1 bg-slate-100 border-none rounded-full px-4 py-2 text-xs focus:ring-1 focus:ring-sky-200 select-all"
                id="chat-text-input"
              />
              <button
                type="submit"
                disabled={!inputText.trim()}
                className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors shrink-0 cursor-pointer ${
                  inputText.trim() ? 'bg-sky-400 text-white hover:bg-sky-500' : 'bg-slate-100 text-slate-300'
                }`}
                id="send-chat-btn"
                aria-label="Send message"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
