'use client';

import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import AdminSidebar from '@/components/AdminSidebar';
import AdminHeader from '@/components/AdminHeader';
import Loading from '@/components/Loading';
import { 
  FiSearch, FiFilter, FiDownload, FiPlus, FiMoreVertical, 
  FiTrendingUp, FiTrendingDown, FiActivity, FiUsers, FiDollarSign,
  FiBox, FiShield, FiAlertCircle, FiSettings, FiCheckCircle, FiX, FiEdit2, FiTrash2
} from 'react-icons/fi';

export default function securityPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('General');
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) router.push('/login');
    if (user && user.role !== 'admin') router.push('/dashboard');
  }, [user, authLoading, router]);

  if (authLoading) return <Loading />;
  if (!user || user.role !== 'admin') return null;

  return (
    <div className="flex min-h-screen bg-[#0a0f1c] text-gray-200 transition-colors">
      <AdminSidebar />
      <main className="w-full lg:ml-64 flex-1 transition-all duration-300 flex flex-col h-screen overflow-hidden relative">
        <AdminHeader title="Security Settings" onSearch={(q) => setSearchQuery(q)} searchPlaceholder="Search security settings..." />
        <div className="flex-1 p-6 lg:p-8 overflow-y-auto custom-scrollbar">
          
          {/* Header Section */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
            <div>
              <h1 className="text-2xl font-bold text-white">Security Settings Overview</h1>
              <p className="text-sm text-gray-400 mt-1">Manage and monitor your security settings operations efficiently.</p>
            </div>
            <div className="flex items-center gap-3 w-full sm:w-auto">
              <button className="flex items-center justify-center gap-2 px-4 py-2 bg-[#111827] border border-gray-700 hover:border-gray-500 rounded-lg text-sm font-medium transition-all text-white w-full sm:w-auto">
                <FiDownload /> Export
              </button>
              
            </div>
          </div>

          <div className="flex flex-col md:flex-row gap-8">
            <div className="w-full md:w-64 shrink-0">
              <div className="bg-[#111827] border border-gray-800 rounded-xl overflow-hidden">
                {['General', 'Security', 'Notifications', 'Advanced'].map((tab) => (
                  <button 
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`w-full text-left px-4 py-3 text-sm font-medium border-l-2 ${activeTab === tab ? 'border-blue-500 bg-blue-500/5 text-blue-400' : 'border-transparent text-gray-400 hover:bg-gray-800 hover:text-gray-200'} transition-all`}
                  >
                    {tab} Settings
                  </button>
                ))}
              </div>
            </div>
            <div className="flex-1 space-y-6">
              <div className="bg-[#111827] border border-gray-800 rounded-xl p-6">
                <h3 className="text-lg font-bold text-white mb-6">{activeTab} Configuration Options</h3>
                <div className="space-y-6">
                  {[1, 2, 3].map(i => (
                  <div key={i}>
                    <label className="block text-sm font-medium text-gray-400 mb-2">{activeTab} Setting Option {i}</label>
                    <input type="text" defaultValue="Current Value" className="w-full bg-[#0a0f1c] border border-gray-700 rounded-lg px-4 py-2.5 text-sm text-gray-200 focus:outline-none focus:border-blue-500 transition-colors" />
                    <p className="text-xs text-gray-500 mt-1">Brief description of what {activeTab.toLowerCase()} setting {i} does.</p>
                  </div>
                  ))}
                  <div className="pt-4 flex justify-end gap-3">
                    <button className="px-4 py-2 border border-gray-700 rounded-lg text-sm font-medium hover:bg-gray-800 transition-colors">Cancel</button>
                    <button className="px-4 py-2 bg-blue-600 rounded-lg text-sm font-medium text-white hover:bg-blue-700 transition-colors shadow-lg shadow-blue-500/20">Save Changes</button>
                  </div>
                </div>
              </div>
            </div>
          </div>

        </div>

        {/* Create/Edit Modal */}
        {showModal && (
          <div className="fixed inset-0 bg-[#0a0f1c]/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-[#111827] border border-gray-800 rounded-2xl w-full max-w-lg shadow-2xl">
              <div className="flex justify-between items-center p-6 border-b border-gray-800">
                <h2 className="text-xl font-bold text-white">Add New Security Settings</h2>
                <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-white transition-colors">
                  <FiX className="text-xl" />
                </button>
              </div>
              <div className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1">Name / Title</label>
                  <input type="text" className="w-full bg-[#0a0f1c] border border-gray-700 rounded-lg px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500" placeholder="Enter name..." />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1">Description</label>
                  <textarea rows={3} className="w-full bg-[#0a0f1c] border border-gray-700 rounded-lg px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500" placeholder="Enter description..."></textarea>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1">Status</label>
                  <select className="w-full bg-[#0a0f1c] border border-gray-700 rounded-lg px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500">
                    <option>Active</option>
                    <option>Pending</option>
                  </select>
                </div>
              </div>
              <div className="p-6 border-t border-gray-800 flex justify-end gap-3 bg-gray-900/50 rounded-b-2xl">
                <button onClick={() => setShowModal(false)} className="px-4 py-2 rounded-lg text-sm font-medium text-gray-400 hover:text-white hover:bg-gray-800 transition-colors">
                  Cancel
                </button>
                <button onClick={() => setShowModal(false)} className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg text-sm font-medium text-white transition-colors shadow-lg shadow-blue-500/20">
                  Save Record
                </button>
              </div>
            </div>
          </div>
        )}

      </main>
    </div>
  );
}