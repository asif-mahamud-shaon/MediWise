'use client';

import { useState, useEffect, useRef } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useNotification } from '@/context/NotificationContext';
import { useTheme } from '@/context/ThemeContext';
import { useLanguage } from '@/context/LanguageContext';
import { useRouter } from 'next/navigation';
import { 
  FiSearch, 
  FiBell, 
  FiSettings, 
  FiCalendar, 
  FiChevronDown,
  FiPlus,
  FiFilter,
  FiFlag,
  FiX,
  FiMoon,
  FiSun,
  FiVolume2,
  FiVolumeX,
  FiGlobe,
  FiChevronLeft,
  FiChevronRight,
  FiMenu,
  FiMaximize
} from 'react-icons/fi';

interface AdminHeaderProps {
  title: string;
  backButton?: boolean;
  onBack?: () => void;
  searchPlaceholder?: string;
  onSearch?: (query: string) => void;
  actionButton?: {
    label: string;
    onClick: () => void;
    icon?: React.ReactNode;
  };
  filterButton?: {
    onClick: () => void;
  };
  onQuickAdd?: {
    onAddUser?: () => void;
    onAddDoctor?: () => void;
    onAddAppointment?: () => void;
    onAddAdvertisement?: () => void;
  };
  stats?: any;
}

const AdminHeader = ({
  title,
  backButton = false,
  onBack,
  searchPlaceholder = 'Search for anything here...',
  onSearch,
  actionButton,
  filterButton,
  onQuickAdd,
  stats,
}: AdminHeaderProps) => {
  const { user, logout } = useAuth();
  const { showNotification } = useNotification();
  const { theme, toggleTheme } = useTheme();
  const { language, setLanguage, t } = useLanguage();
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showCalendar, setShowCalendar] = useState(false);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [flaggedItems] = useState(4);
  const [completedFlags] = useState(1);
  const [currentDate, setCurrentDate] = useState(new Date());
  const userMenuRef = useRef<HTMLDivElement>(null);
  const notificationsRef = useRef<HTMLDivElement>(null);
  const settingsRef = useRef<HTMLDivElement>(null);
  const calendarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (stats) {
      const newNotifications = [];
      if (stats.stats?.pendingAppointments > 0) {
        newNotifications.push({
          id: 'pending_appointments',
          title: 'Pending Appointments',
          message: `There are ${stats.stats.pendingAppointments} appointments waiting for approval.`,
          time: 'Just now',
          read: false
        });
      }
      if (stats.pendingDoctors?.length > 0) {
        newNotifications.push({
          id: 'pending_doctors',
          title: 'Doctor Verifications',
          message: `There are ${stats.pendingDoctors.length} doctors waiting for verification.`,
          time: 'Just now',
          read: false
        });
      }
      
      setNotifications(prev => {
        return newNotifications.map(n => {
          const existing = prev.find((p: any) => p.id === n.id);
          if (existing && existing.message === n.message) {
            return { ...n, read: existing.read };
          }
          return n;
        });
      });
    }
  }, [stats]);

  const getInitials = (name: string) => {
    return name
      ?.split(' ')
      ?.map((n: string) => n[0])
      ?.join('')
      ?.toUpperCase()
      ?.slice(0, 2) || 'A';
  };

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchQuery(value);
    if (onSearch) {
      onSearch(value);
    }
  };

  // Close menus when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setShowUserMenu(false);
      }
      if (notificationsRef.current && !notificationsRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
      if (settingsRef.current && !settingsRef.current.contains(event.target as Node)) {
        setShowSettings(false);
      }
      if (calendarRef.current && !calendarRef.current.contains(event.target as Node)) {
        setShowCalendar(false);
      }
    };

    if (showUserMenu || showNotifications || showSettings || showCalendar) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showUserMenu, showNotifications, showSettings, showCalendar]);

  const unreadNotificationsCount = notifications.filter(n => !n.read).length;

  const markAllAsRead = () => {
    setNotifications(notifications.map(n => ({ ...n, read: true })));
  };

  const handleProfileSettings = () => {
    setShowUserMenu(false);
    // Navigate to profile page based on user role
    if (user?.role === 'admin') {
      // Admin should stay on dashboard - profile settings can be shown via modal or section
      // For now, just show a notification that admin profile management is available in dashboard
      showNotification('Admin profile settings are available in the dashboard', 'info');
      // Don't navigate away - admin should stay on current page
      return;
    } else if (user?.role === 'patient') {
      router.push('/profile');
    } else if (user?.role === 'doctor') {
      router.push('/doctor/profile');
    } else {
      router.push('/dashboard');
    }
  };

  const handleAccountSettings = () => {
    setShowUserMenu(false);
    // For admin, account settings can be managed in dashboard
    if (user?.role === 'admin') {
      showNotification('Account settings are available in the dashboard', 'info');
      // Don't navigate away
      return;
    }
    // For other roles, navigate to settings page if exists
    // router.push('/settings'); // Uncomment when settings page is created
    showNotification('Settings page coming soon', 'info');
  };

  const handleLogout = () => {
    setShowUserMenu(false);
    logout();
  };

  const handleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch((err) => {
        console.error(`Error attempting to enable fullscreen: ${err.message}`);
      });
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
    }
  };

  const [quickAddMenu, setQuickAddMenu] = useState(false);
  const quickAddRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (quickAddRef.current && !quickAddRef.current.contains(event.target as Node)) {
        setQuickAddMenu(false);
      }
    };
    if (quickAddMenu) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [quickAddMenu]);

  return (
    <header className="bg-[#0a0f1c] px-4 sm:px-8 py-4 sticky top-0 z-20">
      <div className="flex items-center justify-between">
        
        {/* Left Section - Menu & Search */}
        <div className="flex items-center gap-4 flex-1">
          {/* Menu Button */}
          <button className="w-10 h-10 flex items-center justify-center bg-[#111827] border border-[#1f2937] hover:border-gray-600 rounded-xl transition-colors">
            <FiMenu className="text-gray-400 text-lg" />
          </button>
          
          {/* Title (hidden if Dashboard, to match screenshot) */}
          {title !== 'Dashboard' && (
            <div className="flex items-center gap-4">
              {backButton && (
                <button
                  onClick={onBack}
                  className="p-2 hover:bg-[#1f2937] rounded-lg transition-colors"
                >
                  <FiChevronLeft className="w-5 h-5 text-gray-400" />
                </button>
              )}
              <h1 className="text-xl font-semibold text-white">
                {title ? (t(title.toLowerCase().replace(/\s+/g, '_')) || title) : 'Admin Dashboard'}
              </h1>
            </div>
          )}

          {/* Search */}
          <div className="hidden md:flex items-center max-w-md w-full ml-2">
            <div className="relative w-full">
              <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500" />
              <input
                type="text"
                placeholder="Search for anything..."
                value={searchQuery}
                onChange={handleSearch}
                className="w-full pl-10 pr-10 py-2.5 bg-[#111827] border border-[#1f2937] hover:border-gray-700 focus:border-blue-500 rounded-xl text-gray-200 text-sm focus:outline-none transition-colors"
              />
              <button className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-300">
                <FiPlus className="text-sm" />
              </button>
            </div>
          </div>
        </div>

        {/* Right Section - Actions and User */}
        <div className="flex items-center gap-3">
          
          {/* Quick Add (+) */}
          <div className="relative" ref={quickAddRef}>
            <button 
              onClick={() => setQuickAddMenu(!quickAddMenu)}
              className="w-10 h-10 flex items-center justify-center bg-blue-600/10 border border-blue-500/30 text-blue-500 hover:bg-blue-600/20 rounded-xl transition-colors"
            >
              <FiPlus className="text-lg" />
            </button>
            {quickAddMenu && (
              <div className="absolute right-0 mt-2 w-48 bg-[#111827] rounded-xl shadow-lg border border-[#1f2937] py-2 z-50">
                <button onClick={() => { setQuickAddMenu(false); window.dispatchEvent(new CustomEvent('openGlobalModal', { detail: 'addUser' })); }} className="w-full text-left px-4 py-2 text-sm text-gray-300 hover:bg-[#1f2937] transition-colors">Add User</button>
                <button onClick={() => { setQuickAddMenu(false); window.dispatchEvent(new CustomEvent('openGlobalModal', { detail: 'addDoctor' })); }} className="w-full text-left px-4 py-2 text-sm text-gray-300 hover:bg-[#1f2937] transition-colors">Add Doctor</button>
                <button onClick={() => { setQuickAddMenu(false); window.dispatchEvent(new CustomEvent('openGlobalModal', { detail: 'addAppointment' })); }} className="w-full text-left px-4 py-2 text-sm text-gray-300 hover:bg-[#1f2937] transition-colors">Add Appointment</button>
              </div>
            )}
          </div>

          {/* Notifications */}
          <div className="relative" ref={notificationsRef}>
            <button 
              onClick={() => setShowNotifications(!showNotifications)}
              className="relative w-10 h-10 flex items-center justify-center bg-[#111827] border border-red-500/30 hover:bg-[#1f2937] rounded-xl transition-colors"
            >
              <FiBell className="text-gray-400 text-lg" />
              {unreadNotificationsCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 border border-[#0a0f1c] text-white text-[10px] font-bold flex items-center justify-center rounded-full">
                  {unreadNotificationsCount}
                </span>
              )}
            </button>
            {showNotifications && (
              <div className="absolute right-0 mt-2 w-80 bg-[#111827] rounded-xl shadow-lg border border-[#1f2937] py-2 z-50 max-h-96 overflow-y-auto">
                <div className="px-4 py-3 border-b border-[#1f2937] flex items-center justify-between">
                  <h3 className="font-semibold text-white">Notifications</h3>
                  {unreadNotificationsCount > 0 && (
                    <button onClick={markAllAsRead} className="text-xs text-blue-400 hover:text-blue-300 font-medium">Mark all as read</button>
                  )}
                </div>
                <div className="divide-y divide-[#1f2937]">
                  {notifications.map((notification) => (
                    <div key={notification.id} className={`px-4 py-3 cursor-pointer transition-colors ${!notification.read ? 'bg-[#1f2937]/50 border-l-2 border-blue-500' : 'hover:bg-[#1f2937]'}`}>
                      <div className="flex justify-between items-start">
                        <p className={`text-sm ${!notification.read ? 'font-semibold text-white' : 'font-medium text-gray-200'}`}>{notification.title}</p>
                        <span className="text-[10px] text-gray-400 whitespace-nowrap ml-2 mt-0.5">{notification.time}</span>
                      </div>
                      <p className="text-xs text-gray-400 mt-1">{notification.message}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Calendar */}
          <div className="relative hidden sm:block" ref={calendarRef}>
            <button 
              onClick={() => setShowCalendar(!showCalendar)}
              className="w-10 h-10 flex items-center justify-center bg-[#111827] border border-emerald-500/30 hover:bg-[#1f2937] rounded-xl transition-colors"
            >
              <FiCalendar className="text-gray-400 text-lg" />
            </button>
            {showCalendar && (
              <div className="absolute right-0 mt-2 w-64 bg-[#111827] rounded-xl shadow-lg border border-[#1f2937] p-4 z-50">
                <p className="text-sm font-semibold text-white mb-3">Today's Schedule</p>
                <div className="space-y-3">
                  <div className="bg-[#1f2937]/50 rounded-lg p-2.5 border border-[#1f2937]">
                    <p className="text-xs font-medium text-emerald-400">10:00 AM</p>
                    <p className="text-sm text-gray-200 mt-1">Staff Meeting</p>
                  </div>
                  <div className="bg-[#1f2937]/50 rounded-lg p-2.5 border border-[#1f2937]">
                    <p className="text-xs font-medium text-blue-400">02:30 PM</p>
                    <p className="text-sm text-gray-200 mt-1">Doctor Interviews</p>
                  </div>
                </div>
                <button onClick={() => { setShowCalendar(false); router.push('/admin/appointments'); }} className="w-full mt-3 py-2 bg-[#1f2937] hover:bg-gray-700 text-xs font-medium text-white rounded-lg transition-colors">
                  View Full Calendar
                </button>
              </div>
            )}
          </div>

          {/* Settings */}
          <div className="relative hidden sm:block" ref={settingsRef}>
            <button 
              onClick={() => setShowSettings(!showSettings)}
              className="w-10 h-10 flex items-center justify-center bg-[#111827] border border-[#1f2937] hover:bg-[#1f2937] rounded-xl transition-colors"
            >
              <FiSettings className="text-gray-400 text-lg" />
            </button>
            {showSettings && (
              <div className="absolute right-0 mt-2 w-48 bg-[#111827] rounded-xl shadow-lg border border-[#1f2937] py-2 z-50">
                <p className="px-4 py-2 text-xs font-bold text-gray-500 uppercase tracking-wider">Quick Settings</p>
                <button onClick={() => { setShowSettings(false); toggleTheme(); }} className="w-full text-left px-4 py-2 text-sm text-gray-300 hover:bg-[#1f2937] flex items-center justify-between transition-colors">
                  <span>Theme</span>
                  {theme === 'dark' ? <FiMoon className="text-xs text-blue-400" /> : <FiSun className="text-xs text-yellow-400" />}
                </button>
                <button onClick={() => { setShowSettings(false); setLanguage(language === 'en' ? 'bn' : 'en'); }} className="w-full text-left px-4 py-2 text-sm text-gray-300 hover:bg-[#1f2937] flex items-center justify-between transition-colors">
                  <span>Language</span>
                  <span className="text-[10px] font-bold bg-[#1f2937] px-1.5 py-0.5 rounded text-gray-400">{language.toUpperCase()}</span>
                </button>
                <div className="border-t border-[#1f2937] my-2"></div>
                <button onClick={() => { setShowSettings(false); router.push('/admin/profile'); }} className="w-full text-left px-4 py-2 text-sm text-gray-300 hover:bg-[#1f2937] transition-colors">Profile Settings</button>
                <button onClick={() => { setShowSettings(false); router.push('/admin/settings/system'); }} className="w-full text-left px-4 py-2 text-sm text-gray-300 hover:bg-[#1f2937] transition-colors">System Preferences</button>
                <button onClick={() => { setShowSettings(false); router.push('/admin/settings/notifications'); }} className="w-full text-left px-4 py-2 text-sm text-gray-300 hover:bg-[#1f2937] transition-colors">Notification Settings</button>
              </div>
            )}
          </div>

          {/* Expand */}
          <button 
            onClick={handleFullscreen}
            className="hidden sm:flex w-10 h-10 items-center justify-center bg-[#111827] border border-[#1f2937] hover:bg-[#1f2937] rounded-xl transition-colors"
          >
            <FiMaximize className="text-gray-400 text-lg" />
          </button>

          {/* User Profile */}
          <div className="relative ml-2" ref={userMenuRef}>
            <button
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="flex items-center gap-3 pl-2 pr-1 py-1 hover:bg-[#1f2937] rounded-xl transition-colors"
            >
              <div className="w-10 h-10 rounded-full bg-[#3b82f6] flex items-center justify-center text-white text-sm font-bold shadow-md">
                {getInitials(user?.name || 'Admin')}
              </div>
              <div className="text-left hidden md:block mr-2">
                <p className="text-sm font-semibold text-white">{user?.name || 'Admin User'}</p>
                <p className="text-xs text-gray-400">Super Admin</p>
              </div>
              <FiChevronDown className={`text-gray-500 hidden md:block transition-transform ${showUserMenu ? 'rotate-180' : ''}`} />
            </button>

            {showUserMenu && (
              <div className="absolute right-0 mt-2 w-48 bg-[#111827] rounded-xl shadow-lg border border-[#1f2937] py-2 z-50">
                <button onClick={handleProfileSettings} className="w-full text-left px-4 py-2 text-sm text-gray-300 hover:bg-[#1f2937] transition-colors">Profile Settings</button>
                <button onClick={handleAccountSettings} className="w-full text-left px-4 py-2 text-sm text-gray-300 hover:bg-[#1f2937] transition-colors">Account Settings</button>
                <div className="border-t border-[#1f2937] my-2"></div>
                <button onClick={handleLogout} className="w-full text-left px-4 py-2 text-sm text-red-400 hover:bg-red-500/10 transition-colors">Logout</button>
              </div>
            )}
          </div>
          
        </div>
      </div>
    </header>
  );
};

export default AdminHeader;
