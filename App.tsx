import React, { useState, useRef, useEffect } from 'react';
import { generateStreamResponse } from './services/geminiService';
import { Role, Message, QuickAction } from './types';
import ChatMessage from './components/ChatMessage';
import QuickActionCard from './components/QuickActionCard';
import { SendIcon, CompassIcon, PenToolIcon, TrendingUpIcon, SparklesIcon, TrashIcon } from './components/icons';

// Predefined suggestion chips for users who don't know where to start
const QUICK_ACTIONS: QuickAction[] = [
  {
    id: '1',
    icon: <CompassIcon className="w-5 h-5" />,
    label: '赛道定位',
    prompt: '我想做小红书但不知道选什么赛道。请帮我分析我的优势（或目前的热门趋势）并推荐3个有潜力的方向。',
    description: '找到你的垂直领域和目标受众。'
  },
  {
    id: '2',
    icon: <PenToolIcon className="w-5 h-5" />,
    label: '主页装修',
    prompt: '帮我优化小红书主页。什么样的头像、昵称和简介更吸引人？请给我一个“高转化率”的主页模板。',
    description: '打造吸粉的账号门面。'
  },
  {
    id: '3',
    icon: <SparklesIcon className="w-5 h-5" />,
    label: '爆款选题',
    prompt: '我想发关于[插入话题]的内容。请给我5个容易出爆款的选题，并包含吸引人的标题（钩子）。',
    description: '热门话题与吸睛标题技巧。'
  },
  {
    id: '4',
    icon: <TrendingUpIcon className="w-5 h-5" />,
    label: '涨粉运营',
    prompt: '我的笔记浏览量卡在100左右。如何提升互动率并突破“流量池”限制？',
    description: '突破新手期流量瓶颈。'
  }
];

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 120)}px`;
    }
  }, [inputValue]);

  const handleSendMessage = async (content: string) => {
    if (!content.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: Role.USER,
      content: content,
      timestamp: Date.now(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);

    // Reset textarea height
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }

    try {
      // Create a placeholder for the bot response
      const botMessageId = (Date.now() + 1).toString();
      const initialBotMessage: Message = {
        id: botMessageId,
        role: Role.MODEL,
        content: '', // Start empty
        timestamp: Date.now(),
      };
      
      setMessages((prev) => [...prev, initialBotMessage]);

      const history = messages.map(m => ({ role: m.role, content: m.content }));
      const stream = generateStreamResponse(history, content);
      
      let fullText = '';
      
      for await (const chunk of stream) {
        fullText += chunk;
        setMessages((prev) => 
          prev.map((msg) => 
            msg.id === botMessageId ? { ...msg, content: fullText } : msg
          )
        );
      }

    } catch (error) {
      console.error("Failed to generate response", error);
      const errorMessage: Message = {
        id: (Date.now() + 2).toString(),
        role: Role.MODEL,
        content: "抱歉，连接服务时遇到问题，请检查您的网络或 API Key。",
        timestamp: Date.now(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage(inputValue);
    }
  };

  const clearChat = () => {
    if (window.confirm('确定要清空所有对话记录吗？')) {
      setMessages([]);
    }
  };

  return (
    <div className="flex flex-col h-full max-w-4xl mx-auto bg-gray-50 shadow-2xl overflow-hidden md:rounded-xl md:my-4 md:h-[calc(100vh-2rem)] md:border md:border-gray-200">
      
      {/* Header */}
      <header className="bg-white border-b border-gray-100 p-4 flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-xhs-red rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-red-200">
            小
          </div>
          <div>
            <h1 className="font-bold text-lg text-gray-900">小红书起号助手</h1>
            <p className="text-xs text-gray-500 font-medium">你的专属 AI 运营专家</p>
          </div>
        </div>
        
        {messages.length > 0 && (
          <button 
            onClick={clearChat}
            className="p-2 text-gray-400 hover:text-xhs-red hover:bg-red-50 rounded-lg transition-colors"
            title="清空对话"
          >
            <TrashIcon className="w-5 h-5" />
          </button>
        )}
      </header>

      {/* Chat Area */}
      <main className="flex-1 overflow-y-auto p-4 md:p-6 bg-[#fbfbfb]">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center min-h-[60vh] animate-fade-in-up">
            <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center shadow-lg mb-6">
              <SparklesIcon className="w-10 h-10 text-xhs-red" />
            </div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">开启你的博主之路</h2>
            <p className="text-gray-500 text-center max-w-md mb-10">
              我可以帮你进行账号定位、优化主页装修，以及策划爆款内容选题。
            </p>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full max-w-2xl">
              {QUICK_ACTIONS.map((action) => (
                <QuickActionCard 
                  key={action.id} 
                  action={action} 
                  onClick={handleSendMessage} 
                />
              ))}
            </div>
          </div>
        ) : (
          <div className="max-w-3xl mx-auto">
            {messages.map((msg) => (
              <ChatMessage key={msg.id} message={msg} />
            ))}
            {isLoading && (
              <div className="flex justify-start mb-6 animate-fade-in-up">
                 <div className="flex-shrink-0 mr-3">
                  <div className="w-8 h-8 rounded-full bg-xhs-red flex items-center justify-center text-white shadow-sm">
                    <SparklesIcon className="w-4 h-4 animate-pulse" />
                  </div>
                </div>
                <div className="bg-white px-4 py-3 rounded-2xl rounded-tl-none border border-gray-100 flex items-center space-x-1">
                  <div className="w-2 h-2 bg-gray-300 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                  <div className="w-2 h-2 bg-gray-300 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                  <div className="w-2 h-2 bg-gray-300 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        )}
      </main>

      {/* Input Area */}
      <footer className="bg-white p-4 border-t border-gray-100">
        {messages.length > 0 && (
          <div className="max-w-3xl mx-auto mb-3 flex gap-2 overflow-x-auto no-scrollbar pb-1">
             {QUICK_ACTIONS.map((action) => (
               <button
                 key={action.id}
                 onClick={() => handleSendMessage(action.prompt)}
                 disabled={isLoading}
                 className="flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 bg-gray-50 border border-gray-200 rounded-full text-xs font-medium text-gray-600 hover:bg-red-50 hover:text-xhs-red hover:border-red-200 transition-all shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
               >
                 {React.isValidElement(action.icon) ? React.cloneElement(action.icon as React.ReactElement<any>, { className: "w-3.5 h-3.5" }) : null}
                 {action.label}
               </button>
             ))}
          </div>
        )}
        <div className="max-w-3xl mx-auto relative flex items-end gap-2 bg-gray-100 p-2 rounded-2xl border border-transparent focus-within:border-xhs-red/20 focus-within:bg-white focus-within:shadow-md transition-all duration-300">
          <textarea
            ref={textareaRef}
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="问问关于小红书运营的问题..."
            className="flex-1 bg-transparent border-none outline-none resize-none p-2 text-gray-800 placeholder-gray-400 min-h-[44px] max-h-[120px]"
            rows={1}
            disabled={isLoading}
          />
          <button
            onClick={() => handleSendMessage(inputValue)}
            disabled={!inputValue.trim() || isLoading}
            className={`p-3 rounded-xl flex items-center justify-center transition-all duration-200 ${
              inputValue.trim() && !isLoading
                ? 'bg-xhs-red text-white shadow-md hover:shadow-lg transform hover:-translate-y-0.5' 
                : 'bg-gray-200 text-gray-400 cursor-not-allowed'
            }`}
          >
            <SendIcon className="w-5 h-5" />
          </button>
        </div>
        <div className="text-center mt-2">
           <p className="text-[10px] text-gray-400">AI 生成内容仅供参考，请核实重要信息。</p>
        </div>
      </footer>
    </div>
  );
};

export default App;