import React, { useRef, useState } from 'react';
import { UploadedFile, FileMetadata } from '../types';
import PaperclipIcon from './icons/PaperclipIcon';
import FileTextIcon from './icons/FileTextIcon';

interface FileUploaderProps {
  onFilesSelected: (files: File[], metadata: FileMetadata[]) => void;
  setUploadedFiles: React.Dispatch<React.SetStateAction<UploadedFile[]>>;
  uploadedFiles: UploadedFile[];
  isDisabled: boolean;
  isApiKeySelected: boolean;
  onSelectApiKey: () => void;
}

const FileUploader: React.FC<FileUploaderProps> = ({ onFilesSelected, uploadedFiles, isDisabled, isApiKeySelected, onSelectApiKey }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [metadata, setMetadata] = useState<FileMetadata[]>([]);
  const [metaKey, setMetaKey] = useState('');
  const [metaValue, setMetaValue] = useState('');

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    onFilesSelected(Array.from(files), metadata);
    setMetadata([]);
    
    if(event.target) {
        event.target.value = '';
    }
  };

  const handleButtonClick = () => {
    fileInputRef.current?.click();
  };
  
  const handleAddMetadata = () => {
    if (metaKey.trim() && metaValue.trim()) {
      setMetadata([...metadata, { key: metaKey.trim(), value: metaValue.trim() }]);
      setMetaKey('');
      setMetaValue('');
    }
  };

  const handleRemoveMetadata = (index: number) => {
    setMetadata(metadata.filter((_, i) => i !== index));
  };


  const formatBytes = (bytes: number, decimals = 2) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
  };

  return (
    <div className="w-full max-w-2xl mx-auto p-4 md:p-6 bg-dark-surface rounded-lg shadow-md">
      <h2 className="text-xl font-semibold text-dark-text-primary mb-4">Knowledge Base</h2>
      <p className="text-sm text-dark-text-secondary mb-2">
        Upload text files (.txt, .md, .csv, .json), PDFs, and images. The content will be provided to the AI as context for your questions.
      </p>
      <p className="text-xs text-dark-text-secondary mb-4">
        Note: Using the File Search API may incur billing charges. For details, see the <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline">billing documentation</a>.
      </p>
      <p className="text-xs text-dark-text-secondary mb-4 p-2 bg-yellow-900/50 border border-yellow-700 rounded-md">
        <strong>Important:</strong> To use File Search, ensure the <strong>Vertex AI API</strong> is enabled in your Google Cloud project and that your selected API key is associated with that project.
      </p>
      
      <div className="mt-4 p-3 bg-gray-800/50 rounded-md border border-gray-600">
        <h3 className="text-md font-semibold text-dark-text-primary mb-2">Attach Metadata (Optional)</h3>
        <p className="text-xs text-dark-text-secondary mb-3">Add key-value pairs to apply to the next batch of uploaded files for filtering.</p>
        <div className="flex items-center gap-2 mb-3">
            <input
            type="text"
            placeholder="Key (e.g., author)"
            value={metaKey}
            onChange={(e) => setMetaKey(e.target.value)}
            className="flex-1 bg-gray-900 text-sm p-2 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-primary"
            />
            <input
            type="text"
            placeholder="Value (e.g., John Doe)"
            value={metaValue}
            onChange={(e) => setMetaValue(e.target.value)}
            className="flex-1 bg-gray-900 text-sm p-2 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-primary"
            />
            <button
            type="button"
            onClick={handleAddMetadata}
            disabled={!metaKey.trim() || !metaValue.trim()}
            className="px-3 py-2 text-sm bg-brand-secondary text-white rounded-md hover:bg-green-600 disabled:bg-gray-500"
            >
            Add
            </button>
        </div>
        {metadata.length > 0 && (
            <div className="flex flex-wrap gap-2">
            {metadata.map((item, index) => (
                <div key={index} className="flex items-center bg-gray-700 text-xs rounded-full px-2 py-1">
                <span className="font-semibold mr-1">{item.key}:</span>
                <span>{item.value}</span>
                <button onClick={() => handleRemoveMetadata(index)} className="ml-2 text-red-400 hover:text-red-300 font-bold">
                    &times;
                </button>
                </div>
            ))}
            </div>
        )}
      </div>

      <div className="flex items-center space-x-4 mt-4">
        {!isApiKeySelected ? (
          <button
            onClick={onSelectApiKey}
            className="flex items-center justify-center px-4 py-2 bg-brand-accent text-black font-semibold rounded-md hover:bg-yellow-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-dark-bg focus:ring-brand-accent transition-colors"
          >
            Select API Key to Start
          </button>
        ) : (
          <button
            onClick={handleButtonClick}
            disabled={isDisabled}
            className="flex items-center justify-center px-4 py-2 bg-brand-primary text-white rounded-md hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-dark-bg focus:ring-brand-primary transition-colors disabled:bg-gray-500 disabled:cursor-not-allowed"
          >
            {isDisabled ? (
              <div className="flex items-center">
                <span className="animate-spin h-5 w-5 mr-3 border-t-2 border-b-2 border-white rounded-full"></span>
                Processing...
              </div>
            ) : (
              <>
                <PaperclipIcon className="h-5 w-5 mr-2" />
                Add Files
              </>
            )}
          </button>
        )}
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          multiple
          accept=".txt,.md,.csv,.json,.pdf,image/*"
          className="hidden"
          disabled={isDisabled || !isApiKeySelected}
        />
      </div>

      {uploadedFiles.length > 0 && (
        <div className="mt-6 space-y-3">
          <h3 className="text-lg font-medium text-dark-text-primary">Uploaded Files:</h3>
          <ul className="max-h-48 overflow-y-auto rounded-md border border-gray-600 divide-y divide-gray-600">
            {uploadedFiles.map((file, index) => (
              <li key={index} className="flex items-center p-3 bg-gray-800/50">
                <FileTextIcon className="h-6 w-6 text-brand-primary mr-3 flex-shrink-0" />
                <div className="flex-grow overflow-hidden">
                  <p className="text-sm font-medium text-dark-text-primary truncate">{file.name}</p>
                  <p className="text-xs text-dark-text-secondary">{formatBytes(file.size)}</p>
                  {file.metadata && file.metadata.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-1">
                        {file.metadata.map((meta, metaIndex) => (
                        <span key={metaIndex} className="bg-gray-700 text-dark-text-secondary text-xs rounded-full px-2 py-0.5">
                            {meta.key}: {meta.value}
                        </span>
                        ))}
                    </div>
                   )}
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default FileUploader;
