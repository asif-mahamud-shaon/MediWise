'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useNotification } from '@/context/NotificationContext';
import { useRouter } from 'next/navigation';
import AdminSidebar from '@/components/AdminSidebar';
import AdminHeader from '@/components/AdminHeader';
import Loading from '@/components/Loading';
import api from '@/lib/api';
import { format, parseISO } from 'date-fns';
import { FiX, FiMail, FiTrash2, FiEye, FiCheck } from 'react-icons/fi';

export default function AdminMessagesPage() {
  const { user, loading: authLoading, logout } = useAuth();
  const { showNotification } = useNotification();
  const router = useRouter();
  const [messages, setMessages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [selectedMessage, setSelectedMessage] = useState<any>(null);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
      return;
    }
    if (!authLoading && user && user.role !== 'admin') {
      router.push('/dashboard');
      return;
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (user && user.role === 'admin') {
      fetchMessages();
    }
  }, [user]);

  const fetchMessages = async () => {
    try {
      setLoading(true);
      const response = await api.get('/contact');
      if (response.data && response.data.success) {
        setMessages(response.data.messages || []);
      }
    } catch (error: any) {
      console.error('Error fetching messages:', error);
      showNotification('Failed to fetch messages', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (id: string, newStatus: string) => {
    try {
      await api.put(`/contact/${id}/status`, { status: newStatus });
      showNotification('Message status updated', 'success');
      
      // Update local state
      setMessages(messages.map(m => m.id === id ? { ...m, status: newStatus } : m));
      
      if (selectedMessage && selectedMessage.id === id) {
        setSelectedMessage({ ...selectedMessage, status: newStatus });
      }
    } catch (error: any) {
      console.error('Error updating message status:', error);
      showNotification('Failed to update message status', 'error');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this message?')) return;
    
    try {
      await api.delete(`/contact/${id}`);
      showNotification('Message deleted successfully', 'success');
      setMessages(messages.filter(m => m.id !== id));
      setShowModal(false);
    } catch (error: any) {
      console.error('Error deleting message:', error);
      showNotification('Failed to delete message', 'error');
    }
  };

  const openMessage = (message: any) => {
    setSelectedMessage(message);
    setShowModal(true);
    // Mark as read automatically when opening
    if (message.status === 'unread') {
      handleUpdateStatus(message.id, 'read');
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'unread':
        return <span className="px-2 py-1 bg-red-100 text-red-800 text-xs rounded-full font-semibold">Unread</span>;
      case 'read':
        return <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full font-semibold">Read</span>;
      case 'replied':
        return <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full font-semibold">Replied</span>;
      default:
        return <span className="px-2 py-1 bg-gray-100 text-gray-800 text-xs rounded-full font-semibold">{status}</span>;
    }
  };

  if (authLoading || loading) {
    return <Loading />;
  }

  if (!user || user.role !== 'admin') {
    return null;
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      <AdminSidebar user={user} logout={logout} />
      <main className="w-full lg:ml-64 flex-1 p-4 sm:p-6 lg:p-8">
        <div className="flex justify-between items-start mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-800 mb-2">Contact Messages</h1>
            <p className="text-gray-600">Monitor messages from the Contact Us page</p>
          </div>
        </div>

        {/* Messages List */}
        {messages.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-xl p-12 text-center border-2 border-gray-300">
            <div className="w-20 h-20 rounded-full bg-teal-100 flex items-center justify-center mx-auto mb-4 shadow-lg">
              <FiMail className="text-4xl text-teal-600" />
            </div>
            <p className="text-gray-800 text-lg font-bold">No messages found</p>
            <p className="text-gray-500 text-sm mt-2">When users submit the contact form, their messages will appear here.</p>
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-xl border-2 border-gray-300 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b-2 border-gray-200">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Sender</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Subject</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Date</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-4 text-right text-xs font-semibold text-gray-700 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 bg-white">
                  {messages.map((message) => (
                    <tr key={message.id} className={`hover:bg-gray-50 transition-colors ${message.status === 'unread' ? 'bg-teal-50/30 font-semibold' : ''}`}>
                      <td className="px-6 py-4">
                        <div>
                          <p className={`text-sm text-gray-900 ${message.status === 'unread' ? 'font-bold' : ''}`}>{message.name}</p>
                          <p className="text-xs text-gray-500">{message.email}</p>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <p className={`text-sm text-gray-900 ${message.status === 'unread' ? 'font-bold' : ''}`}>{message.subject}</p>
                        <p className="text-xs text-gray-500 truncate max-w-xs">{message.message}</p>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-sm text-gray-900">
                          {format(parseISO(message.createdAt), 'MMM dd, yyyy')}
                        </p>
                        <p className="text-xs text-gray-500">
                          {format(parseISO(message.createdAt), 'h:mm a')}
                        </p>
                      </td>
                      <td className="px-6 py-4">
                        {getStatusBadge(message.status)}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => openMessage(message)}
                            className="p-2 bg-teal-100 text-teal-600 rounded-lg hover:bg-teal-200 transition-colors"
                            title="View Message"
                          >
                            <FiEye />
                          </button>
                          <button
                            onClick={() => handleDelete(message.id)}
                            className="p-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition-colors"
                            title="Delete"
                          >
                            <FiTrash2 />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* View Message Modal */}
        {showModal && selectedMessage && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setShowModal(false)}>
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col" onClick={(e) => e.stopPropagation()}>
              <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between bg-gray-50 rounded-t-2xl">
                <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                  <FiMail className="text-teal-600" />
                  Message Details
                </h2>
                <button
                  onClick={() => setShowModal(false)}
                  className="p-2 hover:bg-gray-200 rounded-lg transition-colors"
                >
                  <FiX className="text-gray-600 text-xl" />
                </button>
              </div>

              <div className="p-6 overflow-y-auto flex-1">
                <div className="grid grid-cols-2 gap-4 mb-6 bg-gray-50 p-4 rounded-xl border border-gray-200">
                  <div>
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">From</p>
                    <p className="text-base font-bold text-gray-900">{selectedMessage.name}</p>
                    <p className="text-sm text-teal-600 font-medium">{selectedMessage.email}</p>
                    {selectedMessage.phone && (
                      <p className="text-sm text-gray-600">{selectedMessage.phone}</p>
                    )}
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Date</p>
                    <p className="text-sm text-gray-900 font-medium">{format(parseISO(selectedMessage.createdAt), 'MMMM dd, yyyy')}</p>
                    <p className="text-sm text-gray-600">{format(parseISO(selectedMessage.createdAt), 'h:mm a')}</p>
                    <div className="mt-2">
                      {getStatusBadge(selectedMessage.status)}
                    </div>
                  </div>
                </div>

                <div className="mb-2">
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Subject</p>
                  <p className="text-lg font-bold text-gray-900">{selectedMessage.subject}</p>
                </div>

                <div className="mt-4">
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Message Content</p>
                  <div className="bg-white border-2 border-gray-100 rounded-xl p-5 text-gray-800 whitespace-pre-wrap leading-relaxed">
                    {selectedMessage.message}
                  </div>
                </div>
              </div>

              <div className="px-6 py-4 border-t-2 border-gray-100 bg-gray-50 rounded-b-2xl flex justify-between items-center">
                <div className="flex gap-2">
                  {selectedMessage.status !== 'replied' && (
                    <button
                      onClick={() => handleUpdateStatus(selectedMessage.id, 'replied')}
                      className="px-4 py-2 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-colors font-medium flex items-center gap-2"
                    >
                      <FiCheck /> Mark as Replied
                    </button>
                  )}
                  <a
                    href={`mailto:${selectedMessage.email}?subject=Re: ${selectedMessage.subject}`}
                    className="px-4 py-2 bg-teal-600 text-white rounded-xl hover:bg-teal-700 transition-colors font-medium flex items-center gap-2"
                  >
                    <FiMail /> Reply via Email
                  </a>
                </div>
                <button
                  onClick={() => setShowModal(false)}
                  className="px-6 py-2 border-2 border-gray-300 text-gray-700 rounded-xl hover:bg-gray-100 font-medium transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
