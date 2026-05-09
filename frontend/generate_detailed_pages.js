const fs = require('fs');
const path = require('path');

const generateDetailedPage = (pageName, title, type, options) => {
  const getMockData = (colName, rowIdx) => {
    colName = colName.toLowerCase();
    const names = ['John Doe', 'Sarah Smith', 'Michael Johnson', 'Emily Davis', 'Robert Wilson', 'Emma Brown', 'James Taylor'];
    const doctors = ['Dr. Smith', 'Dr. Adams', 'Dr. Lee', 'Dr. Patel', 'Dr. Garcia'];
    const meds = ['Paracetamol 500mg', 'Amoxicillin', 'Ibuprofen', 'Omeprazole', 'Lisinopril'];
    const depts = ['Cardiology', 'Neurology', 'Orthopedics', 'Pediatrics', 'General'];
    
    if (colName.includes('patient') || colName.includes('name') && !colName.includes('medicine') && !colName.includes('item') && !colName.includes('test')) {
      return names[rowIdx % names.length];
    }
    if (colName.includes('doctor') || colName.includes('provider')) return doctors[rowIdx % doctors.length];
    if (colName.includes('medicine') || colName.includes('item name')) return meds[rowIdx % meds.length];
    if (colName.includes('category') || colName.includes('department')) return depts[rowIdx % depts.length];
    if (colName.includes('amount') || colName.includes('revenue') || colName.includes('salary')) return '$' + (Math.random() * 500 + 50).toFixed(2);
    if (colName.includes('date') || colName.includes('time')) return '2026-05-' + (rowIdx + 1).toString().padStart(2, '0');
    if (colName.includes('location')) return 'Ward ' + (rowIdx + 1) + 'A';
    if (colName.includes('priority')) return ['High', 'Medium', 'Low'][rowIdx % 3];
    if (colName.includes('stock') || colName.includes('quantity')) return Math.floor(Math.random() * 500) + 10;
    if (colName.includes('heart rate')) return (Math.floor(Math.random() * 30) + 70) + ' bpm';
    return 'Sample Data';
  };

  let content = `'use client';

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

export default function ${pageName.replace(/[^a-zA-Z]/g, '')}Page() {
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
        <AdminHeader title="${title}" onSearch={(q) => setSearchQuery(q)} searchPlaceholder="Search ${title.toLowerCase()}..." />
        <div className="flex-1 p-6 lg:p-8 overflow-y-auto custom-scrollbar">
          
          {/* Header Section */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
            <div>
              <h1 className="text-2xl font-bold text-white">${title} Overview</h1>
              <p className="text-sm text-gray-400 mt-1">Manage and monitor your ${title.toLowerCase()} operations efficiently.</p>
            </div>
            <div className="flex items-center gap-3 w-full sm:w-auto">
              <button className="flex items-center justify-center gap-2 px-4 py-2 bg-[#111827] border border-gray-700 hover:border-gray-500 rounded-lg text-sm font-medium transition-all text-white w-full sm:w-auto">
                <FiDownload /> Export
              </button>
              ${type !== 'settings' ? `
              <button 
                onClick={() => setShowModal(true)}
                className="flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-all shadow-lg shadow-blue-500/20 w-full sm:w-auto"
              >
                <FiPlus /> Add New
              </button>
              ` : ''}
            </div>
          </div>
`;

  if (type === 'dashboard') {
    content += `
          {/* Stats Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            ${options.stats.map((stat, i) => `
            <div className="bg-[#111827] border border-gray-800 rounded-xl p-6 relative overflow-hidden group hover:border-blue-500/50 transition-colors">
              <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                <FiActivity className="text-6xl text-blue-500" />
              </div>
              <div className="flex justify-between items-start mb-4">
                <div className="w-12 h-12 rounded-lg bg-blue-500/10 flex items-center justify-center border border-blue-500/20">
                  <FiActivity className="text-xl text-blue-400" />
                </div>
                <span className="flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full ${stat.trend > 0 ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'}">
                  ${stat.trend > 0 ? '<FiTrendingUp />' : '<FiTrendingDown />'} ${Math.abs(stat.trend)}%
                </span>
              </div>
              <div>
                <h3 className="text-gray-400 text-sm font-medium">${stat.label}</h3>
                <p className="text-2xl font-bold text-white mt-1">${stat.value}</p>
              </div>
            </div>`).join('')}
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
                ${[40, 70, 45, 90, 65, 85, 55, 75, 50, 80, 60, 95].map(h => `
                <div className="w-full bg-blue-500/20 hover:bg-blue-500/40 rounded-t-sm transition-all relative group" style={{ height: '${h}%' }}>
                  <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-gray-800 text-white text-xs py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">${h * 10}</div>
                </div>`).join('')}
              </div>
              <div className="flex justify-between mt-2 text-xs text-gray-500">
                <span>Jan</span><span>Feb</span><span>Mar</span><span>Apr</span><span>May</span><span>Jun</span>
                <span>Jul</span><span>Aug</span><span>Sep</span><span>Oct</span><span>Nov</span><span>Dec</span>
              </div>
            </div>

            <div className="bg-[#111827] border border-gray-800 rounded-xl p-6 flex flex-col">
              <h3 className="text-lg font-bold text-white mb-6">Recent Activities</h3>
              <div className="space-y-6 flex-1 overflow-y-auto pr-2 custom-scrollbar">
                ${[1, 2, 3, 4, 5].map(i => `
                <div className="flex gap-4">
                  <div className="w-10 h-10 rounded-full bg-gray-800 border border-gray-700 flex items-center justify-center shrink-0">
                    <FiActivity className="text-gray-400" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-200">System updated successfully</p>
                    <p className="text-xs text-gray-500 mt-1">${i} hour${i > 1 ? 's' : ''} ago</p>
                  </div>
                </div>`).join('')}
              </div>
            </div>
          </div>
`;
  } else if (type === 'table') {
    content += `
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
                    ${options.columns.map(col => `<th className="px-6 py-4 font-medium">${col}</th>`).join('')}
                    <th className="px-6 py-4 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-800">
                  ${[0, 1, 2, 3, 4, 5, 6].map(row => `
                  <tr className="hover:bg-gray-800/30 transition-colors group">
                    ${options.columns.map((col, idx) => {
                      if (idx === 0) return `<td className="px-6 py-4 text-sm font-medium text-gray-200">ID-${1000 + row}</td>`;
                      if (col.toLowerCase().includes('status')) {
                        const states = ['Active', 'Pending', 'Completed'];
                        const state = states[row % 3];
                        const color = state === 'Active' ? 'green' : state === 'Pending' ? 'orange' : 'blue';
                        return '<td className="px-6 py-4"><span className="px-2.5 py-1 bg-' + color + '-500/10 text-' + color + '-400 border border-' + color + '-500/20 rounded-full text-xs font-medium">' + state + '</span></td>';
                      }
                      return `<td className="px-6 py-4 text-sm text-gray-400">${getMockData(col, row)}</td>`;
                    }).join('')}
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
                  </tr>`).join('')}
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
`;
  } else if (type === 'settings') {
    content += `
          <div className="flex flex-col md:flex-row gap-8">
            <div className="w-full md:w-64 shrink-0">
              <div className="bg-[#111827] border border-gray-800 rounded-xl overflow-hidden">
                ${['General', 'Security', 'Notifications', 'Advanced'].map((tab, i) => `
                <button className={\`w-full text-left px-4 py-3 text-sm font-medium border-l-2 \${${i === 0} ? 'border-blue-500 bg-blue-500/5 text-blue-400' : 'border-transparent text-gray-400 hover:bg-gray-800 hover:text-gray-200'} transition-all\`}>
                  ${tab} Settings
                </button>`).join('')}
              </div>
            </div>
            <div className="flex-1 space-y-6">
              <div className="bg-[#111827] border border-gray-800 rounded-xl p-6">
                <h3 className="text-lg font-bold text-white mb-6">Configuration Options</h3>
                <div className="space-y-6">
                  ${[1, 2, 3].map(i => `
                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">Setting Option ${i}</label>
                    <input type="text" defaultValue="Current Value" className="w-full bg-[#0a0f1c] border border-gray-700 rounded-lg px-4 py-2.5 text-sm text-gray-200 focus:outline-none focus:border-blue-500 transition-colors" />
                    <p className="text-xs text-gray-500 mt-1">Brief description of what this setting does.</p>
                  </div>`).join('')}
                  <div className="pt-4 flex justify-end gap-3">
                    <button className="px-4 py-2 border border-gray-700 rounded-lg text-sm font-medium hover:bg-gray-800 transition-colors">Cancel</button>
                    <button className="px-4 py-2 bg-blue-600 rounded-lg text-sm font-medium text-white hover:bg-blue-700 transition-colors shadow-lg shadow-blue-500/20">Save Changes</button>
                  </div>
                </div>
              </div>
            </div>
          </div>
`;
  }

  // Add the Modal
  content += `
        </div>

        {/* Create/Edit Modal */}
        {showModal && (
          <div className="fixed inset-0 bg-[#0a0f1c]/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-[#111827] border border-gray-800 rounded-2xl w-full max-w-lg shadow-2xl">
              <div className="flex justify-between items-center p-6 border-b border-gray-800">
                <h2 className="text-xl font-bold text-white">Add New ${title}</h2>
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
}`;
  return content;
};

const pages = [
  { dir: 'analytics', title: 'Analytics', type: 'dashboard', options: { stats: [
    { label: 'Total Visits', value: '124,563', trend: 12.5 },
    { label: 'Bounce Rate', value: '34.2%', trend: -2.4 },
    { label: 'Avg Session', value: '4m 32s', trend: 5.1 },
    { label: 'Active Users', value: '1,245', trend: 8.4 }
  ]}},
  { dir: 'revenue', title: 'Revenue Analytics', type: 'dashboard', options: { stats: [
    { label: 'Total Revenue', value: '$845,230', trend: 15.2 },
    { label: 'Avg Transaction', value: '$124.50', trend: 3.1 },
    { label: 'Pending Payments', value: '$45,200', trend: -5.4 },
    { label: 'Refunds', value: '$2,100', trend: -1.2 }
  ]}},
  { dir: 'ai-analytics', title: 'AI Predictive Analytics', type: 'dashboard', options: { stats: [
    { label: 'Accuracy Rate', value: '98.5%', trend: 1.2 },
    { label: 'Predictions Made', value: '45,231', trend: 24.5 },
    { label: 'Anomalies Detected', value: '142', trend: -12.4 },
    { label: 'Model Uptime', value: '99.9%', trend: 0.1 }
  ]}},
  { dir: 'monitoring', title: 'System Monitoring', type: 'dashboard', options: { stats: [
    { label: 'Server Load', value: '42%', trend: -5.2 },
    { label: 'Response Time', value: '124ms', trend: -12.4 },
    { label: 'Active Connections', value: '3,421', trend: 15.4 },
    { label: 'Error Rate', value: '0.04%', trend: -0.01 }
  ]}},
  
  // Tables
  { dir: 'emergency', title: 'Emergency Response', type: 'table', options: { columns: ['Emergency ID', 'Patient Name', 'Location', 'Priority', 'Status', 'Assigned Unit'] } },
  { dir: 'pharmacy', title: 'Pharmacy Management', type: 'table', options: { columns: ['Item Code', 'Medicine Name', 'Category', 'Stock Level', 'Status', 'Expiry Date'] } },
  { dir: 'laboratory', title: 'Laboratory', type: 'table', options: { columns: ['Test ID', 'Patient Name', 'Test Type', 'Date Requested', 'Status', 'Result'] } },
  { dir: 'inventory', title: 'Inventory Management', type: 'table', options: { columns: ['Item ID', 'Item Name', 'Category', 'Quantity', 'Status', 'Location'] } },
  { dir: 'ambulance', title: 'Ambulance Service', type: 'table', options: { columns: ['Vehicle ID', 'Driver Name', 'Current Location', 'Availability', 'Status', 'Last Service'] } },
  { dir: 'icu-monitoring', title: 'ICU Monitoring', type: 'table', options: { columns: ['Bed ID', 'Patient Name', 'Condition', 'Heart Rate', 'Status', 'Attending Doctor'] } },
  { dir: 'billing', title: 'Billing System', type: 'table', options: { columns: ['Invoice ID', 'Patient Name', 'Date', 'Amount', 'Status', 'Payment Method'] } },
  { dir: 'payroll', title: 'Payroll Management', type: 'table', options: { columns: ['Employee ID', 'Name', 'Department', 'Base Salary', 'Status', 'Payment Date'] } },
  { dir: 'insurance', title: 'Insurance Claims', type: 'table', options: { columns: ['Claim ID', 'Patient Name', 'Provider', 'Amount', 'Status', 'Submission Date'] } },
  { dir: 'notifications', title: 'Notifications Center', type: 'table', options: { columns: ['Notification ID', 'Title', 'Recipient', 'Type', 'Status', 'Sent Date'] } },
  { dir: 'logs', title: 'System Logs', type: 'table', options: { columns: ['Log ID', 'Timestamp', 'Level', 'Component', 'Status', 'Message'] } },
  { dir: 'video-consultation', title: 'Video Consultations', type: 'table', options: { columns: ['Session ID', 'Doctor', 'Patient', 'Scheduled Time', 'Status', 'Duration'] } },
  { dir: 'ai-assistant', title: 'AI Assistant Queries', type: 'table', options: { columns: ['Query ID', 'User Type', 'Topic', 'Response Time', 'Status', 'Satisfaction'] } },

  // Settings
  { dir: 'security', title: 'Security Settings', type: 'settings', options: {} },
  { dir: 'permissions', title: 'Role Permissions', type: 'settings', options: {} },
  { dir: 'integrations', title: 'API Integrations', type: 'settings', options: {} }
];

pages.forEach(page => {
  const dirPath = path.join(process.cwd(), 'app', 'admin', page.dir);
  if (!fs.existsSync(dirPath)) fs.mkdirSync(dirPath, { recursive: true });
  const filePath = path.join(dirPath, 'page.tsx');
  fs.writeFileSync(filePath, generateDetailedPage(page.dir, page.title, page.type, page.options));
  console.log('Created realistic page:', filePath);
});
