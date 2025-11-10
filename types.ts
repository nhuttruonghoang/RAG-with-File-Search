export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  content: string;
  citations?: Citation[];
}

export interface FileMetadata {
  key: string;
  value: string;
}

export interface UploadedFile {
  name: string;
  size: number;
  metadata: FileMetadata[];
}

export interface Citation {
  title: string;
  uri: string;
}
