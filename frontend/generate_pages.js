const fs = require('fs');
const path = require('path');

const pagesToCreate = [
  { dir: 'analytics', title: 'Analytics' },
  { dir: 'emergency', title: 'Emergency Response' },
  { dir: 'pharmacy', title: 'Pharmacy Management' },
  { dir: 'laboratory', title: 'Laboratory' },
  { dir: 'inventory', title: 'Inventory Management' },
  { dir: 'ambulance', title: 'Ambulance Service' },
  { dir: 'icu-monitoring', title: 'ICU Monitoring' },
  { dir: 'billing', title: 'Billing System' },
  { dir: 'revenue', title: 'Revenue Analytics' },
  { dir: 'payroll', title: 'Payroll Management' },
  { dir: 'insurance', title: 'Insurance Claims' },
  { dir: 'notifications', title: 'Notifications Center' },
  { dir: 'video-consultation', title: 'Video Consultations' },
  { dir: 'ai-assistant', title: 'AI Assistant' },
  { dir: 'ai-analytics', title: 'AI Predictive Analytics' },
  { dir: 'reports', title: 'Reports' },
  { dir: 'logs', title: 'System Logs' },
  { dir: 'monitoring', title: 'System Monitoring' },
  { dir: 'security', title: 'Security Settings' },
  { dir: 'permissions', title: 'Role Permissions' },
  { dir: 'integrations', title: 'API Integrations' }
];

const template = `'use client';

import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import AdminSidebar from '@/components/AdminSidebar';
import AdminHeader from '@/components/AdminHeader';
import Loading from '@/components/Loading';
import { FiClock } from 'react-icons/fi';

export default function Page() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
    if (user && user.role !== 'admin') {
      router.push('/dashboard');
    }
  }, [user, authLoading, router]);

  if (authLoading) return <Loading />;
  if (!user || user.role !== 'admin') return null;

  return (
    <div className="flex min-h-screen bg-gray-50 dark:bg-[#0a0f1c] transition-colors">
      <AdminSidebar />
      <main className="w-full lg:ml-64 flex-1 transition-all duration-300 flex flex-col h-screen">
        <AdminHeader title="PAGE_TITLE" />
        <div className="flex-1 p-8 overflow-y-auto custom-scrollbar flex items-center justify-center">
          <div className="text-center p-8 bg-white dark:bg-[#111827] rounded-2xl shadow-xl max-w-md w-full border border-gray-100 dark:border-gray-800">
            <div className="w-20 h-20 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center mx-auto mb-6">
              <FiClock className="text-4xl text-blue-600 dark:text-blue-400" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">Coming Soon</h2>
            <p className="text-gray-500 dark:text-gray-400 mb-8 leading-relaxed">
              The <strong>PAGE_TITLE</strong> module is currently under development. This feature will be available in the next major update.
            </p>
            <button
              onClick={() => router.push('/admin/dashboard')}
              className="px-6 py-3 bg-gradient-to-r from-blue-500 to-indigo-600 text-white font-semibold rounded-xl shadow-lg hover:shadow-blue-500/30 hover:-translate-y-0.5 transition-all w-full"
            >
              Return to Dashboard
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
`;

pagesToCreate.forEach(page => {
  const dirPath = path.join(process.cwd(), 'app', 'admin', page.dir);
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
  
  const filePath = path.join(dirPath, 'page.tsx');
  const fileContent = template.replace(/PAGE_TITLE/g, page.title);
  
  // Overwrite existing or create new
  fs.writeFileSync(filePath, fileContent);
  console.log('Created:', filePath);
});
