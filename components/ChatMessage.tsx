import React from 'react';
import { ChatMessage as ChatMessageType } from '../types';
import BotIcon from './icons/BotIcon';
import UserIcon from './icons/UserIcon';
import FileTextIcon from './icons/FileTextIcon';
import { marked } from 'marked';

interface ChatMessageProps {
  message: ChatMessageType;
}

const ChatMessage: React.FC<ChatMessageProps> = ({ message }) => {
  const isModel = message.role === 'model';
  const parsedContent = { __html: marked.parse(message.content) };
  
  return (
    <div className={`flex items-start gap-4 p-4 ${isModel ? 'bg-dark-surface/50 rounded-lg' : ''}`}>
      <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${isModel ? 'bg-brand-secondary' : 'bg-brand-primary'}`}>
        {isModel ? <BotIcon className="h-5 w-5 text-white" /> : <UserIcon className="h-5 w-5 text-white" />}
      </div>
      <div className="flex-grow pt-1">
        <p className="font-bold text-dark-text-primary mb-1">{isModel ? 'Gemini' : 'You'}</p>
        <div
            className="prose prose-invert prose-sm max-w-none text-dark-text-primary"
            dangerouslySetInnerHTML={parsedContent}
        />
        {message.citations && message.citations.length > 0 && (
          <div className="mt-4">
            <h4 className="text-xs font-semibold text-dark-text-secondary uppercase mb-2">Sources</h4>
            <div className="flex flex-col space-y-2">
              {message.citations.map((citation, index) => (
                <a
                  key={index}
                  href={citation.uri}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center text-sm text-blue-400 hover:text-blue-300 transition-colors bg-gray-800/50 p-2 rounded-md"
                >
                  <FileTextIcon className="h-4 w-4 mr-2 flex-shrink-0" />
                  <span className="truncate">{citation.title || 'Untitled Source'}</span>
                </a>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatMessage;
