import { useState, useEffect } from 'react';
import { Send, Check, CheckCheck } from 'lucide-react';

// API service for messages
const messageService = {
  getMessages: async (chatId) => {
    try {
      const response = await fetch(`/api/chats/${chatId}/messages`);
      if (!response.ok) throw new Error('Failed to fetch messages');
      return await response.json();
    } catch (error) {
      console.error('Error fetching messages:', error);
      return [];
    }
  },
  
  sendMessage: async (chatId, content) => {
    try {
      const response = await fetch('/api/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ chatId, content }),
      });
      if (!response.ok) throw new Error('Failed to send message');
      return await response.json();
    } catch (error) {
      console.error('Error sending message:', error);
      throw error;
    }
  },
  
  markAsRead: async (chatId) => {
    try {
      const response = await fetch(`/api/chats/${chatId}/read`, {
        method: 'PUT',
      });
      if (!response.ok) throw new Error('Failed to mark messages as read');
      return await response.json();
    } catch (error) {
      console.error('Error marking messages as read:', error);
    }
  }
};

// Message component
const Message = ({ message, currentUser }) => {
  const isOwnMessage = message.sender._id === currentUser._id;
  const readStatus = message.readBy.length > 1 ? <CheckCheck size={16} /> : <Check size={16} />;
  
  return (
    <div className={`flex ${isOwnMessage ? 'justify-end' : 'justify-start'} mb-4`}>
      <div className={`rounded-lg px-4 py-2 max-w-md ${
        isOwnMessage ? 'bg-blue-500 text-white' : 'bg-gray-200'
      }`}>
        {!isOwnMessage && (
          <div className="font-semibold text-sm">
            {`${message.sender.firstName} ${message.sender.lastName}`}
          </div>
        )}
        <p className="mb-1">{message.content}</p>
        <div className="text-xs flex justify-end items-center">
          {new Date(message.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          {isOwnMessage && <span className="ml-1">{readStatus}</span>}
        </div>
      </div>
    </div>
  );
};

// Chat component
const Chat = ({ chatId, currentUser }) => {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch messages when chat ID changes
  useEffect(() => {
    if (!chatId) return;
    
    const fetchMessages = async () => {
      setLoading(true);
      try {
        const data = await messageService.getMessages(chatId);
        setMessages(data);
        await messageService.markAsRead(chatId);
      } catch (err) {
        setError('Failed to load messages');
      } finally {
        setLoading(false);
      }
    };

    fetchMessages();
    
    // Set up polling for new messages
    const intervalId = setInterval(fetchMessages, 5000);
    
    return () => clearInterval(intervalId);
  }, [chatId]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    
    if (!newMessage.trim()) return;
    
    try {
      const sentMessage = await messageService.sendMessage(chatId, newMessage);
      setMessages([...messages, sentMessage]);
      setNewMessage('');
    } catch (err) {
      setError('Failed to send message');
    }
  };

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    const messageContainer = document.getElementById('message-container');
    if (messageContainer) {
      messageContainer.scrollTop = messageContainer.scrollHeight;
    }
  }, [messages]);

  if (!chatId) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-gray-500">Select a chat to start messaging</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      {/* Chat header */}
      <div className="bg-white border-b p-4">
        <h2 className="font-semibold">Chat Room</h2>
      </div>
      
      {/* Messages area */}
      <div 
        id="message-container"
        className="flex-1 overflow-y-auto p-4"
      >
        {loading && messages.length === 0 ? (
          <div className="flex justify-center">
            <p className="text-gray-500">Loading messages...</p>
          </div>
        ) : error ? (
          <div className="text-red-500 text-center">{error}</div>
        ) : messages.length === 0 ? (
          <div className="text-gray-500 text-center">No messages yet</div>
        ) : (
          messages.map((message) => (
            <Message 
              key={message._id} 
              message={message} 
              currentUser={currentUser} 
            />
          ))
        )}
      </div>
      
      {/* Message input */}
      <div className="border-t p-4 bg-white">
        <form onSubmit={handleSendMessage} className="flex">
          <input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Type a message..."
            className="flex-1 border rounded-l-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button 
            type="submit" 
            className="bg-blue-500 text-white rounded-r-lg px-4 py-2 hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <Send size={20} />
          </button>
        </form>
      </div>
    </div>
  );
};

// ChatList component
const ChatItem = ({ chat, isActive, onClick }) => {
  return (
    <div 
      className={`p-4 cursor-pointer hover:bg-gray-100 ${isActive ? 'bg-gray-100' : ''}`}
      onClick={() => onClick(chat._id)}
    >
      <div className="font-medium">{chat.name}</div>
      <div className="text-sm text-gray-500">
        {chat.lastMessage ? chat.lastMessage.content.substring(0, 30) + (chat.lastMessage.content.length > 30 ? '...' : '') : 'No messages yet'}
      </div>
      {chat.unreadCount > 0 && (
        <div className="flex justify-end">
          <span className="bg-blue-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
            {chat.unreadCount}
          </span>
        </div>
      )}
    </div>
  );
};

const ChatList = ({ chats, activeChat, onSelectChat }) => {
  return (
    <div className="border-r h-full overflow-y-auto">
      <div className="p-4 border-b">
        <h2 className="font-semibold">Conversations</h2>
      </div>
      <div>
        {chats.length === 0 ? (
          <div className="p-4 text-gray-500">No chats available</div>
        ) : (
          chats.map(chat => (
            <ChatItem 
              key={chat._id} 
              chat={chat} 
              isActive={activeChat === chat._id}
              onClick={onSelectChat}
            />
          ))
        )}
      </div>
    </div>
  );
};

// Main ChatApp component
export default function ChatApp() {
  const [chats, setChats] = useState([]);
  const [activeChat, setActiveChat] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState(null);

  // Fetch user data and chats on mount
  useEffect(() => {
    const fetchUserAndChats = async () => {
      try {
        // In a real app, these would be separate API calls
        // Mocking user data for demo
        setCurrentUser({
          _id: 'current-user-id',
          firstName: 'John',
          lastName: 'Doe',
          email: 'john.doe@example.com'
        });
        
        // Mock chat data
        setChats([
          {
            _id: 'chat1',
            name: 'Team Chat',
            lastMessage: { content: 'Let me know when you finish the task' },
            unreadCount: 3
          },
          {
            _id: 'chat2',
            name: 'Project Discussion',
            lastMessage: { content: 'The meeting is scheduled for tomorrow' },
            unreadCount: 0
          },
          {
            _id: 'chat3',
            name: 'Support Team',
            lastMessage: null,
            unreadCount: 0
          }
        ]);
        
        setLoading(false);
      } catch (err) {
        console.error('Error fetching initial data:', err);
        setLoading(false);
      }
    };

    fetchUserAndChats();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <p className="text-xl">Loading...</p>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Left sidebar - Chat list */}
      <div className="w-1/4 bg-white shadow">
        <ChatList 
          chats={chats} 
          activeChat={activeChat} 
          onSelectChat={setActiveChat} 
        />
      </div>
      
      {/* Main chat area */}
      <div className="flex-1">
        <Chat 
          chatId={activeChat} 
          currentUser={currentUser} 
        />
      </div>
    </div>
  );
}