'use client';

import { useEffect, useState, useRef } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useNotification } from '@/context/NotificationContext';
import { useRouter, usePathname } from 'next/navigation';
import Loading from '@/components/Loading';
import DoctorSidebar from '@/components/DoctorSidebar';
import api from '@/lib/api';
import { format, formatDistanceToNow } from 'date-fns';
import { FiSend, FiSearch, FiPhone, FiMoreVertical, FiPaperclip, FiMessageCircle, FiVideo, FiPhoneOff } from 'react-icons/fi';
import VideoCall from '@/components/VideoCall';

const generateChannelName = (id1: string, id2: string) => {
  if (!id1 || !id2) return 'default-channel';
  const short1 = id1.replace(/-/g, '').substring(0, 15);
  const short2 = id2.replace(/-/g, '').substring(0, 15);
  return short1 > short2 ? `${short1}-${short2}` : `${short2}-${short1}`;
};

const formatDuration = (secondsStr: string) => {
  if (!secondsStr) return '';
  const s = parseInt(secondsStr, 10);
  if (isNaN(s)) return '';
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  if (h > 0) return `${h} hr ${m} mins`;
  if (m > 0) return `${m} mins ${sec} secs`;
  return `${sec} secs`;
};

export default function DoctorChatPage() {
  const { user, loading: authLoading, logout } = useAuth();
  const { showNotification } = useNotification();
  const router = useRouter();
  const pathname = usePathname();
  const [allUsers, setAllUsers] = useState<any[]>([]);
  const [conversations, setConversations] = useState<any[]>([]);
  const [selectedConversation, setSelectedConversation] = useState<any>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [unreadCount, setUnreadCount] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [attachment, setAttachment] = useState<File | null>(null);
  const [isVideoCallActive, setIsVideoCallActive] = useState(false);
  const [callType, setCallType] = useState<'video' | 'audio'>('video');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const pollingIntervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (!authLoading && (!user || user.role !== 'doctor')) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (user && user.role === 'doctor') {
      fetchChatUsers();
      fetchConversations();
      fetchUnreadCount();
    }
  }, [user]);

  // Real-time polling: Update users, conversations, and messages every 2 seconds
  useEffect(() => {
    if (user && user.role === 'doctor') {
      // Poll for chat users and conversations even when no conversation is selected
      const globalPollInterval = setInterval(() => {
        console.log('=== POLLING START ===', new Date().toISOString());
        fetchChatUsers();
        fetchConversations();
        fetchUnreadCount();
        if (selectedConversation?.id) {
          console.log('Polling: Fetching messages for conversation:', selectedConversation.id);
          fetchMessages(selectedConversation.id, false).then(() => {
            console.log('Polling: Messages fetched successfully');
          }).catch((err) => {
            console.error('Polling: Error fetching messages:', err);
          });
        }
        console.log('=== POLLING END ===');
      }, 2000);

      return () => {
        clearInterval(globalPollInterval);
      };
    }
  }, [user, selectedConversation?.id]); // Only depend on selectedConversation.id, not the whole object
  
  // Separate effect to handle conversation updates
  useEffect(() => {
    if (selectedConversation && conversations.length > 0) {
      const updated = conversations.find((c: any) => c.id === selectedConversation.id);
      if (updated) {
        // Check if there are new messages or unread count changed
        const hasNewMessage = updated.lastMessage !== selectedConversation.lastMessage;
        const hasNewUnread = updated.unreadCount !== selectedConversation.unreadCount;
        
        if (hasNewMessage || hasNewUnread) {
          console.log('Conversation updated, refreshing messages...', {
            hasNewMessage,
            hasNewUnread,
            oldLastMessage: selectedConversation.lastMessage,
            newLastMessage: updated.lastMessage,
            oldUnread: selectedConversation.unreadCount,
            newUnread: updated.unreadCount
          });
          setSelectedConversation(updated);
          // Fetch messages to get the latest
          fetchMessages(selectedConversation.id, false);
        } else {
          // Still update the conversation object to keep it in sync
          setSelectedConversation(updated);
        }
      }
    }
  }, [conversations, selectedConversation?.id]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Fetch messages when selectedConversation changes
  useEffect(() => {
    if (selectedConversation && selectedConversation.id) {
      console.log('Selected conversation changed, fetching messages for:', selectedConversation.id);
      fetchMessages(selectedConversation.id);
    }
  }, [selectedConversation?.id]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };


  const fetchChatUsers = async () => {
    try {
      const response = await api.get('/chat/users');
      setAllUsers(response.data.users || []);
    } catch (error) {
      console.error('Error fetching chat users:', error);
    }
  };

  const fetchConversations = async () => {
    try {
      const response = await api.get('/chat/conversations');
      const newConversations = response.data.conversations || [];
      console.log('Fetched conversations:', newConversations.length);
      
      // Sort conversations by lastMessageTime (newest first) before setting
      const sortedConversations = [...newConversations].sort((a: any, b: any) => {
        // Get timestamps, handling null/undefined properly
        const timeA = a.lastMessageTime 
          ? (new Date(a.lastMessageTime).getTime() || 0)
          : 0;
        const timeB = b.lastMessageTime 
          ? (new Date(b.lastMessageTime).getTime() || 0)
          : 0;
        
        // Newest first (larger timestamp = more recent)
        if (timeB !== timeA) {
          return timeB - timeA;
        }
        // If same time, sort by name
        return (a.name || '').localeCompare(b.name || '');
      });
      
      setConversations(sortedConversations);
    } catch (error) {
      console.error('Error fetching conversations:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchMessages = async (userId: string, preserveTempMessages = false) => {
    try {
      console.log('🔄 Fetching messages for user:', userId, 'preserveTemp:', preserveTempMessages);
      const response = await api.get(`/chat/messages/${userId}`);
      const fetchedMessages = response.data.messages || [];
      console.log('✅ Fetched messages for user', userId, ':', fetchedMessages.length, 'messages');
      console.log('📨 Messages data:', fetchedMessages.map((m: any) => ({ 
        id: m.id, 
        content: m.content?.substring(0, 30) || 'empty', 
        senderId: m.senderId, 
        receiverId: m.receiverId,
        createdAt: m.createdAt
      })));
      
      if (preserveTempMessages) {
        // Keep temporary messages that haven't been saved yet
        setMessages((prev) => {
          const tempMessages = prev.filter((msg) => msg.id.startsWith('temp-'));
          const realMessageIds = new Set(fetchedMessages.map((m: any) => m.id));
          const tempToKeep = tempMessages.filter((msg) => {
            // Keep temp message if we don't have a real message with same content yet
            return !fetchedMessages.some((m: any) => 
              m.content === msg.content && 
              m.senderId === msg.senderId && 
              Math.abs(new Date(m.createdAt).getTime() - new Date(msg.createdAt).getTime()) < 5000
            );
          });
          const combined = [...fetchedMessages, ...tempToKeep].sort((a, b) => 
            new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
          );
          console.log('📊 Combined messages:', combined.length, '(real:', fetchedMessages.length, 'temp:', tempToKeep.length, ')');
          return combined;
        });
      } else {
        // Remove any temporary messages (optimistic updates) when real messages arrive
        console.log('📝 Setting messages directly:', fetchedMessages.length);
        setMessages(fetchedMessages);
      }
      
      // Scroll to bottom after fetching messages
      setTimeout(() => scrollToBottom(), 150);
    } catch (error: any) {
      console.error('❌ Error fetching messages for user', userId, ':', error);
      console.error('Error response:', error.response?.data);
      console.error('Error status:', error.response?.status);
    }
  };

  const fetchUnreadCount = async () => {
    try {
      const response = await api.get('/chat/unread-count');
      setUnreadCount(response.data.count || 0);
    } catch (error) {
      console.error('Error fetching unread count:', error);
    }
  };

  const handleSelectConversation = (conversation: any) => {
    setSelectedConversation(conversation);
    fetchMessages(conversation.id);
    setSearchQuery('');
    setShowSuggestions(false);
  };

  const handleSelectUser = (user: any) => {
    // Check if conversation exists
    const existingConversation = conversations.find(c => c.id === user.id);
    if (existingConversation) {
      handleSelectConversation(existingConversation);
    } else {
      // Create new conversation object
      const newConversation = {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        lastMessage: user.lastMessage || 'No messages yet',
        lastMessageTime: user.lastMessageTime || new Date(),
        unreadCount: user.unreadCount || 0,
      };
      setSelectedConversation(newConversation);
      // Fetch messages immediately when selecting a new user
      fetchMessages(user.id);
    }
    setSearchQuery('');
    setShowSuggestions(false);
  };

  const filteredUsers = allUsers.filter((user: any) =>
    user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    user.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if ((!newMessage.trim() && !attachment) || !selectedConversation) return;

    const messageContent = newMessage.trim();
    const tempId = `temp-${Date.now()}`;
    
    // Optimistically add message to UI immediately
    const optimisticMessage = {
      id: tempId,
      content: messageContent || (attachment ? '[File attached]' : ''),
      senderId: user.id,
      receiverId: selectedConversation.id,
      createdAt: new Date().toISOString(),
      isRead: false,
      attachmentUrl: attachment ? URL.createObjectURL(attachment) : null,
      attachmentType: attachment ? attachment.type : null,
      sender: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
    };
    
    setMessages((prev) => [...prev, optimisticMessage]);
    setNewMessage('');
    const tempAttachment = attachment;
    setAttachment(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
    
    // Scroll to bottom immediately
    setTimeout(() => scrollToBottom(), 50);

    try {
      const formData = new FormData();
      formData.append('receiverId', selectedConversation.id);
      if (messageContent) formData.append('content', messageContent);
      if (tempAttachment) formData.append('file', tempAttachment);

      const response = await api.post('/chat/send', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      console.log('Message sent successfully:', response.data);
      
      // Immediately update the conversation in the list to move it to top
      const now = new Date().toISOString();
      setConversations((prev) => {
        const updated = prev.map((conv: any) => 
          conv.id === selectedConversation.id
            ? { ...conv, lastMessage: messageContent || '[File attached]', lastMessageTime: now }
            : conv
        );
        // Re-sort by lastMessageTime (newest first)
        return updated.sort((a: any, b: any) => {
          // Get timestamps, handling null/undefined properly
          const timeA = a.lastMessageTime 
            ? (new Date(a.lastMessageTime).getTime() || 0)
            : 0;
          const timeB = b.lastMessageTime 
            ? (new Date(b.lastMessageTime).getTime() || 0)
            : 0;
          
          // Newest first (larger timestamp = more recent)
          if (timeB !== timeA) {
            return timeB - timeA;
          }
          // If same time, sort by name
          return (a.name || '').localeCompare(b.name || '');
        });
      });
      
      // Also update selected conversation
      setSelectedConversation((prev: any) => 
        prev ? { ...prev, lastMessage: messageContent || '[File attached]', lastMessageTime: now } : prev
      );
      
      // Fetch real messages immediately (preserve temp messages in case backend is slow)
      fetchMessages(selectedConversation.id, true);
      fetchConversations(); // This will sync with backend
      fetchChatUsers();
      fetchUnreadCount();
      
      // Also fetch again after a delay to ensure we get the persisted message
      setTimeout(() => {
        fetchMessages(selectedConversation.id, false); // Now remove temp messages
        fetchConversations(); // Sync with backend again
      }, 1000);
    } catch (error) {
      console.error('Error sending message:', error);
      // Remove optimistic message on error
      setMessages((prev) => prev.filter((msg) => msg.id !== tempId));
      setNewMessage(messageContent);
      showNotification('Failed to send message', 'error');
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Check size (5MB)
    if (file.size > 5 * 1024 * 1024) {
      showNotification('File size must be less than 5MB', 'error');
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    setAttachment(file);
  };

  const handleStartCall = async (type: 'video' | 'audio') => {
    if (!selectedConversation || !user) return;
    
    const channelName = generateChannelName(user.id, selectedConversation.id);
    
    // Send an automated message to the user with the join link
    try {
      const formData = new FormData();
      formData.append('receiverId', selectedConversation.id);
      formData.append('content', `[CALL_INVITE]${channelName}|${type}`);
      
      await api.post('/chat/send', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      fetchMessages(selectedConversation.id);
    } catch (error) {
      console.error('Error sending call invite:', error);
    }
    
    setCallType(type);
    setIsVideoCallActive(true);
  };

  useEffect(() => {
    if (isVideoCallActive && selectedConversation) {
      const latestMsg = messages[messages.length - 1];
      if (latestMsg && latestMsg.senderId === selectedConversation.id && latestMsg.content.startsWith('[CALL_MISSED]')) {
        setIsVideoCallActive(false);
        showNotification("Call was missed or declined.", 'info');
      }
    }
  }, [messages, isVideoCallActive, selectedConversation]);

  const getInitialsForUser = (name: string) => {
    return name
      ?.split(' ')
      ?.map((n: string) => n[0])
      ?.join('')
      ?.toUpperCase()
      ?.slice(0, 2) || 'U';
  };

  if (authLoading || loading) {
    return <Loading />;
  }

  if (!user || user.role !== 'doctor') {
    return null;
  }

  const incomingCall = conversations.find(c => 
    c.unreadCount > 0 && 
    c.lastMessage && 
    c.lastMessage.startsWith('[CALL_INVITE]')
  );

  return (
    <div className="flex h-screen bg-gray-50">
      <DoctorSidebar user={user} logout={logout} />
      <main className="w-full lg:ml-64 flex-1 transition-all duration-300 flex flex-col h-screen">
        {/* Modern Header with Simple Color */}
        <header className="bg-teal-600 text-white shadow-xl">
          <div className="px-8 py-6">
            <h1 className="text-3xl font-bold mb-2">Chats</h1>
            <p className="text-teal-100">Communicate with your patients</p>
          </div>
        </header>

        {/* Chat Container */}
        <div className="flex-1 flex overflow-hidden">
          {/* Conversations List */}
          <div className="w-1/3 border-r-2 border-gray-200 bg-white flex flex-col">
          <div className="p-4 bg-gray-50 border-b-2 border-gray-200">
            <h2 className="text-xl font-bold text-gray-800 mb-3">Messages</h2>
            {/* Search Bar with Auto-suggestions */}
            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setShowSuggestions(e.target.value.length > 0);
                }}
                onFocus={() => {
                  if (searchQuery.length > 0) {
                    setShowSuggestions(true);
                  }
                }}
                onBlur={() => {
                  // Delay hiding to allow click on suggestion
                  setTimeout(() => setShowSuggestions(false), 200);
                }}
                placeholder="Search by name or email..."
                className="w-full pl-12 pr-4 py-3 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-teal-500 bg-white shadow-lg"
              />
              <FiSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 text-lg" />
              {showSuggestions && filteredUsers.length > 0 && (
                <div className="absolute z-50 w-full mt-2 bg-white border-2 border-teal-200 rounded-xl shadow-2xl max-h-60 overflow-y-auto">
                  {filteredUsers.slice(0, 5).map((user: any) => (
                    <div
                      key={user.id}
                      onMouseDown={(e) => {
                        e.preventDefault();
                        handleSelectUser(user);
                      }}
                      className="px-4 py-3 hover:bg-teal-50 cursor-pointer border-b-2 border-gray-100 last:border-0"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-teal-100 flex items-center justify-center text-teal-600 font-bold text-sm">
                          {getInitialsForUser(user.name)}
                        </div>
                        <div className="flex-1">
                          <p className="font-bold text-gray-800">{user.name}</p>
                          <p className="text-xs text-gray-600 capitalize">{user.role}</p>
                        </div>
                        {user.unreadCount > 0 && (
                          <span className="bg-teal-600 text-white text-xs px-2 py-1 rounded-full font-bold">
                            {user.unreadCount}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
          <div className="flex-1 overflow-y-auto">
            {/* Show conversations first (people who have sent/received messages), then other users */}
            {(() => {
              // Ensure conversations are sorted by lastMessageTime (newest first) before using
              const sortedConversations = [...conversations].sort((a: any, b: any) => {
                const timeA = a.lastMessageTime 
                  ? (new Date(a.lastMessageTime).getTime() || 0)
                  : 0;
                const timeB = b.lastMessageTime 
                  ? (new Date(b.lastMessageTime).getTime() || 0)
                  : 0;
                return timeB - timeA; // Newest first
              });
              
              // Combine conversations and users, prioritizing conversations
              const allItems: any[] = [];
              const conversationIds = new Set(sortedConversations.map((c: any) => c.id));
              
              // Add conversations first (already sorted by last message time)
              sortedConversations.forEach((conv: any) => {
                allItems.push({ ...conv, isConversation: true });
              });
              
              // Add users who don't have conversations yet
              allUsers.forEach((user: any) => {
                if (!conversationIds.has(user.id)) {
                  allItems.push({ ...user, isConversation: false });
                }
              });
              
              // Universal sort: order strictly by lastMessageTime (newest first)
              allItems.sort((a, b) => {
                const timeA = a.lastMessageTime ? new Date(a.lastMessageTime).getTime() : 0;
                const timeB = b.lastMessageTime ? new Date(b.lastMessageTime).getTime() : 0;
                
                if (timeB !== timeA) {
                  return timeB - timeA;
                }
                
                // If times are equal (e.g., both 0 for no messages), sort by isConversation then name
                if (a.isConversation && !b.isConversation) return -1;
                if (!a.isConversation && b.isConversation) return 1;
                return (a.name || '').localeCompare(b.name || '');
              });
              
              const finalSortedItems = allItems;
              
              if (finalSortedItems.length === 0) {
                return (
                  <div className="p-8 text-center text-gray-500">
                    <p>No users available</p>
                  </div>
                );
              }
              
              return finalSortedItems.map((item: any) => {
                const isSelected = selectedConversation?.id === item.id;
                return (
                  <div
                    key={item.id}
                    onClick={() => {
                      if (item.isConversation) {
                        handleSelectConversation(item);
                      } else {
                        handleSelectUser(item);
                      }
                    }}
                    className={`p-4 border-b-2 border-gray-200 cursor-pointer hover:bg-teal-50 transition-colors ${
                      isSelected ? 'bg-teal-100 border-teal-300' : ''
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-teal-100 flex items-center justify-center text-teal-600 font-bold">
                        {getInitialsForUser(item.name)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <h3 className="font-bold text-gray-800 truncate">{item.name}</h3>
                          {item.lastMessageTime && (
                            <span className="text-xs text-gray-500 font-semibold">
                              {formatDistanceToNow(new Date(item.lastMessageTime), { addSuffix: true })}
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-gray-600 truncate mt-1">{item.lastMessage || 'No messages yet'}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <p className="text-xs text-gray-500 capitalize font-semibold">{item.role}</p>
                        </div>
                      </div>
                      {(item.unreadCount > 0 || (item.isConversation && item.unreadCount > 0)) && (
                        <span className="bg-teal-600 text-white text-xs px-2 py-1 rounded-full font-bold">
                          {item.unreadCount || 0}
                        </span>
                      )}
                    </div>
                  </div>
                );
              });
            })()}
          </div>
        </div>

          {/* Chat Area - Show on mobile when conversation selected */}
          <div className={`${selectedConversation ? 'flex' : 'hidden lg:flex'} flex-1 flex-col bg-gray-50`}>
          {selectedConversation ? (
            <>
              {/* Chat Header */}
              <div className="bg-white border-b-2 border-gray-300 p-4 flex items-center justify-between shadow-lg">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-teal-100 flex items-center justify-center text-teal-600 font-bold">
                    {getInitialsForUser(selectedConversation.name)}
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-800">{selectedConversation.name}</h3>
                    <p className="text-xs text-gray-500 capitalize font-semibold">{selectedConversation.role}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => handleStartCall('audio')}
                    className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                    title="Start Audio Call"
                  >
                    <FiPhone className="text-xl text-gray-600" />
                  </button>
                  <button 
                    onClick={() => handleStartCall('video')}
                    className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                    title="Start Video Call"
                  >
                    <FiVideo className="text-xl text-gray-600" />
                  </button>
                  <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                    <FiMoreVertical className="text-xl text-gray-600" />
                  </button>
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages.length === 0 && (
                  <div className="flex items-center justify-center h-full">
                    <div className="text-center text-gray-500">
                      <FiMessageCircle className="text-4xl mx-auto mb-2 opacity-50" />
                      <p>No messages yet. Start the conversation!</p>
                    </div>
                  </div>
                )}
                {messages.map((message) => {
                  if (message.content?.startsWith('[CALL_INVITE]')) return null;
                  const isOwn = message.senderId === user.id;
                  return (
                    <div
                      key={message.id}
                      className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-xs lg:max-w-md px-4 py-2 rounded-2xl ${
                          isOwn
                            ? 'bg-blue-600 text-white'
                            : 'bg-white text-gray-800 border border-gray-200'
                        }`}
                      >
                        {!isOwn && (
                          <p className="text-xs font-semibold mb-1 opacity-75">
                            {message.sender.name}
                          </p>
                        )}
                        
                        {message.attachmentUrl && (
                          <div className="mt-1 mb-2">
                            {message.attachmentType?.startsWith('image/') ? (
                              <a href={message.attachmentUrl.startsWith('blob:') ? message.attachmentUrl : api.defaults.baseURL?.replace('/api', '') + message.attachmentUrl} target="_blank" rel="noopener noreferrer">
                                <img src={message.attachmentUrl.startsWith('blob:') ? message.attachmentUrl : api.defaults.baseURL?.replace('/api', '') + message.attachmentUrl} alt="attachment" className="max-w-full h-auto rounded-lg max-h-48 object-cover cursor-pointer hover:opacity-90 transition-opacity border border-black/10" />
                              </a>
                            ) : (
                              <a href={message.attachmentUrl.startsWith('blob:') ? message.attachmentUrl : api.defaults.baseURL?.replace('/api', '') + message.attachmentUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 p-2 bg-black/10 rounded-lg hover:bg-black/20 transition-colors">
                                <FiPaperclip className="text-lg shrink-0" />
                                <span className="text-sm truncate max-w-[150px]" title={message.attachmentName || message.attachmentUrl.split('/').pop()}>
                                  {message.attachmentName || message.attachmentUrl.split('/').pop() || 'Attachment'}
                                </span>
                              </a>
                            )}
                          </div>
                        )}
                        
                        {/* Hide CALL_INVITE from chat view */}
                        {message.content && message.content !== '[File attached]' && !message.content.startsWith('[CALL_INVITE]') && (
                          message.content.startsWith('[CALL_MISSED]') ? (
                            <div className="bg-[#2b2b2b] p-3 rounded-xl min-w-[220px] flex flex-col gap-3 shadow-md border border-gray-800/50">
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-[#3f3f3f] flex items-center justify-center text-gray-300">
                                  <FiPhoneOff className="text-lg" />
                                </div>
                                <div>
                                  <p className="font-bold text-gray-100 text-[15px]">Missed {message.content.split('|')[1]} call</p>
                                  <p className="text-xs text-gray-400">{format(new Date(message.createdAt), 'h:mm a')}</p>
                                </div>
                              </div>
                              <button 
                                onClick={() => handleStartCall(message.content.split('|')[1] as 'audio' | 'video')}
                                className="w-full py-2 bg-[#3f3f3f] text-gray-200 font-semibold rounded-lg text-sm hover:bg-[#4f4f4f] transition-colors"
                              >
                                Call again
                              </button>
                            </div>
                          ) : message.content.startsWith('[CALL_ENDED]') ? (
                            <div className="bg-[#2b2b2b] p-3 rounded-xl min-w-[220px] flex flex-col gap-3 shadow-md border border-gray-800/50">
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-[#3f3f3f] flex items-center justify-center text-gray-300">
                                  <FiPhone className="text-lg" />
                                </div>
                                <div>
                                  <p className="font-bold text-gray-100 text-[15px] capitalize">{message.content.split('|')[1]} call</p>
                                  <p className="text-xs text-gray-400">
                                    {message.content.split('|')[2] ? formatDuration(message.content.split('|')[2]) : format(new Date(message.createdAt), 'h:mm a')}
                                  </p>
                                </div>
                              </div>
                              <button 
                                onClick={() => handleStartCall(message.content.split('|')[1] as 'audio' | 'video')}
                                className="w-full py-2 bg-[#3f3f3f] text-gray-200 font-semibold rounded-lg text-sm hover:bg-[#4f4f4f] transition-colors"
                              >
                                Call back
                              </button>
                            </div>
                          ) : (
                            <p className="text-sm whitespace-pre-wrap text-gray-800">
                              {message.content.match(/(https?:\/\/[^\s]+)/g) ? 
                                message.content.split(/(https?:\/\/[^\s]+)/g).map((part: string, i: number) => 
                                  /(https?:\/\/[^\s]+)/g.test(part) ? (
                                    <a key={i} href={part} target="_blank" rel="noopener noreferrer" className="underline font-semibold hover:opacity-80">
                                      {part.includes('/consultation/') ? 'Click here to join the call' : part}
                                    </a>
                                  ) : part
                                )
                              : message.content}
                            </p>
                          )
                        )}
                        
                        <div className={`flex items-center gap-1 mt-1 ${isOwn ? 'justify-end' : 'justify-start'}`}>
                          <p className={`text-xs ${isOwn ? 'text-blue-100' : 'text-gray-500'}`}>
                            {format(new Date(message.createdAt), 'h:mm a')}
                          </p>
                          {isOwn && (
                            <div className="flex items-center">
                              {message.isRead ? (
                                <span className="text-blue-300 text-xs ml-1 flex items-center gap-0.5">
                                  <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                  </svg>
                                  <span className="text-[10px]">Seen</span>
                                </span>
                              ) : (
                                <span className="text-gray-300 text-xs ml-1">
                                  <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                  </svg>
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>

              {/* Message Input */}
              {attachment && (
                <div className="px-4 py-2 bg-teal-50 border-t border-gray-200 flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm text-teal-700">
                    <FiPaperclip />
                    <span className="truncate max-w-[200px]">{attachment.name}</span>
                    <span className="text-xs opacity-70">({(attachment.size / 1024 / 1024).toFixed(2)} MB)</span>
                  </div>
                  <button 
                    onClick={() => {
                      setAttachment(null);
                      if (fileInputRef.current) fileInputRef.current.value = '';
                    }}
                    className="text-gray-500 hover:text-red-500 transition-colors text-sm font-semibold"
                  >
                    Remove
                  </button>
                </div>
              )}
              <div className="bg-white border-t border-gray-200 p-4">
                <form onSubmit={handleSendMessage} className="flex items-center gap-2">
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    onChange={handleFileChange} 
                    className="hidden" 
                    id="file-upload"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className={`p-2 rounded-lg transition-colors ${attachment ? 'bg-teal-100 text-teal-700' : 'hover:bg-gray-100 text-gray-600'}`}
                    title="Attach file (Max 5MB)"
                  >
                    <FiPaperclip className="text-xl" />
                  </button>
                  <input
                    type="text"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder="Type a message..."
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-full focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <button
                    type="submit"
                    disabled={!newMessage.trim() && !attachment}
                    className="p-2 bg-blue-600 text-white rounded-full hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <FiSend className="text-xl" />
                  </button>
                </form>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <FiMessageCircle className="text-6xl text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500 text-lg">Select a conversation to start chatting</p>
              </div>
            </div>
          )}
          </div>
        </div>
      </main>

      {/* Video Call Overlay */}
      {isVideoCallActive && selectedConversation && (
        <VideoCall 
          appId={process.env.NEXT_PUBLIC_AGORA_APP_ID || "8c929ac257c84df0a776e1d242de66aa"}
          channelName={generateChannelName(user?.id || '', selectedConversation.id)}
          localUserName={user?.name || 'Doctor'}
          remoteUserName={selectedConversation.name || 'Patient'}
          callType={callType}
          onEndCall={async (status, durationSeconds, autoLeave, finalCallType) => {
            setIsVideoCallActive(false);
            if (!autoLeave) {
              try {
                const formData = new FormData();
                formData.append('receiverId', selectedConversation.id);
                const prefix = status === 'missed' ? '[CALL_MISSED]' : '[CALL_ENDED]';
                formData.append('content', `${prefix}|${finalCallType}|${durationSeconds}`);
                await api.post('/chat/send', formData, {
                  headers: { 'Content-Type': 'multipart/form-data' }
                });
                fetchMessages(selectedConversation.id);
              } catch (e) { console.error(e); }
            }
          }}
        />
      )}

    </div>
  );
}