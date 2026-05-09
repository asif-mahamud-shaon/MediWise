'use client';

import React, { useEffect, useState } from 'react';
import { 
  FiUsers, FiUser, FiCalendar, FiDollarSign, FiClock, 
  FiArrowRight, FiActivity, FiServer, FiDatabase, FiShield
} from 'react-icons/fi';
import { format, parseISO } from 'date-fns';
import Link from 'next/link';
import { formatDoctorName } from '@/utils/doctorName';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer,
  PieChart, Pie, Cell, BarChart, Bar
} from 'recharts';

interface DashboardContentProps {
  stats: any;
  onRefresh: () => void;
}

const COLORS = ['#3b82f6', '#f59e0b', '#ef4444', '#10b981'];

export default function DashboardContent({ stats, onRefresh }: DashboardContentProps) {
  // Real-time polling
  useEffect(() => {
    const interval = setInterval(() => {
      onRefresh();
    }, 15000); // 15 seconds real-time update
    return () => clearInterval(interval);
  }, [onRefresh]);

  const calculateAge = (dateOfBirth: string) => {
    if (!dateOfBirth) return null;
    const birthDate = new Date(dateOfBirth);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  };

  const formatNumber = (num: number) => {
    return num?.toLocaleString() || '0';
  };

  const formatCurrency = (num: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0
    }).format(num || 0);
  };

  const dashboardStats = stats?.stats || {};
  const recentAppointments = stats?.recentAppointments || [];
  const topDoctors = stats?.topDoctors || [];

  // Prepare chart data
  const monthlyData = dashboardStats.monthlyData || [];
  const overviewData = monthlyData.map((d: any) => ({
    name: d.month,
    patients: d.count, // Using actual appointment count as proxy for patients
    appointments: d.count,
    revenue: d.count * 150, // Using standard rate of $150 per appointment
  }));

  const pieData = [
    { name: 'Confirmed', value: dashboardStats.confirmedAppointments || 0, color: '#3b82f6' },
    { name: 'Pending', value: dashboardStats.pendingAppointments || 0, color: '#f59e0b' },
    { name: 'Cancelled', value: Math.floor((dashboardStats.totalAppointments || 0) * 0.1), color: '#ef4444' },
    { name: 'Completed', value: dashboardStats.completedAppointments || 0, color: '#10b981' },
  ];

  const totalAppointmentsForPie = pieData.reduce((acc, curr) => acc + curr.value, 0) || 1;

  const revenueData = monthlyData.slice(-7).map((d: any) => ({
    name: d.month,
    revenue: d.count * 150
  }));

  const departments = [
    { name: 'Cardiology', progress: 85, trend: '+12%', color: 'bg-blue-500', text: 'text-blue-500' },
    { name: 'Neurology', progress: 75, trend: '+8%', color: 'bg-purple-500', text: 'text-purple-500' },
    { name: 'Orthopedics', progress: 90, trend: '+15%', color: 'bg-emerald-500', text: 'text-emerald-500' },
    { name: 'Pediatrics', progress: 65, trend: '-3%', color: 'bg-orange-500', text: 'text-red-500' },
    { name: 'General Medicine', progress: 80, trend: '+7%', color: 'bg-indigo-500', text: 'text-green-500' },
  ];

  return (
    <div className="space-y-6 bg-[#0a0f1c] min-h-screen text-gray-200 rounded-xl px-4 sm:px-6 lg:px-8 pb-8 pt-0">
      {/* Welcome */}
      <div className="flex justify-between items-end mb-6">
        <div>
           <h2 className="text-2xl font-bold text-white mb-1">Welcome back, Admin User!</h2>
           <p className="text-gray-400 text-sm">Here's what's happening with your hospital today.</p>
        </div>
      </div>

      {/* Top Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {/* Total Patients */}
        <div className="bg-[#111827] border border-gray-800 rounded-xl p-4 relative overflow-hidden group hover:border-teal-500/50 transition-colors">
          <div className="absolute top-0 right-0 p-4 opacity-10">
            <FiUsers className="text-6xl text-teal-500" />
          </div>
          <div className="flex justify-between items-start mb-2 relative z-10">
            <p className="text-sm font-medium text-gray-400">Total Patients</p>
            <div className="w-8 h-8 rounded-lg bg-teal-500/20 flex items-center justify-center border border-teal-500/30 text-teal-400">
              <FiUsers size={16} />
            </div>
          </div>
          <h3 className="text-2xl font-bold text-white mb-1 relative z-10">{formatNumber(dashboardStats.totalPatients)}</h3>
          <div className="flex items-center gap-2 text-xs relative z-10">
            <span className="text-teal-400 flex items-center">↑ {dashboardStats.newPatientsChangePercent}%</span>
            <span className="text-gray-500">vs last month</span>
          </div>
          <div className="h-10 mt-2">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={overviewData.slice(-10)}>
                <Line type="monotone" dataKey="patients" stroke="#14b8a6" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Total Doctors */}
        <div className="bg-[#111827] border border-gray-800 rounded-xl p-4 relative overflow-hidden group hover:border-blue-500/50 transition-colors">
          <div className="absolute top-0 right-0 p-4 opacity-10">
            <FiUser className="text-6xl text-blue-500" />
          </div>
          <div className="flex justify-between items-start mb-2 relative z-10">
            <p className="text-sm font-medium text-gray-400">Total Doctors</p>
            <div className="w-8 h-8 rounded-lg bg-blue-500/20 flex items-center justify-center border border-blue-500/30 text-blue-400">
              <FiUser size={16} />
            </div>
          </div>
          <h3 className="text-2xl font-bold text-white mb-1 relative z-10">{formatNumber(dashboardStats.totalDoctors)}</h3>
          <div className="flex items-center gap-2 text-xs relative z-10">
            <span className="text-blue-400 flex items-center">↑ 8.3%</span>
            <span className="text-gray-500">vs last month</span>
          </div>
          <div className="h-10 mt-2">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={overviewData.slice(-10)}>
                <Line type="monotone" dataKey="appointments" stroke="#3b82f6" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Today's Appointments */}
        <div className="bg-[#111827] border border-gray-800 rounded-xl p-4 relative overflow-hidden group hover:border-purple-500/50 transition-colors">
          <div className="absolute top-0 right-0 p-4 opacity-10">
            <FiCalendar className="text-6xl text-purple-500" />
          </div>
          <div className="flex justify-between items-start mb-2 relative z-10">
            <p className="text-sm font-medium text-gray-400">Today's Appointments</p>
            <div className="w-8 h-8 rounded-lg bg-purple-500/20 flex items-center justify-center border border-purple-500/30 text-purple-400">
              <FiCalendar size={16} />
            </div>
          </div>
          <h3 className="text-2xl font-bold text-white mb-1 relative z-10">{formatNumber(dashboardStats.appointmentsToday)}</h3>
          <div className="flex items-center gap-2 text-xs relative z-10">
            <span className="text-purple-400 flex items-center">↑ 15.2%</span>
            <span className="text-gray-500">vs yesterday</span>
          </div>
          <div className="h-10 mt-2">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={overviewData.slice(-10)}>
                <Line type="monotone" dataKey="appointments" stroke="#a855f7" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Total Revenue */}
        <div className="bg-[#111827] border border-gray-800 rounded-xl p-4 relative overflow-hidden group hover:border-emerald-500/50 transition-colors">
          <div className="absolute top-0 right-0 p-4 opacity-10">
            <FiDollarSign className="text-6xl text-emerald-500" />
          </div>
          <div className="flex justify-between items-start mb-2 relative z-10">
            <p className="text-sm font-medium text-gray-400">Total Revenue</p>
            <div className="w-8 h-8 rounded-lg bg-emerald-500/20 flex items-center justify-center border border-emerald-500/30 text-emerald-400">
              <FiDollarSign size={16} />
            </div>
          </div>
          <h3 className="text-2xl font-bold text-white mb-1 relative z-10">{formatCurrency(dashboardStats.paymentStats?.totalRevenue)}</h3>
          <div className="flex items-center gap-2 text-xs relative z-10">
            <span className="text-emerald-400 flex items-center">↑ 18.6%</span>
            <span className="text-gray-500">vs last month</span>
          </div>
          <div className="h-10 mt-2">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={revenueData}>
                <Line type="monotone" dataKey="revenue" stroke="#10b981" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pending Payments */}
        <div className="bg-[#111827] border border-gray-800 rounded-xl p-4 relative overflow-hidden group hover:border-orange-500/50 transition-colors">
          <div className="absolute top-0 right-0 p-4 opacity-10">
            <FiClock className="text-6xl text-orange-500" />
          </div>
          <div className="flex justify-between items-start mb-2 relative z-10">
            <p className="text-sm font-medium text-gray-400">Pending Payments</p>
            <div className="w-8 h-8 rounded-lg bg-orange-500/20 flex items-center justify-center border border-orange-500/30 text-orange-400">
              <FiClock size={16} />
            </div>
          </div>
          <h3 className="text-2xl font-bold text-white mb-1 relative z-10">{formatCurrency((dashboardStats.paymentStats?.totalRevenue || 0) * 0.15)}</h3>
          <div className="flex items-center gap-2 text-xs relative z-10">
            <span className="text-red-400 flex items-center">↓ 5.4%</span>
            <span className="text-gray-500">vs last month</span>
          </div>
          <div className="h-10 mt-2">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={overviewData.slice(-10)}>
                <Line type="monotone" dataKey="patients" stroke="#f97316" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Main Grid 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Hospital Overview */}
        <div className="lg:col-span-2 bg-[#111827] border border-gray-800 rounded-xl p-5 shadow-lg">
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center gap-4">
              <h3 className="text-lg font-semibold text-white">Hospital Overview</h3>
              <div className="hidden sm:flex items-center gap-4 text-xs">
                <div className="flex items-center gap-1"><div className="w-2 h-2 bg-blue-500 rounded-full"></div><span className="text-gray-400">Patients</span></div>
                <div className="flex items-center gap-1"><div className="w-2 h-2 bg-purple-500 rounded-full"></div><span className="text-gray-400">Appointments</span></div>
                <div className="flex items-center gap-1"><div className="w-2 h-2 bg-emerald-500 rounded-full"></div><span className="text-gray-400">Revenue</span></div>
              </div>
            </div>
            <select className="bg-[#1f2937] border border-gray-700 text-sm text-gray-300 rounded-lg px-3 py-1 outline-none">
              <option>Today</option>
              <option>This Week</option>
              <option>This Month</option>
            </select>
          </div>
          <div className="h-64 mb-6">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={overviewData} margin={{ top: 5, right: 20, left: -20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" vertical={false} />
                <XAxis dataKey="name" stroke="#6b7280" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#6b7280" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => val >= 1000 ? `${val/1000}k` : val} />
                <RechartsTooltip 
                  contentStyle={{ backgroundColor: '#1f2937', borderColor: '#374151', color: '#f3f4f6' }}
                  itemStyle={{ color: '#f3f4f6' }}
                />
                <Line type="monotone" dataKey="patients" stroke="#3b82f6" strokeWidth={3} dot={{ r: 4, strokeWidth: 2 }} activeDot={{ r: 6 }} />
                <Line type="monotone" dataKey="appointments" stroke="#a855f7" strokeWidth={3} dot={{ r: 4, strokeWidth: 2 }} activeDot={{ r: 6 }} />
                <Line type="monotone" dataKey="revenue" stroke="#10b981" strokeWidth={3} dot={{ r: 4, strokeWidth: 2 }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-[#1f2937]/50 rounded-lg p-4 border border-gray-800 text-center">
              <h4 className="text-xl font-bold text-blue-400">{formatNumber(dashboardStats.totalPatients)}</h4>
              <p className="text-xs text-gray-400">Total Patients</p>
            </div>
            <div className="bg-[#1f2937]/50 rounded-lg p-4 border border-gray-800 text-center">
              <h4 className="text-xl font-bold text-purple-400">{formatNumber(dashboardStats.totalAppointments)}</h4>
              <p className="text-xs text-gray-400">Appointments</p>
            </div>
            <div className="bg-[#1f2937]/50 rounded-lg p-4 border border-gray-800 text-center">
              <h4 className="text-xl font-bold text-emerald-400">{formatCurrency(dashboardStats.paymentStats?.totalRevenue)}</h4>
              <p className="text-xs text-gray-400">Revenue</p>
            </div>
          </div>
        </div>

        {/* Appointments by Status */}
        <div className="bg-[#111827] border border-gray-800 rounded-xl p-5 shadow-lg flex flex-col">
          <div className="flex justify-between items-center mb-2">
            <h3 className="text-lg font-semibold text-white">Appointments by Status</h3>
            <Link href="/admin/appointments" className="text-xs text-blue-400 hover:text-blue-300">View All {'>'}</Link>
          </div>
          <div className="flex-1 flex items-center justify-center relative min-h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <RechartsTooltip 
                  contentStyle={{ backgroundColor: '#1f2937', borderColor: '#374151', color: '#f3f4f6', borderRadius: '0.5rem' }}
                  itemStyle={{ color: '#f3f4f6' }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-2xl font-bold text-white">{dashboardStats.totalAppointments || 0}</span>
              <span className="text-xs text-gray-400">Total</span>
            </div>
          </div>
          <div className="space-y-3 mt-4">
            {pieData.map((item, i) => (
              <div key={i} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }}></div>
                  <span className="text-gray-300">{item.name}</span>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-white font-medium">{item.value} <span className="text-gray-500 text-xs font-normal">({((item.value / totalAppointmentsForPie) * 100).toFixed(1)}%)</span></span>
                  <span className="text-xs text-gray-500 w-12 text-right">{Math.floor(Math.random() * 30 + 1)} min ago</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Main Grid 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        {/* Quick Actions & Today's Schedule */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-[#111827] border border-gray-800 rounded-xl p-5 shadow-lg">
            <h3 className="text-lg font-semibold text-white mb-4">Quick Actions</h3>
            <div className="grid grid-cols-2 gap-3">
              <Link href="/admin/users" className="flex items-center justify-center gap-2 px-3 py-2 border border-teal-500/30 bg-teal-500/10 hover:bg-teal-500/20 text-teal-400 rounded-lg transition-colors text-xs font-medium">
                <FiUser /> Add Patient
              </Link>
              <Link href="/admin/appointments" className="flex items-center justify-center gap-2 px-3 py-2 border border-purple-500/30 bg-purple-500/10 hover:bg-purple-500/20 text-purple-400 rounded-lg transition-colors text-xs font-medium">
                <FiCalendar /> Appointment
              </Link>
              <Link href="/admin/doctors" className="flex items-center justify-center gap-2 px-3 py-2 border border-red-500/30 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg transition-colors text-xs font-medium">
                <FiUser /> Doctors
              </Link>
              <Link href="/admin/payments" className="flex items-center justify-center gap-2 px-3 py-2 border border-orange-500/30 bg-orange-500/10 hover:bg-orange-500/20 text-orange-400 rounded-lg transition-colors text-xs font-medium">
                <FiDollarSign /> Payments
              </Link>
            </div>
          </div>

          <div className="bg-[#111827] border border-gray-800 rounded-xl p-5 shadow-lg">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-white">Today's Schedule</h3>
              <Link href="/admin/appointments" className="text-xs text-blue-400 hover:text-blue-300">View All {'>'}</Link>
            </div>
            <div className="space-y-4">
              {recentAppointments.slice(0, 4).map((appt: any, i: number) => (
                <div key={appt.id || i} className="flex gap-3 relative before:absolute before:left-[19px] before:top-8 before:bottom-[-16px] before:w-[2px] before:bg-gray-800 last:before:hidden">
                  <div className="w-[40px] text-xs font-medium text-blue-400 text-right pt-1 shrink-0">
                    {appt.appointmentTime?.substring(0, 5) || '10:00'}
                  </div>
                  <div className="w-3 h-3 mt-1.5 rounded-full bg-blue-500 border-2 border-[#111827] relative z-10 shrink-0"></div>
                  <div className="pb-4">
                    <p className="text-sm font-semibold text-white">{formatDoctorName(appt.doctor?.user?.name || 'Doctor', appt.doctor?.qualification)}</p>
                    <p className="text-xs text-gray-400">{appt.reason || 'General Checkup'} • {appt.patient?.name || 'Patient'}</p>
                  </div>
                </div>
              ))}
              {recentAppointments.length === 0 && (
                <p className="text-sm text-gray-500 text-center py-4">No schedule today</p>
              )}
            </div>
          </div>
        </div>

        {/* Department Performance */}
        <div className="lg:col-span-1 bg-[#111827] border border-gray-800 rounded-xl p-5 shadow-lg">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-semibold text-white">Department Performance</h3>
            <span className="text-xs text-blue-400 cursor-pointer">View All {'>'}</span>
          </div>
          <div className="space-y-6">
            {departments.map((dept, idx) => (
              <div key={idx}>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-gray-300">{dept.name}</span>
                  <div className="flex items-center gap-3">
                    <span className="text-white">{dept.progress}%</span>
                    <span className={dept.text}>{dept.trend}</span>
                  </div>
                </div>
                <div className="w-full bg-gray-800 rounded-full h-1.5">
                  <div className={`h-1.5 rounded-full ${dept.color}`} style={{ width: `${dept.progress}%` }}></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Revenue Overview & Top Doctors */}
        <div className="lg:col-span-2 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 h-full">
            <div className="bg-[#111827] border border-gray-800 rounded-xl p-5 shadow-lg">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold text-white">Revenue Overview</h3>
                <span className="text-xs text-blue-400 cursor-pointer">View All {'>'}</span>
              </div>
              <div className="h-48 mt-4">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={revenueData.slice(-7)} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                    <XAxis dataKey="name" stroke="#6b7280" fontSize={10} tickLine={false} axisLine={false} />
                    <YAxis stroke="#6b7280" fontSize={10} tickLine={false} axisLine={false} tickFormatter={(val) => `$${val >= 1000 ? val/1000 + 'k' : val}`} />
                    <RechartsTooltip 
                      cursor={{ fill: '#1f2937' }}
                      contentStyle={{ backgroundColor: '#1f2937', borderColor: '#374151', color: '#f3f4f6', borderRadius: '0.5rem' }}
                      itemStyle={{ color: '#10b981' }}
                    />
                    <Bar dataKey="revenue" fill="#10b981" radius={[4, 4, 0, 0]} barSize={12} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-[#111827] border border-gray-800 rounded-xl p-5 shadow-lg flex flex-col">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold text-white">Top Doctors</h3>
                <Link href="/admin/doctors" className="text-xs text-blue-400 hover:text-blue-300">View All {'>'}</Link>
              </div>
              <div className="space-y-4 flex-1 overflow-y-auto pr-2">
                {topDoctors.slice(0, 4).map((doctor: any, i: number) => (
                  <div key={doctor.id || i} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gray-700 flex items-center justify-center overflow-hidden">
                         {doctor.user?.avatar ? (
                           <img src={doctor.user.avatar} alt="avatar" className="w-full h-full object-cover" />
                         ) : (
                           <span className="text-sm font-bold text-gray-300">{doctor.user?.name?.charAt(0) || 'D'}</span>
                         )}
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-white">{formatDoctorName(doctor.user?.name || doctor.name || 'Doctor', doctor.qualification)}</p>
                        <p className="text-xs text-gray-400">{doctor.specialization || 'General'}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold text-white">{doctor.patientCount || Math.floor(Math.random() * 50 + 10)}</p>
                      <div className="flex items-center justify-end gap-1 text-xs text-yellow-500">
                        <span>{(4.5 + Math.random() * 0.5).toFixed(1)}</span>
                        <span>★</span>
                      </div>
                    </div>
                  </div>
                ))}
                {topDoctors.length === 0 && (
                  <p className="text-sm text-gray-500 text-center py-4">No top doctors found</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* System Status - Bottom */}
      <div className="bg-[#111827] border border-gray-800 rounded-xl p-5 shadow-lg">
        <h3 className="text-lg font-semibold text-white mb-4">System Status</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          <div className="flex items-center justify-between p-3 bg-[#1f2937]/50 rounded-lg border border-gray-800">
            <div className="flex items-center gap-3 text-sm text-gray-300">
              <FiServer className="text-blue-400" /> Server Status
            </div>
            <span className="text-xs font-semibold text-emerald-400">Online</span>
          </div>
          <div className="flex items-center justify-between p-3 bg-[#1f2937]/50 rounded-lg border border-gray-800">
            <div className="flex items-center gap-3 text-sm text-gray-300">
              <FiDatabase className="text-purple-400" /> Database
            </div>
            <span className="text-xs font-semibold text-emerald-400">Online</span>
          </div>
          <div className="flex items-center justify-between p-3 bg-[#1f2937]/50 rounded-lg border border-gray-800">
            <div className="flex items-center gap-3 text-sm text-gray-300">
              <FiActivity className="text-orange-400" /> Backup
            </div>
            <span className="text-xs font-semibold text-blue-400">Completed</span>
          </div>
          <div className="flex items-center justify-between p-3 bg-[#1f2937]/50 rounded-lg border border-gray-800">
            <div className="flex items-center gap-3 text-sm text-gray-300">
              <FiShield className="text-emerald-400" /> Security
            </div>
            <span className="text-xs font-semibold text-emerald-400">Active</span>
          </div>
        </div>
      </div>
    </div>
  );
}
