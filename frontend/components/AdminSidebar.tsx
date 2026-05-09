'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { 
  FiHome, 
  FiUser, 
  FiCalendar, 
  FiFileText, 
  FiUsers, 
  FiSettings,
  FiLogOut,
  FiMessageCircle,
  FiShoppingBag,
  FiDollarSign,
  FiX,
  FiMenu,
  FiBriefcase,
  FiLayers,
  FiHelpCircle,
  FiFlag,
  FiPackage,
  FiBook,
  FiMail,
  FiBarChart2,
  FiAlertCircle,
  FiHeart,
  FiActivity,
  FiTruck,
  FiMonitor,
  FiCreditCard,
  FiTrendingUp,
  FiPieChart,
  FiShield,
  FiBell,
  FiVideo,
  FiCpu,
  FiList,
  FiKey,
  FiLink
} from 'react-icons/fi';
import { useState, useEffect } from 'react';

interface AdminSidebarProps {
  activeSection?: string;
  onSectionChange?: (section: string) => void;
}

const AdminSidebar = ({ activeSection, onSectionChange }: AdminSidebarProps) => {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const { t } = useLanguage();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const mainMenu = [
    { href: '/admin/dashboard', label: 'Overview', icon: FiHome },
    { href: '/admin/analytics', label: 'Analytics', icon: FiBarChart2 },
    { href: '/admin/patients', label: 'Patients', icon: FiUsers },
    { href: '/admin/appointments', label: 'Appointments', icon: FiCalendar },
    { href: '/admin/emergency', label: 'Emergency', icon: FiAlertCircle },
    { href: '/admin/doctors', label: 'Doctors', icon: FiUser },
    { href: '/admin/employees', label: 'Employees', icon: FiBriefcase },
    { href: '/admin/departments', label: 'Departments', icon: FiLayers },
    { href: '/admin/jobs', label: 'Jobs', icon: FiBriefcase },
    { href: '/admin/applications', label: 'Applications', icon: FiFileText },
  ];

  const hospitalMenu = [
    { href: '/admin/pharmacy', label: 'Pharmacy', icon: FiHeart },
    { href: '/admin/laboratory', label: 'Laboratory', icon: FiActivity },
    { href: '/admin/inventory', label: 'Inventory', icon: FiPackage },
    { href: '/admin/products', label: 'Product & Stock', icon: FiPackage },
    { href: '/admin/ambulance', label: 'Ambulance', icon: FiTruck },
    { href: '/admin/icu-monitoring', label: 'ICU Monitoring', icon: FiMonitor },
    { href: '/admin/prescriptions', label: 'Prescriptions', icon: FiFileText },
  ];

  const financeMenu = [
    { href: '/admin/billing', label: 'Billing', icon: FiCreditCard },
    { href: '/admin/payments', label: 'Payments', icon: FiDollarSign },
    { href: '/admin/revenue', label: 'Revenue', icon: FiTrendingUp },
    { href: '/admin/payroll', label: 'Payroll', icon: FiPieChart },
    { href: '/admin/insurance', label: 'Insurance', icon: FiShield },
  ];

  const communicationMenu = [
    { href: '/admin/chats', label: 'Chats', icon: FiMessageCircle },
    { href: '/admin/messages', label: 'Messages', icon: FiMail },
    { href: '/admin/notifications', label: 'Notifications', icon: FiBell },
    { href: '/admin/video-consultation', label: 'Video Consultation', icon: FiVideo },
    { href: '/admin/ads', label: 'Ad Management', icon: FiShoppingBag },
    { href: '/admin/blogs', label: 'Blog Approval', icon: FiBook },
  ];

  const aiReportsMenu = [
    { href: '/admin/ai-assistant', label: 'AI Assistant', icon: FiCpu },
    { href: '/admin/ai-analytics', label: 'AI Analytics', icon: FiBarChart2 },
    { href: '/admin/reports', label: 'Reports', icon: FiFlag },
    { href: '/admin/logs', label: 'Logs', icon: FiList },
    { href: '/admin/monitoring', label: 'Monitoring', icon: FiActivity },
  ];

  const settingsMenu = [
    { href: '/admin/security', label: 'Security', icon: FiShield },
    { href: '/admin/permissions', label: 'Permissions', icon: FiKey },
    { href: '/admin/integrations', label: 'Integrations', icon: FiLink },
    { href: '/admin/help', label: 'Help Center', icon: FiHelpCircle },
    { href: '/admin/settings', label: 'Settings', icon: FiSettings },
  ];

  const menuSections = [
    { title: 'MAIN MENU', items: mainMenu },
    { title: 'HOSPITAL', items: hospitalMenu },
    { title: 'FINANCE', items: financeMenu },
    { title: 'COMMUNICATION', items: communicationMenu },
    { title: 'AI & REPORTS', items: aiReportsMenu },
    { title: 'SETTINGS', items: settingsMenu },
  ];

  const getInitials = (name: string) => {
    return name
      ?.split(' ')
      ?.map((n: string) => n[0])
      ?.join('')
      ?.toUpperCase()
      ?.slice(0, 2) || 'A';
  };

  // Close mobile menu when route changes
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  return (
    <>
      {/* Mobile Menu Button */}
      <button
        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-[#111827] text-gray-200 rounded-xl shadow-lg border border-[#1f2937]"
      >
        {mobileMenuOpen ? <FiX className="text-xl" /> : <FiMenu className="text-xl" />}
      </button>

      {/* Mobile Overlay */}
      {mobileMenuOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-[#0a0f1c]/80 backdrop-blur-sm z-40"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      <div className={`
        ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        fixed left-0 top-0 h-full w-64 bg-[#0a0f1c] shadow-[4px_0_24px_rgba(0,0,0,0.5)] z-40 lg:z-10 border-r border-[#1f2937] transition-transform duration-300 flex flex-col
      `}>
      {/* Logo Section */}
      <div className="p-5 border-b border-[#1f2937]">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
              <span className="text-white font-bold text-xl">M</span>
            </div>
            <div>
              <h1 className="text-xl font-bold text-white tracking-wide">MediWise</h1>
              <p className="text-[10px] text-gray-400 font-medium uppercase tracking-widest">Healthcare</p>
            </div>
          </div>
          {/* Close Button - Mobile only */}
          <button
            onClick={() => setMobileMenuOpen(false)}
            className="lg:hidden p-2 hover:bg-[#111827] rounded-lg transition-colors"
          >
            <FiX className="text-xl text-gray-400" />
          </button>
        </div>
      </div>

      {/* Navigation Sections */}
      <nav className="py-4 space-y-6 flex-1 overflow-y-auto custom-scrollbar">
        {menuSections.map((section) => (
          <div key={section.title}>
            <h3 className="text-[10px] font-bold text-gray-500 uppercase tracking-[0.2em] mb-3 px-6">
              {section.title}
            </h3>
            <div className="space-y-1 px-3">
              {section.items.map((item) => {
                const Icon = item.icon;
                // Use activeSection if provided, otherwise use pathname
                const isActive = activeSection 
                  ? activeSection === item.href 
                  : (pathname === item.href || pathname?.startsWith(item.href + '/') || pathname?.includes(item.href));
                
                const handleClick = (e: React.MouseEvent) => {
                  // Only use onSectionChange for pages that are rendered in dashboard
                  const dashboardPages = [
                    '/admin/dashboard',
                    '/admin/users',
                    '/admin/doctors',
                    '/admin/appointments',
                    '/admin/chats',
                    '/admin/prescriptions',
                    '/admin/ads'
                  ];
                  
                  if (onSectionChange && dashboardPages.includes(item.href)) {
                    e.preventDefault();
                    onSectionChange(item.href);
                  }
                };

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={handleClick}
                    className={`group flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all relative overflow-hidden ${
                      isActive
                        ? 'bg-blue-600/10 text-blue-400 font-semibold'
                        : 'text-gray-400 hover:bg-[#111827] hover:text-gray-200 font-medium'
                    }`}
                  >
                    {isActive && (
                      <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-1/2 bg-blue-500 rounded-r-full shadow-[0_0_8px_#3b82f6]"></div>
                    )}
                    <Icon className={`text-[18px] transition-transform duration-200 ${isActive ? 'scale-110' : 'group-hover:scale-110 group-hover:text-gray-300'}`} />
                    <span className="text-sm">{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Bottom Profile Section */}
      <div className="p-4 border-t border-[#1f2937] bg-[#0a0f1c] shrink-0">
        <div className="mb-3 px-2">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-white text-sm font-bold shadow-md shadow-blue-600/20">
              {getInitials(user?.name || 'Admin')}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-white truncate">{user?.name || 'Admin User'}</p>
              <p className="text-[11px] text-gray-400 uppercase tracking-wider">Super Admin</p>
            </div>
          </div>
        </div>
        <button
          onClick={logout}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-colors text-sm font-semibold border border-transparent hover:border-red-500/20"
        >
          <FiLogOut className="text-[18px]" />
          <span>Logout System</span>
        </button>
      </div>
      </div>
    </>
  );
};

export default AdminSidebar;
