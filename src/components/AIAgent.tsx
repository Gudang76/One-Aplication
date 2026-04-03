import { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Loader2, Sparkles, X } from 'lucide-react';
import { GoogleGenAI } from "@google/genai";
import ReactMarkdown from 'react-markdown';
import { Transaction, ChatMessage } from '@/src/types';
import { cn } from '@/src/lib/utils';

interface AIAgentProps {
  transactions: Transaction[];
  onClose: () => void;
}

export default function AIAgent({ transactions, onClose }: AIAgentProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'model', content: "Hello! I'm your FinTrack AI assistant. How can I help you with your finances today? I can analyze your spending, suggest budgets, or answer any financial questions." }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setIsLoading(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });
      
      const transactionContext = transactions.map(t => ({
        type: t.type,
        amount: t.amount,
        category: t.category,
        date: t.date,
        note: t.note
      }));

      const systemInstruction = `
        You are a professional financial advisor agent for an app called FinTrack AI.
        You have access to the user's transaction history: ${JSON.stringify(transactionContext)}.
        Your goal is to help the user manage their money better.
        Be concise, helpful, and encouraging.
        If asked about spending, analyze the provided transactions.
        If the user asks for advice, provide practical financial tips.
        Use Markdown for formatting.
      `;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: [
          { role: 'user', parts: [{ text: userMessage }] }
        ],
        config: {
          systemInstruction,
          temperature: 0.7,
        }
      });

      const aiResponse = response.text || "I'm sorry, I couldn't process that request.";
      setMessages(prev => [...prev, { role: 'model', content: aiResponse }]);
    } catch (error) {
      console.error("AI Error:", error);
      setMessages(prev => [...prev, { role: 'model', content: "Sorry, I'm having trouble connecting to my brain right now. Please try again later." }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-white md:relative md:h-[600px] md:w-full md:rounded-3xl md:shadow-2xl overflow-hidden animate-in slide-in-from-right duration-300">
      <div className="flex items-center justify-between bg-blue-600 p-4 text-white">
        <div className="flex items-center space-x-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/20 backdrop-blur-md">
            <Bot className="h-6 w-6" />
          </div>
          <div>
            <h3 className="font-bold">FinTrack AI Agent</h3>
            <div className="flex items-center space-x-1">
              <div className="h-2 w-2 rounded-full bg-green-400 animate-pulse" />
              <span className="text-xs text-blue-100">Online & Ready</span>
            </div>
          </div>
        </div>
        <button onClick={onClose} className="rounded-full p-2 hover:bg-white/10 transition-colors">
          <X className="h-6 w-6" />
        </button>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
        {messages.map((msg, i) => (
          <div key={i} className={cn(
            "flex w-full",
            msg.role === 'user' ? "justify-end" : "justify-start"
          )}>
            <div className={cn(
              "flex max-w-[85%] space-x-2",
              msg.role === 'user' ? "flex-row-reverse space-x-reverse" : "flex-row"
            )}>
              <div className={cn(
                "flex h-8 w-8 shrink-0 items-center justify-center rounded-full",
                msg.role === 'user' ? "bg-blue-100 text-blue-600" : "bg-white text-gray-600 shadow-sm"
              )}>
                {msg.role === 'user' ? <User className="h-5 w-5" /> : <Bot className="h-5 w-5" />}
              </div>
              <div className={cn(
                "rounded-2xl px-4 py-2 text-sm shadow-sm",
                msg.role === 'user' ? "bg-blue-600 text-white" : "bg-white text-gray-800"
              )}>
                <div className="prose prose-sm max-w-none dark:prose-invert">
                  <ReactMarkdown>{msg.content}</ReactMarkdown>
                </div>
              </div>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="flex space-x-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-gray-600 shadow-sm">
                <Bot className="h-5 w-5" />
              </div>
              <div className="flex items-center space-x-2 rounded-2xl bg-white px-4 py-2 text-sm shadow-sm">
                <Loader2 className="h-4 w-4 animate-spin text-blue-600" />
                <span className="text-gray-500 italic">Analyzing your finances...</span>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="border-t border-gray-100 bg-white p-4">
        <div className="relative flex items-center">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Ask me anything about your spending..."
            className="w-full rounded-2xl border-2 border-gray-100 bg-gray-50 px-4 py-3 pr-12 focus:border-blue-500 focus:bg-white focus:outline-none transition-all"
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || isLoading}
            className="absolute right-2 rounded-xl bg-blue-600 p-2 text-white shadow-lg shadow-blue-200 hover:bg-blue-700 disabled:opacity-50 transition-all"
          >
            <Send className="h-5 w-5" />
          </button>
        </div>
        <div className="mt-2 flex items-center justify-center space-x-1 text-[10px] text-gray-400">
          <Sparkles className="h-3 w-3" />
          <span>Powered by Gemini AI</span>
        </div>
      </div>
    </div>
  );
}
