'use client';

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
        <AdminHeader title="Reports" />
        <div className="flex-1 p-8 overflow-y-auto custom-scrollbar flex items-center justify-center">
          <div className="text-center p-8 bg-white dark:bg-[#111827] rounded-2xl shadow-xl max-w-md w-full border border-gray-100 dark:border-gray-800">
            <div className="w-20 h-20 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center mx-auto mb-6">
              <FiClock className="text-4xl text-blue-600 dark:text-blue-400" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">Coming Soon</h2>
            <p className="text-gray-500 dark:text-gray-400 mb-8 leading-relaxed">
              The <strong>Reports</strong> module is currently under development. This feature will be available in the next major update.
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
