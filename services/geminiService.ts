import { GoogleGenAI, GenerateContentResponse, Operation } from "@google/genai";

const model = "gemini-2.5-flash";

const pollOperation = async <T>(operationPromise: Promise<Operation<T>>, timeout = 1000): Promise<Operation<T>> => {
    // A new client is created to ensure the latest API key is used for polling.
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });
    let operation = await operationPromise;
    while (!operation.done) {
        await new Promise(resolve => setTimeout(resolve, timeout));
        operation = await ai.operations.get({ operation: operation });
    }
    return operation;
};

export const createFileSearchStore = async (displayName: string): Promise<string> => {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });
    const fileSearchStore = await ai.fileSearchStores.create({ config: { displayName } });
    return fileSearchStore.name;
};

export const uploadFileToStore = async (fileSearchStoreName: string, file: globalThis.File, metadata: { key: string; value: string }[]): Promise<void> => {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });

    // Assuming string values for simplicity. The API also supports numeric_value.
    const customMetadata = metadata.map(m => ({ key: m.key, stringValue: m.value }));

    const uploadOperation = ai.fileSearchStores.uploadToFileSearchStore({
        file: file,
        fileSearchStoreName: fileSearchStoreName,
        config: { 
            displayName: file.name,
            ...(customMetadata.length > 0 && { customMetadata })
        }
    });
    await pollOperation(uploadOperation, 5000); // Poll every 5 seconds
};

export const askQuestionOnKnowledgeBase = async (question: string, fileSearchStoreName: string, metadataFilter?: string): Promise<GenerateContentResponse> => {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });
    
    const fileSearch: { fileSearchStoreNames: string[]; metadataFilter?: string } = {
        fileSearchStoreNames: [fileSearchStoreName]
    };

    if (metadataFilter && metadataFilter.trim()) {
        fileSearch.metadataFilter = metadataFilter.trim();
    }

    const fileSearchTool = { fileSearch };


    try {
        const response = await ai.models.generateContent({
            model: model,
            contents: { parts: [{ text: question }] },
            config: {
                tools: [fileSearchTool],
            }
        });
        return response;
    } catch (error) {
        console.error("Error calling Gemini API:", error);
        if (error instanceof Error) {
            // Re-throw a more specific error to be handled by the UI
            throw new Error(`An error occurred while communicating with the Gemini API: ${error.message}`);
        }
        throw new Error("An unknown error occurred while communicating with the Gemini API.");
    }
};
