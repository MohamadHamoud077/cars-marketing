import React, { createContext, useContext, useState, ReactNode, useCallback } from 'react';
import axios from 'axios';
import axiosInstance from '../api/axios';

export interface ChatMessage {
    id: string;
    sender: string | number;
    message: string;
    timestamp: string;
}

export interface UserProfile {
    username: string;
    profilePicture?: string;
}

export interface Conversation {
    conversation_id: string;
    car: {
        slug: string;
        brand: string;
        model: string;
        first_image: string;
        price?: string;
    };
    buyer: string;
    seller: string;
    buyer_profile?: UserProfile;
    seller_profile?: UserProfile;
    created_at: string;
}

export interface StartedConversation {
    conversation_id: string;
}

interface ChatContextType {
    conversations: Conversation[];
    isLoading: boolean;
    error: string | null;
    clearConversations: () => void;
    fetchConversations: () => Promise<void>;
    fetchMessages: (conversationId: string) => Promise<ChatMessage[]>;
    startConversation: (carSlug: string) => Promise<StartedConversation>;
    createWebSocketConnection: (conversationId: string, token: string) => WebSocket;
    clearError: () => void;
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

const getErrorMessage = (error: unknown, fallback: string): string => {
    if (axios.isAxiosError<{ detail?: string }>(error)) {
        return error.response?.data?.detail || fallback;
    }
    return error instanceof Error ? error.message : fallback;
};

const getConversationTimestamp = (createdAt: string): number => {
    const timestamp = Date.parse(createdAt);
    return Number.isNaN(timestamp) ? 0 : timestamp;
};

export const ChatProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [conversations, setConversations] = useState<Conversation[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const clearError = useCallback(() => setError(null), []);
    const clearConversations = useCallback(() => setConversations([]), []);

    // Fetch all conversations for the current user
    const fetchConversations = useCallback(async (): Promise<void> => {
        try {
            setIsLoading(true);
            setError(null);
            console.log('Fetching conversations...');

            // Use the correct endpoint from your backend URLs
            const response = await axiosInstance.get('/chats/');
            console.log('Conversations response:', response.data);

            const data = response.data;
            const results = Array.isArray(data) ? data : data.results;
            if (!Array.isArray(results)) {
                throw new Error('Unexpected conversations response');
            }
            const orderedConversations = results.map((conversation: Conversation) => ({
                ...conversation,
                conversation_id: String(conversation.conversation_id),
            }));
            orderedConversations.sort((left: Conversation, right: Conversation) =>
                getConversationTimestamp(right.created_at) - getConversationTimestamp(left.created_at)
            );
            setConversations(orderedConversations);
        } catch (error: unknown) {
            console.error('Error fetching conversations:', error);
            const errorMessage = getErrorMessage(error, 'Failed to fetch conversations');
            setError(errorMessage);
            throw error;
        } finally {
            setIsLoading(false);
        }
    }, []);

    // Fixed fetchMessages function
    const fetchMessages = useCallback(async (conversationId: string): Promise<ChatMessage[]> => {
        try {
            setError(null);
            console.log('Fetching messages for conversation:', conversationId);

            const response = await axiosInstance.get(`/chats/${conversationId}/messages/`);
            const data = response.data;
            const messages = Array.isArray(data) ? data : data.results;
            if (!Array.isArray(messages)) {
                throw new Error('Unexpected messages response');
            }

            return messages.map((msg: { id: string | number; sender: string | number; message: string; timestamp: string }) => ({
                id: String(msg.id),
                sender: msg.sender,
                message: msg.message,
                timestamp: msg.timestamp,
            }));
        } catch (error: unknown) {
            console.error('Error fetching messages:', error);
            const errorMessage = getErrorMessage(error, 'Failed to fetch messages');
            throw new Error(errorMessage);
        }
    }, []);

    // Start a new conversation
    const startConversation = useCallback(async (carSlug: string): Promise<StartedConversation> => {
        try {
            setError(null);
            console.log('Starting conversation for car:', carSlug);

            // Use the correct endpoint from your backend URLs
            const response = await axiosInstance.post('/chats/start/', {
                car_slug: carSlug
            });

            const conversationId: unknown = response.data?.conversation_id;
            if (typeof conversationId !== 'string' && typeof conversationId !== 'number') {
                throw new Error('The chat service did not return a conversation ID.');
            }
            return { conversation_id: String(conversationId) };
        } catch (error: unknown) {
            console.error('Error starting conversation:', error);
            const errorMessage = getErrorMessage(error, 'Failed to start conversation');
            setError(errorMessage);
            throw new Error(errorMessage);
        }
    }, []);

    const createWebSocketConnection = useCallback((conversationId: string, token: string): WebSocket => {
        if (!token) {
            throw new Error('No access token is available for chat.');
        }

        const apiBaseUrl = axiosInstance.defaults.baseURL;
        if (!apiBaseUrl) {
            throw new Error('The API base URL is not configured.');
        }

        const backendUrl = new URL(apiBaseUrl, window.location.href);
        if (backendUrl.protocol !== 'http:' && backendUrl.protocol !== 'https:') {
            throw new Error('The API base URL must use HTTP or HTTPS.');
        }
        backendUrl.protocol = backendUrl.protocol === 'https:' ? 'wss:' : 'ws:';
        backendUrl.pathname = `/ws/chat/${encodeURIComponent(conversationId)}/`;
        backendUrl.search = '';
        backendUrl.searchParams.set('token', token);

        return new WebSocket(backendUrl.toString());
    }, []);

    return (
        <ChatContext.Provider value={{
            conversations,
            isLoading,
            error,
            clearConversations,
            fetchConversations,
            fetchMessages,
            startConversation,
            createWebSocketConnection,
            clearError
        }}>
            {children}
        </ChatContext.Provider>
    );
};

export const useChat = () => {
    const context = useContext(ChatContext);
    if (context === undefined) {
        throw new Error('useChat must be used within a ChatProvider');
    }
    return context;
};