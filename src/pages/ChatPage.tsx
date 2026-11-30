import React, { useState, useEffect, useRef } from 'react';
import { Send, Search, User, MoreVertical, AlertCircle } from 'lucide-react';
import { useUser } from '../context/UserContext';
import { useChat, ChatMessage, Conversation } from '../context/ChatContext';
import { useLocation } from 'react-router-dom';
import { getImageUrl } from '../constants/backend';

const ChatPage: React.FC = () => {
  const { user } = useUser();
  const {
    conversations,
    isLoading,
    error,
    fetchConversations,
    fetchMessages,
    createWebSocketConnection,
    clearError
  } = useChat();
  const location = useLocation();
  
  const [selectedConversation, setSelectedConversation] = useState<string | null>(null);
  const [messageText, setMessageText] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);
  
  const wsRef = useRef<WebSocket | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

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
      if (lastMessage.sender !== user?.username) {
        const timer = setTimeout(() => {
          scrollToBottom();
        }, 50);
        return () => clearTimeout(timer);
      }
    }
  }, [messages, user?.username]);

  // Load messages for a conversation
  const loadMessages = async (conversationId: string) => {
    try {
      setIsLoadingMessages(true);
      const messagesData = await fetchMessages(conversationId);
      setMessages(messagesData);
      
      // Force immediate scroll after loading messages
      setTimeout(() => {
        scrollToBottom(true);
      }, 100);
    } catch (error: any) {
      console.error('Error loading messages:', error);
    } finally {
      setIsLoadingMessages(false);
    }
  };

  // Connect to WebSocket
  const connectWebSocket = (conversationId: string) => {
    // Close existing connection
    if (wsRef.current) {
      wsRef.current.close();
    }

    // Get access token for WebSocket authentication
    const token = localStorage.getItem('access_token');
    if (!token) {
      console.error('No access token found');
      return;
    }

    try {
      const ws = createWebSocketConnection(conversationId, token);

      ws.onmessage = (event) => {
        const data = JSON.parse(event.data);
        
        // Handle regular messages only
        const newMessage: ChatMessage = {
          id: data.id || Date.now().toString(),
          sender: data.sender,
          message: data.message,
          timestamp: data.timestamp,
        };
        
        setMessages(prev => [...prev, newMessage]);
      };

      wsRef.current = ws;
    } catch (error) {
      console.error('Failed to create WebSocket connection:', error);
    }
  };

  // Handle conversation selection
  const handleConversationSelect = (conversationId: string) => {
    setSelectedConversation(conversationId);
    setMessages([]); // Clear previous messages
    loadMessages(conversationId);
    connectWebSocket(conversationId);
    clearError();
  };

  // Send message
  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    
    // If WebSocket is not connected, try to reconnect
    if (!wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) {
      if (selectedConversation) {
        connectWebSocket(selectedConversation);
      }
      return;
    }
    
    if (messageText.trim()) {
      const messageData = {
        message: messageText.trim()
      };
      
      wsRef.current.send(JSON.stringify(messageData));
      setMessageText('');
      
      // Do NOT scroll to bottom immediately when sending (let new message arrival handle it)
      // setTimeout(() => scrollToBottom(), 10);
    }
  };

  // Load conversations and handle initial selection
  useEffect(() => {
    if (user) {
      fetchConversations();
    }
  }, [user, fetchConversations]);

  // Handle initial conversation selection from navigation state
  useEffect(() => {
    const state = location.state as { selectedConversationId?: string } | null;
    if (state?.selectedConversationId && conversations.length > 0) {
      handleConversationSelect(state.selectedConversationId);
    }
  }, [conversations, location.state]);

  // Cleanup WebSocket on unmount
  useEffect(() => {
    return () => {
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, []);

  const selectedConversationData = conversations.find(c => c.conversation_id === selectedConversation);
  const filteredConversations = conversations.filter(conversation => {
    const searchInName = user?.username === conversation.buyer ? conversation.seller : conversation.buyer;
    const searchInCar = `${conversation.car.brand} ${conversation.car.model}`;
    return (
      searchInName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      searchInCar.toLowerCase().includes(searchTerm.toLowerCase())
    );
  });

  // Helper function to get participant name
  const getParticipantName = (conversation: Conversation) => {
    return user?.username === conversation.buyer ? conversation.seller : conversation.buyer;
  };

  // Helper function to get participant profile picture
  const getParticipantProfilePicture = (conversation: Conversation) => {
    if (user?.username === conversation.buyer) {
      // Current user is buyer, show seller's profile picture
      return conversation.seller_profile?.profilePicture || null;
    } else {
      // Current user is seller, show buyer's profile picture
      return conversation.buyer_profile?.profilePicture || null;
    }
  };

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
                      fetchConversations();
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
                    <div className="flex items-center space-x-2">
                      <button className="p-2 text-gray-500 hover:text-gray-700 transition-colors">
                        <MoreVertical className="h-5 w-5" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-4 space-y-4" id="messages-container">
                  {isLoadingMessages ? (
                    <div className="flex justify-center items-center h-32">
                      <div className="text-gray-500">Loading messages...</div>
                    </div>
                  ) : messages.length === 0 ? (
                    <div className="flex justify-center items-center h-32">
                      <div className="text-gray-500 text-center">
                        <p>No messages yet</p>
                        <p className="text-sm mt-1">Start the conversation!</p>
                      </div>
                    </div>
                  ) : (
                    messages.map((message, index) => {
                      // Fix: Properly determine if message is from current user
                      const isCurrentUser = message.sender === user?.username;
                      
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
                      placeholder={wsRef.current?.readyState === WebSocket.OPEN ? "Type your message..." : "Connecting..."}
                      disabled={!wsRef.current || wsRef.current.readyState !== WebSocket.OPEN}
                      className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                    />
                    <button
                      type="submit"
                      disabled={!messageText.trim() || !wsRef.current || wsRef.current.readyState !== WebSocket.OPEN}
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
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No conversation selected</h3>
                  <p className="text-gray-600">Choose a conversation to start messaging</p>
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