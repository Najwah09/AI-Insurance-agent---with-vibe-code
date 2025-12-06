import React from 'react';
import { Message, Sender } from '../types';
import ReactMarkdown from 'react-markdown';
import { User, Bot, AlertCircle } from 'lucide-react';

interface ChatMessageProps {
  message: Message;
}

export const ChatMessage: React.FC<ChatMessageProps> = ({ message }) => {
  const isUser = message.sender === Sender.USER;
  const isSystem = message.sender === Sender.SYSTEM;

  if (isSystem) {
    return (
      <div className="flex items-center justify-center my-4 space-x-2 text-xs text-gray-400">
        <AlertCircle size={14} />
        <span>{message.text}</span>
      </div>
    );
  }

  return (
    <div className={`flex w-full mb-4 ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div className={`flex max-w-[80%] md:max-w-[70%] ${isUser ? 'flex-row-reverse' : 'flex-row'} items-end gap-2`}>
        
        {/* Avatar */}
        <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${isUser ? 'bg-blue-600' : 'bg-emerald-600'} text-white shadow-sm`}>
          {isUser ? <User size={16} /> : <Bot size={16} />}
        </div>

        {/* Bubble */}
        <div 
          className={`
            relative px-4 py-3 rounded-2xl text-sm leading-relaxed shadow-sm
            ${isUser 
              ? 'bg-blue-600 text-white rounded-br-none' 
              : 'bg-white text-slate-800 border border-gray-100 rounded-bl-none'
            }
          `}
        >
          <ReactMarkdown>{message.text}</ReactMarkdown>
          <span className={`text-[10px] absolute bottom-1 ${isUser ? 'left-2 text-blue-200' : 'right-2 text-gray-400'}`}>
            {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
        </div>
      </div>
    </div>
  );
};