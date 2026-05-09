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

export default function aianalyticsPage() {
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
        <AdminHeader title="AI Predictive Analytics" onSearch={(q) => setSearchQuery(q)} searchPlaceholder="Search ai predictive analytics..." />
        <div className="flex-1 p-6 lg:p-8 overflow-y-auto custom-scrollbar">
          
          {/* Header Section */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
            <div>
              <h1 className="text-2xl font-bold text-white">AI Predictive Analytics Overview</h1>
              <p className="text-sm text-gray-400 mt-1">Manage and monitor your ai predictive analytics operations efficiently.</p>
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

          {/* Stats Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            
            <div className="bg-[#111827] border border-gray-800 rounded-xl p-6 relative overflow-hidden group hover:border-blue-500/50 transition-colors">
              <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                <FiActivity className="text-6xl text-blue-500" />
              </div>
              <div className="flex justify-between items-start mb-4">
                <div className="w-12 h-12 rounded-lg bg-blue-500/10 flex items-center justify-center border border-blue-500/20">
                  <FiActivity className="text-xl text-blue-400" />
                </div>
                <span className="flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full bg-green-500/10 text-green-400">
                  <FiTrendingUp /> 1.2%
                </span>
              </div>
              <div>
                <h3 className="text-gray-400 text-sm font-medium">Accuracy Rate</h3>
                <p className="text-2xl font-bold text-white mt-1">98.5%</p>
              </div>
            </div>
            <div className="bg-[#111827] border border-gray-800 rounded-xl p-6 relative overflow-hidden group hover:border-blue-500/50 transition-colors">
              <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                <FiActivity className="text-6xl text-blue-500" />
              </div>
              <div className="flex justify-between items-start mb-4">
                <div className="w-12 h-12 rounded-lg bg-blue-500/10 flex items-center justify-center border border-blue-500/20">
                  <FiActivity className="text-xl text-blue-400" />
                </div>
                <span className="flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full bg-green-500/10 text-green-400">
                  <FiTrendingUp /> 24.5%
                </span>
              </div>
              <div>
                <h3 className="text-gray-400 text-sm font-medium">Predictions Made</h3>
                <p className="text-2xl font-bold text-white mt-1">45,231</p>
              </div>
            </div>
            <div className="bg-[#111827] border border-gray-800 rounded-xl p-6 relative overflow-hidden group hover:border-blue-500/50 transition-colors">
              <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                <FiActivity className="text-6xl text-blue-500" />
              </div>
              <div className="flex justify-between items-start mb-4">
                <div className="w-12 h-12 rounded-lg bg-blue-500/10 flex items-center justify-center border border-blue-500/20">
                  <FiActivity className="text-xl text-blue-400" />
                </div>
                <span className="flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full bg-red-500/10 text-red-400">
                  <FiTrendingDown /> 12.4%
                </span>
              </div>
              <div>
                <h3 className="text-gray-400 text-sm font-medium">Anomalies Detected</h3>
                <p className="text-2xl font-bold text-white mt-1">142</p>
              </div>
            </div>
            <div className="bg-[#111827] border border-gray-800 rounded-xl p-6 relative overflow-hidden group hover:border-blue-500/50 transition-colors">
              <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                <FiActivity className="text-6xl text-blue-500" />
              </div>
              <div className="flex justify-between items-start mb-4">
                <div className="w-12 h-12 rounded-lg bg-blue-500/10 flex items-center justify-center border border-blue-500/20">
                  <FiActivity className="text-xl text-blue-400" />
                </div>
                <span className="flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full bg-green-500/10 text-green-400">
                  <FiTrendingUp /> 0.1%
                </span>
              </div>
              <div>
                <h3 className="text-gray-400 text-sm font-medium">Model Uptime</h3>
                <p className="text-2xl font-bold text-white mt-1">99.9%</p>
              </div>
            </div>
          </div>

          {/* Chart & Table Area */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-[#111827] border border-gray-800 rounded-xl p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-bold text-white">Performance Overview</h3>
                <select className="bg-[#0a0f1c] border border-gray-700 text-sm rounded-lg px-3 py-1.5 focus:outline-none focus:border-blue-500">
                  <option>This Week</option>
                  <option>This Month</option>
                  <option>This Year</option>
                </select>
              </div>
              <div className="h-64 flex items-end justify-between gap-2 border-b border-l border-gray-700 pb-2 pl-2">
                
                <div className="w-full bg-blue-500/20 hover:bg-blue-500/40 rounded-t-sm transition-all relative group" style={{ height: '40%' }}>
                  <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-gray-800 text-white text-xs py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">400</div>
                </div>
                <div className="w-full bg-blue-500/20 hover:bg-blue-500/40 rounded-t-sm transition-all relative group" style={{ height: '70%' }}>
                  <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-gray-800 text-white text-xs py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">700</div>
                </div>
                <div className="w-full bg-blue-500/20 hover:bg-blue-500/40 rounded-t-sm transition-all relative group" style={{ height: '45%' }}>
                  <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-gray-800 text-white text-xs py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">450</div>
                </div>
                <div className="w-full bg-blue-500/20 hover:bg-blue-500/40 rounded-t-sm transition-all relative group" style={{ height: '90%' }}>
                  <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-gray-800 text-white text-xs py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">900</div>
                </div>
                <div className="w-full bg-blue-500/20 hover:bg-blue-500/40 rounded-t-sm transition-all relative group" style={{ height: '65%' }}>
                  <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-gray-800 text-white text-xs py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">650</div>
                </div>
                <div className="w-full bg-blue-500/20 hover:bg-blue-500/40 rounded-t-sm transition-all relative group" style={{ height: '85%' }}>
                  <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-gray-800 text-white text-xs py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">850</div>
                </div>
                <div className="w-full bg-blue-500/20 hover:bg-blue-500/40 rounded-t-sm transition-all relative group" style={{ height: '55%' }}>
                  <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-gray-800 text-white text-xs py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">550</div>
                </div>
                <div className="w-full bg-blue-500/20 hover:bg-blue-500/40 rounded-t-sm transition-all relative group" style={{ height: '75%' }}>
                  <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-gray-800 text-white text-xs py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">750</div>
                </div>
                <div className="w-full bg-blue-500/20 hover:bg-blue-500/40 rounded-t-sm transition-all relative group" style={{ height: '50%' }}>
                  <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-gray-800 text-white text-xs py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">500</div>
                </div>
                <div className="w-full bg-blue-500/20 hover:bg-blue-500/40 rounded-t-sm transition-all relative group" style={{ height: '80%' }}>
                  <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-gray-800 text-white text-xs py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">800</div>
                </div>
                <div className="w-full bg-blue-500/20 hover:bg-blue-500/40 rounded-t-sm transition-all relative group" style={{ height: '60%' }}>
                  <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-gray-800 text-white text-xs py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">600</div>
                </div>
                <div className="w-full bg-blue-500/20 hover:bg-blue-500/40 rounded-t-sm transition-all relative group" style={{ height: '95%' }}>
                  <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-gray-800 text-white text-xs py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">950</div>
                </div>
              </div>
              <div className="flex justify-between mt-2 text-xs text-gray-500">
                <span>Jan</span><span>Feb</span><span>Mar</span><span>Apr</span><span>May</span><span>Jun</span>
                <span>Jul</span><span>Aug</span><span>Sep</span><span>Oct</span><span>Nov</span><span>Dec</span>
              </div>
            </div>

            <div className="bg-[#111827] border border-gray-800 rounded-xl p-6 flex flex-col">
              <h3 className="text-lg font-bold text-white mb-6">Recent Activities</h3>
              <div className="space-y-6 flex-1 overflow-y-auto pr-2 custom-scrollbar">
                
                <div className="flex gap-4">
                  <div className="w-10 h-10 rounded-full bg-gray-800 border border-gray-700 flex items-center justify-center shrink-0">
                    <FiActivity className="text-gray-400" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-200">System updated successfully</p>
                    <p className="text-xs text-gray-500 mt-1">1 hour ago</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="w-10 h-10 rounded-full bg-gray-800 border border-gray-700 flex items-center justify-center shrink-0">
                    <FiActivity className="text-gray-400" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-200">System updated successfully</p>
                    <p className="text-xs text-gray-500 mt-1">2 hours ago</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="w-10 h-10 rounded-full bg-gray-800 border border-gray-700 flex items-center justify-center shrink-0">
                    <FiActivity className="text-gray-400" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-200">System updated successfully</p>
                    <p className="text-xs text-gray-500 mt-1">3 hours ago</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="w-10 h-10 rounded-full bg-gray-800 border border-gray-700 flex items-center justify-center shrink-0">
                    <FiActivity className="text-gray-400" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-200">System updated successfully</p>
                    <p className="text-xs text-gray-500 mt-1">4 hours ago</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="w-10 h-10 rounded-full bg-gray-800 border border-gray-700 flex items-center justify-center shrink-0">
                    <FiActivity className="text-gray-400" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-200">System updated successfully</p>
                    <p className="text-xs text-gray-500 mt-1">5 hours ago</p>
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
                <h2 className="text-xl font-bold text-white">Add New AI Predictive Analytics</h2>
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