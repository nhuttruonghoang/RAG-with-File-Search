
import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage, UploadedFile, Citation, FileMetadata } from './types';
import FileUploader from './components/FileUploader';
import ChatInterface from './components/ChatInterface';
import { askQuestionOnKnowledgeBase, createFileSearchStore, uploadFileToStore } from './services/geminiService';

const App: React.FC = () => {
  const [fileSearchStoreName, setFileSearchStoreName] = useState<string | null>(null);
  const fileSearchStoreNameRef = useRef<string | null>(null);

  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [userInput, setUserInput] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [loadingMessage, setLoadingMessage] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [isApiKeySelected, setIsApiKeySelected] = useState<boolean>(false);
  const [metadataFilter, setMetadataFilter] = useState<string>('');

  useEffect(() => {
    const checkApiKey = async () => {
      if (window.aistudio) {
        const hasKey = await window.aistudio.hasSelectedApiKey();
        setIsApiKeySelected(hasKey);
      }
    };
    checkApiKey();
  }, []);

  const handleSelectApiKey = async () => {
    if (window.aistudio) {
      await window.aistudio.openSelectKey();
      // Optimistically assume the user selected a key.
      setIsApiKeySelected(true);
    }
  };

  const handleFilesSelected = async (files: File[], metadata: FileMetadata[]) => {
    setIsLoading(true);
    setError(null);
    
    // Phase 1: Ensure a file search store exists. This is a critical step.
    let currentStoreName = fileSearchStoreNameRef.current;
    if (!currentStoreName) {
        try {
            setLoadingMessage('Creating knowledge store...');
            const newStoreName = await createFileSearchStore(`session-${Date.now()}`);
            setFileSearchStoreName(newStoreName);
            fileSearchStoreNameRef.current = newStoreName;
            currentStoreName = newStoreName;
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred during file processing.';
            let detailedError = `An error occurred while setting up the knowledge store: ${errorMessage}`;
            if (errorMessage.includes("Requested entity was not found")) {
                detailedError = "API Key error. This often means the 'Vertex AI API' is not enabled in your Google Cloud project or the key is invalid. Please verify your project setup and select a new key.";
                setIsApiKeySelected(false);
            }
            setError(detailedError);
            setIsLoading(false);
            setLoadingMessage('');
            return;
        }
    }

    // Phase 2: Process files individually for robust error handling.
    const failedFiles: string[] = [];
    let apiKeyErrorOccurred = false;

    for (const file of files) {
        try {
            setLoadingMessage(`Indexing ${file.name}...`);
            await uploadFileToStore(currentStoreName, file, metadata);
            setUploadedFiles(prev => [...prev, { name: file.name, size: file.size, metadata }]);
        } catch (fileError) {
            console.error(`Failed to upload ${file.name}:`, fileError);
            failedFiles.push(file.name);
            
            const errorMessage = fileError instanceof Error ? fileError.message : String(fileError);
            if (errorMessage.includes("Requested entity was not found")) {
                setError("API Key error. This often means the 'Vertex AI API' is not enabled in your Google Cloud project or the key is invalid. Please verify your project setup and select a new key.");
                setIsApiKeySelected(false);
                apiKeyErrorOccurred = true;
                break; // Stop processing further files on critical API key error
            }
        }
    }

    if (!apiKeyErrorOccurred && failedFiles.length > 0) {
        setError(`Failed to upload the following files: ${failedFiles.join(', ')}. Other files were processed successfully.`);
    }

    setIsLoading(false);
    setLoadingMessage('');
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userInput.trim() || isLoading || !fileSearchStoreName) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: userInput,
    };
    setMessages((prev) => [...prev, userMessage]);
    const currentInput = userInput;
    setUserInput('');
    setIsLoading(true);
    setLoadingMessage('Searching knowledge base...');
    setError(null);

    try {
      const response = await askQuestionOnKnowledgeBase(currentInput, fileSearchStoreName, metadataFilter);
      
      const citations: Citation[] = response.candidates?.[0]?.groundingMetadata?.groundingChunks?.map(chunk => ({
        title: chunk.web?.title || chunk.retrievedContext?.uri?.split('/').pop() || 'Unnamed Source',
        uri: chunk.web?.uri || chunk.retrievedContext?.uri || '#',
      })) || [];

      const modelMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        content: response.text,
        citations: citations,
      };
      setMessages((prev) => [...prev, modelMessage]);
    } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred.';
        let content = `Error: ${errorMessage}`;

        if (errorMessage.includes("Requested entity was not found")) {
            const detailedError = `Error: API Key is invalid or the 'Vertex AI API' is not enabled for your project. Please select a valid API Key to continue.`;
            content = detailedError;
            setError(detailedError);
            setIsApiKeySelected(false);
        }

        const modelErrorMessage: ChatMessage = {
            id: (Date.now() + 1).toString(),
            role: 'model',
            content: content,
        };
        setMessages((prev) => [...prev, modelErrorMessage]);
    } finally {
      setIsLoading(false);
      setLoadingMessage('');
    }
  };

  const isKnowledgeBaseReady = uploadedFiles.length > 0 && isApiKeySelected;

  return (
    <div className="min-h-screen bg-dark-bg text-dark-text-primary font-sans flex flex-col items-center p-4">
      <header className="w-full max-w-4xl mx-auto text-center my-6">
        <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-blue-400 to-green-400 text-transparent bg-clip-text">
          Gemini File Q&A
        </h1>
        <p className="text-dark-text-secondary mt-2">
          Your personal knowledge base, powered by Gemini File Search.
        </p>
      </header>
      
      <main className="w-full flex-grow flex flex-col md:flex-row gap-8 max-w-7xl">
        <section className="w-full md:w-1/3">
          <FileUploader 
            onFilesSelected={handleFilesSelected} 
            uploadedFiles={uploadedFiles}
            setUploadedFiles={setUploadedFiles}
            isDisabled={isLoading}
            isApiKeySelected={isApiKeySelected}
            onSelectApiKey={handleSelectApiKey}
          />
           {isLoading && loadingMessage && (
            <div className="mt-4 text-center text-dark-text-secondary">
              <p>{loadingMessage}</p>
            </div>
           )}
        </section>
        <section className="w-full md:w-2/3 flex-grow flex flex-col">
            <div className="h-[75vh] min-h-[500px]">
                <ChatInterface
                    messages={messages}
                    userInput={userInput}
                    setUserInput={setUserInput}
                    handleSendMessage={handleSendMessage}
                    isLoading={isLoading}
                    isKnowledgeBaseReady={isKnowledgeBaseReady}
                    metadataFilter={metadataFilter}
                    setMetadataFilter={setMetadataFilter}
                />
            </div>
        </section>
      </main>

      {error && (
        <div 
            className="fixed bottom-4 right-4 bg-brand-danger text-white p-4 rounded-lg shadow-lg cursor-pointer max-w-sm"
            onClick={() => setError(null)}
        >
          <p><strong>Error:</strong> {error}</p>
          <p className="text-xs mt-1">Click to dismiss</p>
        </div>
      )}
    </div>
  );
};

export default App;
