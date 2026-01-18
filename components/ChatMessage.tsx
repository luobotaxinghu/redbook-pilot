import React from 'react';
import Markdown from 'react-markdown';
import { Role, Message } from '../types';
import { UserIcon, BotIcon } from './icons';

interface ChatMessageProps {
  message: Message;
}

const ChatMessage: React.FC<ChatMessageProps> = ({ message }) => {
  const isUser = message.role === Role.USER;

  // Custom components for React Markdown to style elements with Tailwind
  const markdownComponents = {
    // Paragraphs
    p: ({ children }: any) => <p className="mb-2 last:mb-0 leading-relaxed">{children}</p>,
    
    // Lists
    ul: ({ children }: any) => <ul className="list-disc pl-5 mb-2 space-y-1">{children}</ul>,
    ol: ({ children }: any) => <ol className="list-decimal pl-5 mb-2 space-y-1">{children}</ol>,
    li: ({ children }: any) => <li className="pl-1">{children}</li>,
    
    // Headings
    h1: ({ children }: any) => <h1 className="text-lg font-bold mt-4 mb-2">{children}</h1>,
    h2: ({ children }: any) => <h2 className="text-base font-bold mt-3 mb-2">{children}</h2>,
    h3: ({ children }: any) => <h3 className="font-bold mt-2 mb-1">{children}</h3>,
    
    // Formatting
    strong: ({ children }: any) => <strong className="font-bold">{children}</strong>,
    em: ({ children }: any) => <em className="italic">{children}</em>,
    
    // Blockquotes
    blockquote: ({ children }: any) => (
      <blockquote className={`border-l-4 pl-3 py-1 my-2 italic ${isUser ? 'border-white/40 bg-white/10' : 'border-xhs-red/30 bg-gray-50 text-gray-600'}`}>
        {children}
      </blockquote>
    ),

    // Code
    code: ({ node, inline, className, children, ...props }: any) => {
      // Inline code
      if (inline) {
        return (
          <code 
            className={`px-1.5 py-0.5 rounded text-sm font-mono ${
              isUser 
                ? 'bg-white/20 text-white' 
                : 'bg-gray-100 text-xhs-red'
            }`} 
            {...props}
          >
            {children}
          </code>
        );
      }
      // Block code
      return (
        <pre className={`p-3 rounded-lg overflow-x-auto my-2 text-sm font-mono ${
          isUser 
            ? 'bg-black/20 text-white' 
            : 'bg-gray-800 text-gray-100'
        }`}>
          <code {...props}>{children}</code>
        </pre>
      );
    },
    
    // Links
    a: ({ href, children }: any) => (
      <a 
        href={href} 
        target="_blank" 
        rel="noopener noreferrer" 
        className={`underline underline-offset-2 ${isUser ? 'text-white hover:text-gray-200' : 'text-blue-600 hover:text-blue-800'}`}
      >
        {children}
      </a>
    ),
  };

  return (
    <div className={`flex w-full mb-6 ${isUser ? 'justify-end' : 'justify-start'} animate-fade-in-up`}>
      {!isUser && (
        <div className="flex-shrink-0 mr-3">
          <div className="w-8 h-8 rounded-full bg-xhs-red flex items-center justify-center text-white shadow-sm">
            <BotIcon className="w-5 h-5" />
          </div>
        </div>
      )}
      
      <div className={`max-w-[85%] sm:max-w-[75%] flex flex-col ${isUser ? 'items-end' : 'items-start'}`}>
        <div 
          className={`px-5 py-3.5 rounded-2xl text-[15px] shadow-sm overflow-hidden ${
            isUser 
              ? 'bg-xhs-red text-white rounded-tr-none' 
              : 'bg-white text-xhs-text border border-gray-100 rounded-tl-none'
          }`}
        >
          <Markdown components={markdownComponents}>
            {message.content}
          </Markdown>
        </div>
        <span className="text-xs text-gray-400 mt-1 px-1">
          {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </span>
      </div>

      {isUser && (
        <div className="flex-shrink-0 ml-3">
          <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center text-gray-600">
            <UserIcon className="w-5 h-5" />
          </div>
        </div>
      )}
    </div>
  );
};

export default ChatMessage;