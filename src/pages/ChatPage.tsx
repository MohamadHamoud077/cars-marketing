import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Send, Search, User, AlertCircle } from 'lucide-react';
import { useUser } from '../context/UserContext';
import { useChat, ChatMessage, Conversation } from '../context/ChatContext';
import { useLocation } from 'react-router-dom';
import { getImageUrl } from '../constants/backend';

type SocketStatus = 'idle' | 'connecting' | 'open' | 'closed' | 'error';

const mergeMessages = (first: ChatMessage[], second: ChatMessage[]): ChatMessage[] => {
  const messagesById = new Map<string, ChatMessage>();
  [...first, ...second].forEach(message => messagesById.set(message.id, message));
  return Array.from(messagesById.values());
};

const isIncomingMessage = (data: unknown): data is ChatMessage => {
  if (typeof data !== 'object' || data === null) return false;
  const message = data as Record<string, unknown>;
  return (typeof message.id === 'string' || typeof message.id === 'number') &&
    (typeof message.sender === 'string' || typeof message.sender === 'number') &&
    typeof message.message === 'string' &&
    typeof message.timestamp === 'string';
};

const normalizeSearchValue = (value: unknown): string =>
  typeof value === 'string' || typeof value === 'number'
    ? String(value).trim().toLowerCase()
    : '';

const ChatPage: React.FC = () => {
  const { user, getAccessToken } = useUser();
  const {
    conversations,
    isLoading,
    error,
    clearConversations,
    fetchConversations,
    fetchMessages,
    createWebSocketConnection,
    clearError
  } = useChat();
  const location = useLocation();
  const userIdentity = user ? `${user.id}:${user.username}:${user.email}` : null;
  
  const [selectedConversation, setSelectedConversation] = useState<string | null>(null);
  const [messageText, setMessageText] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);
  const [hasLoadedConversations, setHasLoadedConversations] = useState(false);
  const [socketStatus, setSocketStatus] = useState<SocketStatus>('idle');
  const [connectionError, setConnectionError] = useState<string | null>(null);
  const [messagesError, setMessagesError] = useState<string | null>(null);
  
  const wsRef = useRef<WebSocket | null>(null);
  const activeConversationRef = useRef<string | null>(null);
  const handledInitialConversationRef = useRef<string | null>(null);
  const previousUserIdentityRef = useRef(userIdentity);
  const loadedConversationsUserRef = useRef<string | null>(null);
  const conversationRequestRef = useRef(0);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const isCurrentUserIdentity = useCallback((identity: string | number | null | undefined) => {
    if (identity === undefined || identity === null) return false;
    const normalizedIdentity = String(identity).trim().toLowerCase();
    return [user?.id, user?.username, user?.email]
      .some(value => value?.trim().toLowerCase() === normalizedIdentity);
  }, [user?.email, user?.id, user?.username]);

  // Always scroll to bottom of the chat box only
  const scrollToBottom = (force = false) => {
    const container = document.getElementById('messages-container');
    if (container) {
      if (force) {
        container.scrollTop = container.scrollHeight;
      } else {
        container.scrollTo({ top: container.scrollHeight, behavior: 'smooth' });
      }
    }
  };

  // Scroll when messages change, but NOT when the last message is from the current user
  useEffect(() => {
    if (messages.length > 0) {
      const lastMessage = messages[messages.length - 1];
      // Only scroll if the last message is NOT from the current user
      if (!isCurrentUserIdentity(lastMessage.sender)) {
        const timer = setTimeout(() => {
          scrollToBottom();
        }, 50);
        return () => clearTimeout(timer);
      }
    }
  }, [isCurrentUserIdentity, messages]);

  const connectWebSocket = useCallback((conversationId: string) => {
    const previousSocket = wsRef.current;
    wsRef.current = null;
    if (previousSocket && previousSocket.readyState < WebSocket.CLOSING) {
      previousSocket.close(1000, 'Conversation changed');
    }

    const token = getAccessToken();
    if (!token) {
      setSocketStatus('error');
      setConnectionError('Your access token is unavailable. Please sign in again.');
      return;
    }

    setSocketStatus('connecting');
    setConnectionError(null);
    try {
      const ws = createWebSocketConnection(conversationId, token);
      wsRef.current = ws;

      ws.onopen = () => {
        if (wsRef.current !== ws || activeConversationRef.current !== conversationId) return;
        setSocketStatus('open');
        setConnectionError(null);
      };

      ws.onmessage = (event) => {
        if (wsRef.current !== ws || activeConversationRef.current !== conversationId) return;
        try {
          const data: unknown = JSON.parse(event.data);
          if (!isIncomingMessage(data)) {
            setConnectionError('The chat server sent a message in an unexpected format.');
            return;
          }
          const incomingMessage: ChatMessage = { ...data, id: String(data.id) };
          setMessages(previous => previous.some(message => message.id === incomingMessage.id)
            ? previous
            : [...previous, incomingMessage]);
        } catch {
          setConnectionError('Could not read a message from the chat server.');
        }
      };

      ws.onerror = () => {
        if (wsRef.current !== ws || activeConversationRef.current !== conversationId) return;
        setSocketStatus('error');
        setConnectionError('Could not connect to the chat server. Check the server and try reconnecting.');
      };

      ws.onclose = (event) => {
        if (wsRef.current !== ws || activeConversationRef.current !== conversationId) return;
        wsRef.current = null;
        if (event.code === 1000) {
          setSocketStatus('closed');
          setConnectionError('Connection closed. Reconnect to continue messaging.');
        } else {
          setSocketStatus('error');
          setConnectionError(event.reason || `Connection lost (${event.code}). Reconnect to continue messaging.`);
        }
      };
    } catch (error) {
      setSocketStatus('error');
      setConnectionError(error instanceof Error ? error.message : 'Failed to create the chat connection.');
    }
  }, [createWebSocketConnection, getAccessToken]);

  const handleConversationSelect = useCallback((conversationId: string) => {
    if (activeConversationRef.current === conversationId &&
      wsRef.current &&
      wsRef.current.readyState < WebSocket.CLOSING) {
      return;
    }

    activeConversationRef.current = conversationId;
    setSelectedConversation(conversationId);
    setMessages([]);
    setMessagesError(null);
    setMessageText('');
    setIsLoadingMessages(true);
    clearError();
    connectWebSocket(conversationId);

    fetchMessages(conversationId)
      .then(history => {
        if (activeConversationRef.current !== conversationId) return;
        setMessages(current => mergeMessages(history, current));
        setTimeout(() => scrollToBottom(true), 100);
      })
      .catch(error => {
        if (activeConversationRef.current !== conversationId) return;
        setMessagesError(error instanceof Error ? error.message : 'Could not load message history.');
      })
      .finally(() => {
        if (activeConversationRef.current === conversationId) {
          setIsLoadingMessages(false);
        }
      });
  }, [clearError, connectWebSocket, fetchMessages]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    const message = messageText.trim();
    const socket = wsRef.current;
    if (!message) return;
    if (!socket || socket.readyState !== WebSocket.OPEN) {
      setConnectionError('Message not sent: the chat connection is not open. Reconnect and try again.');
      return;
    }

    try {
      socket.send(JSON.stringify({ message }));
      setMessageText('');
      setConnectionError(null);
    } catch (error) {
      console.error('Failed to send chat message:', error);
      setConnectionError(error instanceof Error
        ? `Message not sent: ${error.message}`
        : 'Message not sent. Please try again.');
    }
  };

  useEffect(() => {
    if (previousUserIdentityRef.current === userIdentity) return;

    previousUserIdentityRef.current = userIdentity;
    loadedConversationsUserRef.current = null;
    conversationRequestRef.current += 1;
    const previousSocket = wsRef.current;
    wsRef.current = null;
    activeConversationRef.current = null;
    if (previousSocket && previousSocket.readyState < WebSocket.CLOSING) {
      previousSocket.close(1000, 'Account changed');
    }

    clearConversations();
    setSelectedConversation(null);
    setMessages([]);
    setMessageText('');
    setHasLoadedConversations(false);
    setIsLoadingMessages(false);
    setSocketStatus('idle');
    setConnectionError(null);
    setMessagesError(null);
    handledInitialConversationRef.current = null;
  }, [clearConversations, userIdentity]);

  useEffect(() => {
    if (user) {
      setHasLoadedConversations(false);
      loadedConversationsUserRef.current = null;
      const requestId = ++conversationRequestRef.current;
      const requestedUserIdentity = userIdentity;
      fetchConversations()
        .then(() => {
          if (requestId !== conversationRequestRef.current) return;
          loadedConversationsUserRef.current = requestedUserIdentity;
          setHasLoadedConversations(true);
        })
        .catch(error => {
          if (requestId !== conversationRequestRef.current) return;
          console.error('Failed to load conversations:', error);
          setHasLoadedConversations(true);
        });
    }
  }, [user, userIdentity, fetchConversations]);

  useEffect(() => {
    const state = location.state as { selectedConversationId?: string } | null;
    const conversationId = state?.selectedConversationId;
    if (!conversationId || !userIdentity || !hasLoadedConversations || isLoading ||
      loadedConversationsUserRef.current !== userIdentity) {
      return;
    }

    const conversationExists = conversations.some(
      conversation => conversation.conversation_id === conversationId
    );
    if (!conversationExists) {
      if (handledInitialConversationRef.current === conversationId) return;
      handledInitialConversationRef.current = conversationId;
      setSelectedConversation(conversationId);
      setMessagesError('This conversation could not be found. Refresh your conversations and try again.');
      return;
    }

    handledInitialConversationRef.current = conversationId;
    setMessagesError(null);
    handleConversationSelect(conversationId);
  }, [conversations, handleConversationSelect, hasLoadedConversations, isLoading, location.state, userIdentity]);

  useEffect(() => {
    return () => {
      activeConversationRef.current = null;
      const socket = wsRef.current;
      wsRef.current = null;
      if (socket && socket.readyState < WebSocket.CLOSING) {
        socket.close(1000, 'Chat page left');
      }
    };
  }, []);

  const getParticipantName = (conversation: Conversation) => {
    const currentUserIsBuyer = isCurrentUserIdentity(conversation.buyer) ||
      isCurrentUserIdentity(conversation.buyer_profile?.username);
    const currentUserIsSeller = isCurrentUserIdentity(conversation.seller) ||
      isCurrentUserIdentity(conversation.seller_profile?.username);

    if (currentUserIsBuyer) {
      return conversation.seller_profile?.username || conversation.seller;
    }
    if (currentUserIsSeller) {
      return conversation.buyer_profile?.username || conversation.buyer;
    }
    return conversation.seller_profile?.username || conversation.seller;
  };

  const getParticipantProfilePicture = (conversation: Conversation) => {
    const currentUserIsBuyer = isCurrentUserIdentity(conversation.buyer) ||
      isCurrentUserIdentity(conversation.buyer_profile?.username);
    const currentUserIsSeller = isCurrentUserIdentity(conversation.seller) ||
      isCurrentUserIdentity(conversation.seller_profile?.username);

    if (currentUserIsBuyer) {
      return conversation.seller_profile?.profilePicture || null;
    }
    if (currentUserIsSeller) {
      return conversation.buyer_profile?.profilePicture || null;
    }
    return null;
  };

  const selectedConversationData = conversations.find(c => c.conversation_id === selectedConversation);
  const searchTerms = normalizeSearchValue(searchTerm).split(/\s+/).filter(Boolean);
  const filteredConversations = conversations.filter(conversation => {
    if (searchTerms.length === 0) return true;

    const searchableText = [
      getParticipantName(conversation),
      conversation.buyer,
      conversation.seller,
      conversation.buyer_profile?.username,
      conversation.seller_profile?.username,
      conversation.car?.brand,
      conversation.car?.model,
      conversation.car?.slug,
    ].map(normalizeSearchValue).filter(Boolean).join(' ');

    return searchTerms.every(term => searchableText.includes(term));
  });

  // Helper function to format timestamp
  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  // Helper function to format date
  const formatDate = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleDateString();
  };

  if (!user) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-lg shadow-lg p-8 text-center">
          <p className="text-gray-600">Please log in to access your messages.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="bg-white rounded-lg shadow-lg overflow-hidden" style={{ height: '600px' }}>
        <div className="flex h-full">
          {/* Conversations List */}
          <div className="w-1/3 border-r border-gray-200 flex flex-col">
            <div className="p-4 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Messages</h2>
              <div className="relative">
                <Search className="h-5 w-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search conversations..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto">
              {isLoading ? (
                <div className="p-4 text-center text-gray-500">
                  <p>Loading conversations...</p>
                </div>
              ) : error ? (
                <div className="p-4 text-center">
                  <div className="flex items-center justify-center text-red-500 mb-2">
                    <AlertCircle className="h-5 w-5 mr-2" />
                    <span className="text-sm">{error}</span>
                  </div>
                  <button
                    onClick={() => {
                      clearError();
                      setHasLoadedConversations(false);
                      fetchConversations()
                        .then(() => setHasLoadedConversations(true))
                        .catch(retryError => {
                          console.error('Failed to reload conversations:', retryError);
                          setHasLoadedConversations(true);
                        });
                    }}
                    className="text-sm text-blue-500 hover:text-blue-700"
                  >
                    Try again
                  </button>
                </div>
              ) : filteredConversations.length === 0 ? (
                <div className="p-4 text-center text-gray-500">
                  <p>No conversations found</p>
                  {searchTerm && (
                    <p className="text-xs mt-1">Try adjusting your search terms</p>
                  )}
                </div>
              ) : (
                filteredConversations.map((conversation) => {
                  const participantProfilePic = getParticipantProfilePicture(conversation);
                  const participantName = getParticipantName(conversation);
                  
                  return (
                    <button
                      key={conversation.conversation_id}
                      onClick={() => handleConversationSelect(conversation.conversation_id)}
                      className={`w-full p-4 border-b border-gray-100 hover:bg-gray-50 transition-colors text-left ${
                        selectedConversation === conversation.conversation_id ? 'bg-[#2EC4B6]/10 border-[#2EC4B6]/20' : ''
                      }`}
                    >
                      <div className="flex items-center space-x-3">
                        <div className="flex-shrink-0">
                          {participantProfilePic ? (
                            <img
                              src={getImageUrl(participantProfilePic)}
                              alt={participantName}
                              className="h-12 w-12 rounded-full object-cover"
                            />
                          ) : (
                            <div className="h-12 w-12 rounded-full bg-[#2EC4B6] flex items-center justify-center text-white font-semibold">
                              {participantName.charAt(0).toUpperCase()}
                            </div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <p className="text-sm font-medium text-gray-900 truncate">
                              {participantName}
                            </p>
                            <p className="text-xs text-gray-500">
                              {formatDate(conversation.created_at)}
                            </p>
                          </div>
                          <p className="text-sm text-gray-600 truncate">
                            {conversation.car.brand} {conversation.car.model}
                          </p>
                        </div>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Chat Area */}
          <div className="flex-1 flex flex-col">
            {selectedConversationData ? (
              <>
                {/* Chat Header */}
                <div className="p-4 border-b border-gray-200 bg-gray-50">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      {(() => {
                        const participantProfilePic = getParticipantProfilePicture(selectedConversationData);
                        const participantName = getParticipantName(selectedConversationData);
                        
                        return participantProfilePic ? (
                          <img
                            src={getImageUrl(participantProfilePic)}
                            alt={participantName}
                            className="h-10 w-10 rounded-full object-cover"
                          />
                        ) : (
                          <div className="h-10 w-10 rounded-full bg-[#2EC4B6] flex items-center justify-center text-white font-semibold">
                            {participantName.charAt(0).toUpperCase()}
                          </div>
                        );
                      })()}
                      <div>
                        <h3 className="text-lg font-medium text-gray-900">
                          {getParticipantName(selectedConversationData)}
                        </h3>
                        <p className="text-sm text-gray-500">
                          {selectedConversationData.car.brand} {selectedConversationData.car.model}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <span
                        role="status"
                        aria-live="polite"
                        className={`text-sm ${
                          socketStatus === 'open' ? 'text-green-600' :
                          socketStatus === 'error' ? 'text-red-600' : 'text-gray-500'
                        }`}
                      >
                        {socketStatus === 'open' ? 'Connected' :
                          socketStatus === 'connecting' ? 'Connecting...' :
                          socketStatus === 'closed' ? 'Disconnected' :
                          socketStatus === 'error' ? 'Connection error' : 'Not connected'}
                      </span>
                      {(socketStatus === 'closed' || socketStatus === 'error') && (
                        <button
                          type="button"
                          onClick={() => connectWebSocket(selectedConversationData.conversation_id)}
                          className="text-sm text-blue-600 hover:text-blue-800"
                        >
                          Reconnect
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-4 space-y-4" id="messages-container">
                  {(connectionError || messagesError) && (
                    <div role="alert" className="flex items-start text-sm text-red-600 bg-red-50 p-3 rounded-lg">
                      <AlertCircle className="h-5 w-5 mr-2 flex-shrink-0" />
                      <span>{connectionError || messagesError}</span>
                    </div>
                  )}
                  {isLoadingMessages ? (
                    <div className="flex justify-center items-center h-32">
                      <div className="text-gray-500">Loading messages...</div>
                    </div>
                  ) : messages.length === 0 ? (
                    <div className="flex justify-center items-center h-32">
                      <div className="text-gray-500 text-center">
                        {messagesError ? (
                          <p>Message history could not be loaded.</p>
                        ) : (
                          <>
                            <p>No messages yet</p>
                            <p className="text-sm mt-1">Start the conversation!</p>
                          </>
                        )}
                      </div>
                    </div>
                  ) : (
                    messages.map((message, index) => {
                      // Fix: Properly determine if message is from current user
                      const isCurrentUser = isCurrentUserIdentity(message.sender);
                      
                      return (
                        <div
                          key={`${message.id}-${index}`}
                          className={`flex ${isCurrentUser ? 'justify-end' : 'justify-start'}`}
                        >
                          <div
                            className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                              isCurrentUser
                                ? 'bg-[#2EC4B6] text-white'
                                : 'bg-gray-200 text-gray-900'
                            }`}
                          >
                            <p className="text-sm">{message.message}</p>
                            <p
                              className={`text-xs mt-1 ${
                                isCurrentUser ? 'text-white/70' : 'text-gray-500'
                              }`}
                            >
                              {formatTimestamp(message.timestamp)}
                            </p>
                          </div>
                        </div>
                      );
                    })
                  )}
                  
                  {/* Scroll anchor - always at the bottom */}
                  <div ref={messagesEndRef} style={{ height: '1px' }} />
                </div>

                {/* Message Input */}
                <div className="p-4 border-t border-gray-200">
                  <form onSubmit={handleSendMessage} className="flex space-x-2">
                    <input
                      type="text"
                      value={messageText}
                      onChange={(e) => setMessageText(e.target.value)}
                      placeholder={socketStatus === 'open' ? 'Type your message...' :
                        socketStatus === 'connecting' ? 'Connecting...' : 'Reconnect to send a message'}
                      disabled={socketStatus !== 'open'}
                      className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                    />
                    <button
                      type="submit"
                      disabled={!messageText.trim() || socketStatus !== 'open'}
                      className="bg-[#2EC4B6] text-white p-2 rounded-lg hover:bg-[#2EC4B6]/80 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Send className="h-5 w-5" />
                    </button>
                  </form>
                </div>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center">
                <div className="text-center">
                  <User className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    {selectedConversation ? 'Conversation unavailable' : 'No conversation selected'}
                  </h3>
                  <p className="text-gray-600">
                    {messagesError || 'Choose a conversation to start messaging'}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatPage;