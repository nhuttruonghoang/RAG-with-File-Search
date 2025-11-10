
import React, { useRef, useEffect } from 'react';
import { ChatMessage as ChatMessageType } from '../types';
import ChatMessage from './ChatMessage';
import SendIcon from './icons/SendIcon';
import SpinnerIcon from './icons/SpinnerIcon';

interface ChatInterfaceProps {
  messages: ChatMessageType[];
  userInput: string;
  setUserInput: (input: string) => void;
  handleSendMessage: (e: React.FormEvent) => void;
  isLoading: boolean;
  isKnowledgeBaseReady: boolean;
  metadataFilter: string;
  setMetadataFilter: (filter: string) => void;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({
  messages,
  userInput,
  setUserInput,
  handleSendMessage,
  isLoading,
  isKnowledgeBaseReady,
  metadataFilter,
  setMetadataFilter,
}) => {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  return (
    <div className="flex flex-col h-full w-full max-w-4xl mx-auto bg-dark-surface rounded-lg shadow-2xl overflow-hidden">
      <div className="flex-1 overflow-y-auto p-2 md:p-4">
        {messages.length === 0 && !isLoading && (
            <div className="flex flex-col items-center justify-center h-full text-center text-dark-text-secondary">
                <h2 className="text-2xl font-bold text-dark-text-primary mb-2">Welcome to Gemini File Q&A</h2>
                <p>
                    {isKnowledgeBaseReady 
                        ? "Your knowledge base is ready. Ask a question about the content of your uploaded files."
                        : "Upload some text files to create your knowledge base, then start asking questions."
                    }
                </p>
            </div>
        )}
        <div className="space-y-4">
            {messages.map((msg) => (
                <ChatMessage key={msg.id} message={msg} />
            ))}
            {isLoading && messages.length > 0 && (
                <div className="flex items-start gap-4 p-4">
                    <div className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center bg-brand-secondary">
                        <SpinnerIcon className="h-5 w-5 text-white" />
                    </div>
                    <div className="flex-grow pt-1">
                        <p className="font-bold text-dark-text-primary">Gemini is thinking...</p>
                    </div>
                </div>
            )}
        </div>
        <div ref={messagesEndRef} />
      </div>
      <div className="p-4 bg-dark-surface border-t border-gray-700">
        <form onSubmit={handleSendMessage} className="flex items-center gap-3">
          <input
            type="text"
            value={userInput}
            onChange={(e) => setUserInput(e.target.value)}
            placeholder={
              !isKnowledgeBaseReady
                ? 'Please upload files first...'
                : 'Ask a question about your files...'
            }
            disabled={!isKnowledgeBaseReady || isLoading}
            className="flex-1 bg-gray-800 text-dark-text-primary rounded-full py-3 px-5 focus:outline-none focus:ring-2 focus:ring-brand-primary disabled:cursor-not-allowed"
          />
          <button
            type="submit"
            disabled={!isKnowledgeBaseReady || isLoading || !userInput.trim()}
            className="bg-brand-primary text-white p-3 rounded-full hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-dark-surface focus:ring-brand-primary disabled:bg-gray-500 disabled:cursor-not-allowed transition-all duration-200"
          >
            <SendIcon className="h-6 w-6" />
          </button>
        </form>
        <div className="mt-3">
            <input
                type="text"
                value={metadataFilter}
                onChange={(e) => setMetadataFilter(e.target.value)}
                placeholder='Optional: Metadata filter (e.g., author="John Doe")'
                disabled={!isKnowledgeBaseReady || isLoading}
                className="w-full text-sm bg-gray-800 text-dark-text-primary rounded-md py-2 px-4 focus:outline-none focus:ring-1 focus:ring-brand-primary disabled:cursor-not-allowed"
            />
        </div>
      </div>
    </div>
  );
};

export default ChatInterface;
