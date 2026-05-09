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

export default function aiassistantPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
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
        <AdminHeader title="AI Assistant Queries" onSearch={(q) => setSearchQuery(q)} searchPlaceholder="Search ai assistant queries..." />
        <div className="flex-1 p-6 lg:p-8 overflow-y-auto custom-scrollbar">
          
          {/* Header Section */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
            <div>
              <h1 className="text-2xl font-bold text-white">AI Assistant Queries Overview</h1>
              <p className="text-sm text-gray-400 mt-1">Manage and monitor your ai assistant queries operations efficiently.</p>
            </div>
            <div className="flex items-center gap-3 w-full sm:w-auto">
              <button className="flex items-center justify-center gap-2 px-4 py-2 bg-[#111827] border border-gray-700 hover:border-gray-500 rounded-lg text-sm font-medium transition-all text-white w-full sm:w-auto">
                <FiDownload /> Export
              </button>
              
              <button 
                onClick={() => setShowModal(true)}
                className="flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-all shadow-lg shadow-blue-500/20 w-full sm:w-auto"
              >
                <FiPlus /> Add New
              </button>
              
            </div>
          </div>

          {/* Filters Area */}
          <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-6 bg-[#111827] p-4 rounded-xl border border-gray-800">
            <div className="flex items-center gap-4 w-full md:w-auto">
              <div className="relative flex-1 md:w-64">
                <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
                <input 
                  type="text" 
                  placeholder="Filter records..." 
                  className="w-full bg-[#0a0f1c] border border-gray-700 rounded-lg pl-10 pr-4 py-2 text-sm focus:outline-none focus:border-blue-500 transition-colors"
                />
              </div>
              <button className="p-2 border border-gray-700 rounded-lg hover:bg-gray-800 transition-colors">
                <FiFilter className="text-gray-400" />
              </button>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-sm text-gray-500">Showing 1 to 7 of 45 entries</span>
            </div>
          </div>

          {/* Table */}
          <div className="bg-[#111827] border border-gray-800 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-800/50 border-b border-gray-800 text-gray-400 text-sm">
                    <th className="px-6 py-4 font-medium">Query ID</th><th className="px-6 py-4 font-medium">User Type</th><th className="px-6 py-4 font-medium">Topic</th><th className="px-6 py-4 font-medium">Response Time</th><th className="px-6 py-4 font-medium">Status</th><th className="px-6 py-4 font-medium">Satisfaction</th>
                    <th className="px-6 py-4 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-800">
                  
                  <tr className="hover:bg-gray-800/30 transition-colors group">
                    <td className="px-6 py-4 text-sm font-medium text-gray-200">ID-1000</td><td className="px-6 py-4 text-sm text-gray-400">Sample Data</td><td className="px-6 py-4 text-sm text-gray-400">Sample Data</td><td className="px-6 py-4 text-sm text-gray-400">2026-05-01</td><td className="px-6 py-4"><span className="px-2.5 py-1 bg-green-500/10 text-green-400 border border-green-500/20 rounded-full text-xs font-medium">Active</span></td><td className="px-6 py-4 text-sm text-gray-400">Sample Data</td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button className="p-1.5 hover:bg-blue-500/10 text-gray-400 hover:text-blue-400 rounded-lg transition-colors">
                          <FiEdit2 />
                        </button>
                        <button className="p-1.5 hover:bg-red-500/10 text-gray-400 hover:text-red-400 rounded-lg transition-colors">
                          <FiTrash2 />
                        </button>
                      </div>
                    </td>
                  </tr>
                  <tr className="hover:bg-gray-800/30 transition-colors group">
                    <td className="px-6 py-4 text-sm font-medium text-gray-200">ID-1001</td><td className="px-6 py-4 text-sm text-gray-400">Sample Data</td><td className="px-6 py-4 text-sm text-gray-400">Sample Data</td><td className="px-6 py-4 text-sm text-gray-400">2026-05-02</td><td className="px-6 py-4"><span className="px-2.5 py-1 bg-orange-500/10 text-orange-400 border border-orange-500/20 rounded-full text-xs font-medium">Pending</span></td><td className="px-6 py-4 text-sm text-gray-400">Sample Data</td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button className="p-1.5 hover:bg-blue-500/10 text-gray-400 hover:text-blue-400 rounded-lg transition-colors">
                          <FiEdit2 />
                        </button>
                        <button className="p-1.5 hover:bg-red-500/10 text-gray-400 hover:text-red-400 rounded-lg transition-colors">
                          <FiTrash2 />
                        </button>
                      </div>
                    </td>
                  </tr>
                  <tr className="hover:bg-gray-800/30 transition-colors group">
                    <td className="px-6 py-4 text-sm font-medium text-gray-200">ID-1002</td><td className="px-6 py-4 text-sm text-gray-400">Sample Data</td><td className="px-6 py-4 text-sm text-gray-400">Sample Data</td><td className="px-6 py-4 text-sm text-gray-400">2026-05-03</td><td className="px-6 py-4"><span className="px-2.5 py-1 bg-blue-500/10 text-blue-400 border border-blue-500/20 rounded-full text-xs font-medium">Completed</span></td><td className="px-6 py-4 text-sm text-gray-400">Sample Data</td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button className="p-1.5 hover:bg-blue-500/10 text-gray-400 hover:text-blue-400 rounded-lg transition-colors">
                          <FiEdit2 />
                        </button>
                        <button className="p-1.5 hover:bg-red-500/10 text-gray-400 hover:text-red-400 rounded-lg transition-colors">
                          <FiTrash2 />
                        </button>
                      </div>
                    </td>
                  </tr>
                  <tr className="hover:bg-gray-800/30 transition-colors group">
                    <td className="px-6 py-4 text-sm font-medium text-gray-200">ID-1003</td><td className="px-6 py-4 text-sm text-gray-400">Sample Data</td><td className="px-6 py-4 text-sm text-gray-400">Sample Data</td><td className="px-6 py-4 text-sm text-gray-400">2026-05-04</td><td className="px-6 py-4"><span className="px-2.5 py-1 bg-green-500/10 text-green-400 border border-green-500/20 rounded-full text-xs font-medium">Active</span></td><td className="px-6 py-4 text-sm text-gray-400">Sample Data</td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button className="p-1.5 hover:bg-blue-500/10 text-gray-400 hover:text-blue-400 rounded-lg transition-colors">
                          <FiEdit2 />
                        </button>
                        <button className="p-1.5 hover:bg-red-500/10 text-gray-400 hover:text-red-400 rounded-lg transition-colors">
                          <FiTrash2 />
                        </button>
                      </div>
                    </td>
                  </tr>
                  <tr className="hover:bg-gray-800/30 transition-colors group">
                    <td className="px-6 py-4 text-sm font-medium text-gray-200">ID-1004</td><td className="px-6 py-4 text-sm text-gray-400">Sample Data</td><td className="px-6 py-4 text-sm text-gray-400">Sample Data</td><td className="px-6 py-4 text-sm text-gray-400">2026-05-05</td><td className="px-6 py-4"><span className="px-2.5 py-1 bg-orange-500/10 text-orange-400 border border-orange-500/20 rounded-full text-xs font-medium">Pending</span></td><td className="px-6 py-4 text-sm text-gray-400">Sample Data</td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button className="p-1.5 hover:bg-blue-500/10 text-gray-400 hover:text-blue-400 rounded-lg transition-colors">
                          <FiEdit2 />
                        </button>
                        <button className="p-1.5 hover:bg-red-500/10 text-gray-400 hover:text-red-400 rounded-lg transition-colors">
                          <FiTrash2 />
                        </button>
                      </div>
                    </td>
                  </tr>
                  <tr className="hover:bg-gray-800/30 transition-colors group">
                    <td className="px-6 py-4 text-sm font-medium text-gray-200">ID-1005</td><td className="px-6 py-4 text-sm text-gray-400">Sample Data</td><td className="px-6 py-4 text-sm text-gray-400">Sample Data</td><td className="px-6 py-4 text-sm text-gray-400">2026-05-06</td><td className="px-6 py-4"><span className="px-2.5 py-1 bg-blue-500/10 text-blue-400 border border-blue-500/20 rounded-full text-xs font-medium">Completed</span></td><td className="px-6 py-4 text-sm text-gray-400">Sample Data</td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button className="p-1.5 hover:bg-blue-500/10 text-gray-400 hover:text-blue-400 rounded-lg transition-colors">
                          <FiEdit2 />
                        </button>
                        <button className="p-1.5 hover:bg-red-500/10 text-gray-400 hover:text-red-400 rounded-lg transition-colors">
                          <FiTrash2 />
                        </button>
                      </div>
                    </td>
                  </tr>
                  <tr className="hover:bg-gray-800/30 transition-colors group">
                    <td className="px-6 py-4 text-sm font-medium text-gray-200">ID-1006</td><td className="px-6 py-4 text-sm text-gray-400">Sample Data</td><td className="px-6 py-4 text-sm text-gray-400">Sample Data</td><td className="px-6 py-4 text-sm text-gray-400">2026-05-07</td><td className="px-6 py-4"><span className="px-2.5 py-1 bg-green-500/10 text-green-400 border border-green-500/20 rounded-full text-xs font-medium">Active</span></td><td className="px-6 py-4 text-sm text-gray-400">Sample Data</td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button className="p-1.5 hover:bg-blue-500/10 text-gray-400 hover:text-blue-400 rounded-lg transition-colors">
                          <FiEdit2 />
                        </button>
                        <button className="p-1.5 hover:bg-red-500/10 text-gray-400 hover:text-red-400 rounded-lg transition-colors">
                          <FiTrash2 />
                        </button>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            {/* Pagination */}
            <div className="px-6 py-4 border-t border-gray-800 flex items-center justify-between">
              <button className="px-3 py-1.5 text-sm border border-gray-700 rounded-lg hover:bg-gray-800 disabled:opacity-50">Previous</button>
              <div className="flex items-center gap-1">
                <button className="w-8 h-8 flex items-center justify-center rounded-lg bg-blue-600 text-white text-sm">1</button>
                <button className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-800 text-gray-400 text-sm">2</button>
                <button className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-800 text-gray-400 text-sm">3</button>
              </div>
              <button className="px-3 py-1.5 text-sm border border-gray-700 rounded-lg hover:bg-gray-800">Next</button>
            </div>
          </div>

        </div>

        {/* Create/Edit Modal */}
        {showModal && (
          <div className="fixed inset-0 bg-[#0a0f1c]/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-[#111827] border border-gray-800 rounded-2xl w-full max-w-lg shadow-2xl">
              <div className="flex justify-between items-center p-6 border-b border-gray-800">
                <h2 className="text-xl font-bold text-white">Add New AI Assistant Queries</h2>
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