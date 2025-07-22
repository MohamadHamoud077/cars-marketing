import React, { useState } from 'react';
import { Send, Search, User, Phone, Video, MoreVertical } from 'lucide-react';
import { useUser } from '../context/UserContext';

interface Message {
  id: string;
  senderId: string;
  senderName: string;
  content: string;
  timestamp: Date;
  isRead: boolean;
}

interface Conversation {
  id: string;
  participantId: string;
  participantName: string;
  lastMessage: Message;
  unreadCount: number;
}

const ChatPage: React.FC = () => {
  const { user } = useUser();
  const [selectedConversation, setSelectedConversation] = useState<string | null>('1');
  const [messageText, setMessageText] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  // Mock conversations data
  const conversations: Conversation[] = [
    {
      id: '1',
      participantId: '2',
      participantName: 'John Smith',
      lastMessage: {
        id: '1',
        senderId: '2',
        senderName: 'John Smith',
        content: 'Hi, I\'m interested in your Toyota Camry. Is it still available?',
        timestamp: new Date('2024-02-01T10:30:00'),
        isRead: false
      },
      unreadCount: 2
    },
    {
      id: '2',
      participantId: '3',
      participantName: 'Sarah Johnson',
      lastMessage: {
        id: '2',
        senderId: user?.id || '1',
        senderName: user?.name || 'You',
        content: 'Thanks for your interest! Yes, the Honda Civic is still available.',
        timestamp: new Date('2024-01-31T14:20:00'),
        isRead: true
      },
      unreadCount: 0
    },
    {
      id: '3',
      participantId: '4',
      participantName: 'Mike Wilson',
      lastMessage: {
        id: '3',
        senderId: '4',
        senderName: 'Mike Wilson',
        content: 'Can we schedule a test drive for this weekend?',
        timestamp: new Date('2024-01-30T16:45:00'),
        isRead: true
      },
      unreadCount: 0
    }
  ];

  // Mock messages for selected conversation
  const messages: Message[] = [
    {
      id: '1',
      senderId: '2',
      senderName: 'John Smith',
      content: 'Hi, I\'m interested in your Toyota Camry. Is it still available?',
      timestamp: new Date('2024-02-01T10:30:00'),
      isRead: true
    },
    {
      id: '2',
      senderId: user?.id || '1',
      senderName: user?.name || 'You',
      content: 'Hi John! Yes, the Camry is still available. Would you like to know more details about it?',
      timestamp: new Date('2024-02-01T10:35:00'),
      isRead: true
    },
    {
      id: '3',
      senderId: '2',
      senderName: 'John Smith',
      content: 'Great! Can you tell me about its maintenance history and any recent repairs?',
      timestamp: new Date('2024-02-01T10:40:00'),
      isRead: true
    },
    {
      id: '4',
      senderId: user?.id || '1',
      senderName: user?.name || 'You',
      content: 'The car has been well maintained with regular oil changes every 5,000 miles. I have all the service records. No major repairs needed - just routine maintenance.',
      timestamp: new Date('2024-02-01T10:45:00'),
      isRead: true
    },
    {
      id: '5',
      senderId: '2',
      senderName: 'John Smith',
      content: 'That sounds good. Would it be possible to schedule a test drive?',
      timestamp: new Date('2024-02-01T11:00:00'),
      isRead: false
    }
  ];

  const selectedConversationData = conversations.find(c => c.id === selectedConversation);
  const conversationMessages = selectedConversation ? messages : [];

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (messageText.trim()) {
      // Handle sending message
      console.log('Sending message:', messageText);
      setMessageText('');
    }
  };

  const filteredConversations = conversations.filter(conversation =>
    conversation.participantName.toLowerCase().includes(searchTerm.toLowerCase())
  );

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
              {filteredConversations.length === 0 ? (
                <div className="p-4 text-center text-gray-500">
                  <p>No conversations found</p>
                </div>
              ) : (
                filteredConversations.map((conversation) => (
                  <button
                    key={conversation.id}
                    onClick={() => setSelectedConversation(conversation.id)}
                    className={`w-full p-4 border-b border-gray-100 hover:bg-gray-50 transition-colors text-left ${
                      selectedConversation === conversation.id ? 'bg-[#2EC4B6]/10 border-[#2EC4B6]/20' : ''
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <div className="flex-shrink-0">
                        <div className="h-12 w-12 rounded-full bg-[#2EC4B6] flex items-center justify-center text-white font-semibold">
                          {conversation.participantName.charAt(0)}
                        </div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <p className="text-sm font-medium text-gray-900 truncate">
                            {conversation.participantName}
                          </p>
                          <p className="text-xs text-gray-500">
                            {conversation.lastMessage.timestamp.toLocaleDateString()}
                          </p>
                        </div>
                        <div className="flex items-center justify-between">
                          <p className="text-sm text-gray-600 truncate">
                            {conversation.lastMessage.content}
                          </p>
                          {conversation.unreadCount > 0 && (
                            <span className="bg-[#FE9F1C] text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                              {conversation.unreadCount}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </button>
                ))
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
                      <div className="h-10 w-10 rounded-full bg-[#2EC4B6] flex items-center justify-center text-white font-semibold">
                        {selectedConversationData.participantName.charAt(0)}
                      </div>
                      <div>
                        <h3 className="text-lg font-medium text-gray-900">
                          {selectedConversationData.participantName}
                        </h3>
                        <p className="text-sm text-gray-500">Online</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <button className="p-2 text-gray-500 hover:text-gray-700 transition-colors">
                        <Phone className="h-5 w-5" />
                      </button>
                      <button className="p-2 text-gray-500 hover:text-gray-700 transition-colors">
                        <Video className="h-5 w-5" />
                      </button>
                      <button className="p-2 text-gray-500 hover:text-gray-700 transition-colors">
                        <MoreVertical className="h-5 w-5" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                  {conversationMessages.map((message) => (
                    <div
                      key={message.id}
                      className={`flex ${
                        message.senderId === user?.id ? 'justify-end' : 'justify-start'
                      }`}
                    >
                      <div
                        className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                          message.senderId === user?.id
                            ? 'bg-[#2EC4B6] text-white'
                            : 'bg-gray-200 text-gray-900'
                        }`}
                      >
                        <p className="text-sm">{message.content}</p>
                        <p
                          className={`text-xs mt-1 ${
                            message.senderId === user?.id ? 'text-white/70' : 'text-gray-500'
                          }`}
                        >
                          {message.timestamp.toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Message Input */}
                <div className="p-4 border-t border-gray-200">
                  <form onSubmit={handleSendMessage} className="flex space-x-2">
                    <input
                      type="text"
                      value={messageText}
                      onChange={(e) => setMessageText(e.target.value)}
                      placeholder="Type your message..."
                      className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <button
                      type="submit"
                      disabled={!messageText.trim()}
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