import React, { createContext, useContext, useState, ReactNode, useCallback } from 'react';
import axiosInstance from '../api/axios';

export interface ChatMessage {
    id: string;
    sender: string;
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

interface ChatContextType {
    conversations: Conversation[];
    isLoading: boolean;
    error: string | null;
    fetchConversations: () => Promise<void>;
    fetchMessages: (conversationId: string) => Promise<ChatMessage[]>;
    startConversation: (carSlug: string) => Promise<Conversation>;
    createWebSocketConnection: (conversationId: string, token: string) => WebSocket;
    clearError: () => void;
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

export const ChatProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [conversations, setConversations] = useState<Conversation[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const clearError = () => setError(null);

    // Fetch all conversations for the current user
    const fetchConversations = useCallback(async (): Promise<void> => {
        try {
            setIsLoading(true);
            setError(null);
            console.log('Fetching conversations...');

            // Use the correct endpoint from your backend URLs
            const response = await axiosInstance.get('/chats/');
            console.log('Conversations response:', response.data);

            setConversations(response.data.results || []);
        } catch (error: any) {
            console.error('Error fetching conversations:', error);
            const errorMessage = error.response?.data?.detail || 'Failed to fetch conversations';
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

            // Use the correct endpoint from your backend URLs
            const response = await axiosInstance.get(`/chats/${conversationId}/messages/`);
            console.log('Messages response:', response.data);

            // Fix: Extract the results array from the paginated response
            const messages = response.data.results || [];

            return messages.map((msg: any) => ({
                id: msg.id.toString(),
                sender: msg.sender,
                message: msg.message,
                timestamp: msg.timestamp,
            }));
        } catch (error: any) {
            console.error('Error fetching messages:', error);
            const errorMessage = error.response?.data?.detail || 'Failed to fetch messages';
            setError(errorMessage);
            throw new Error(errorMessage);
        }
    }, []);

    // Start a new conversation
    const startConversation = useCallback(async (carSlug: string): Promise<Conversation> => {
        try {
            setError(null);
            console.log('Starting conversation for car:', carSlug);

            // Use the correct endpoint from your backend URLs
            const response = await axiosInstance.post('/chats/start/', {
                car_slug: carSlug
            });

            const newConversation: Conversation = response.data;
            console.log('New conversation created:', newConversation);

            // Add to conversations list if not already present
            setConversations(prev => {
                const exists = prev.some(conv => conv.conversation_id === newConversation.conversation_id);
                if (exists) {
                    return prev;
                }
                return [newConversation, ...prev];
            });

            return newConversation;
        } catch (error: any) {
            console.error('Error starting conversation:', error);
            const errorMessage = error.response?.data?.detail || 'Failed to start conversation';
            setError(errorMessage);
            throw new Error(errorMessage);
        }
    }, []);

    // Improved WebSocket connection with better error handling
    const createWebSocketConnection = useCallback((conversationId: string, token: string): WebSocket => {
        try {
            // Determine the WebSocket URL based on environment
            const protocol = 'ws:';
            const host = '127.0.0.1:8001';

            const wsUrl = `${protocol}//${host}/ws/chat/${conversationId}/?token=${token}`;
            console.log('Creating WebSocket connection to:', wsUrl);

            const ws = new WebSocket(wsUrl);

            ws.onopen = () => {
                console.log(`WebSocket connected for conversation: ${conversationId}`);
                clearError();
            };

            ws.onclose = (event) => {
                console.log('WebSocket disconnected:', event.code, event.reason);

                // More detailed error messages based on close codes
                switch (event.code) {
                    case 1000:
                        console.log('WebSocket closed normally');
                        break;
                    case 1001:
                        console.log('WebSocket closed: going away');
                        break;
                    case 1006:
                        console.error('WebSocket closed abnormally - possible connection issues');
                        setError('Connection lost. Please check if the chat server is running.');
                        break;
                    case 1011:
                        console.error('WebSocket closed: server error');
                        setError('Server error occurred. Please try again.');
                        break;
                    case 1015:
                        console.error('WebSocket closed: TLS handshake failed');
                        setError('Secure connection failed. Please check your connection.');
                        break;
                    default:
                        console.warn(`WebSocket closed with code: ${event.code}, reason: ${event.reason}`);
                        setError(`Connection closed unexpectedly (${event.code}). Please refresh the page.`);
                }
            };

            ws.onerror = (error) => {
                console.error('WebSocket error:', error);
                setError('Failed to connect to chat server. Please check if the server is running.');
            };

            return ws;
        } catch (error) {
            console.error('Failed to create WebSocket connection:', error);
            setError('Failed to create chat connection.');
            throw error;
        }
    }, []);

    return (
        <ChatContext.Provider value={{
            conversations,
            isLoading,
            error,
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