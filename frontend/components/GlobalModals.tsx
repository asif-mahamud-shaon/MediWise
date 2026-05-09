'use client';

import React, { useState, useEffect } from 'react';
import { FiX, FiEye, FiEyeOff } from 'react-icons/fi';
import api from '@/lib/api';
import { useNotification } from '@/context/NotificationContext';

export default function GlobalModals() {
  const [activeModal, setActiveModal] = useState<'addUser' | 'addDoctor' | 'addAppointment' | null>(null);
  const { showNotification } = useNotification();
  const [loading, setLoading] = useState(false);

  // Form states
  const [userForm, setUserForm] = useState({ name: '', email: '', password: '', phone: '', role: 'patient', address: '' });
  const [doctorForm, setDoctorForm] = useState({ name: '', email: '', password: '', phone: '', specialization: '', experience: '', fee: '', qualification: '' });
  const [appointmentForm, setAppointmentForm] = useState({ patientId: '', doctorId: '', appointmentDate: '', appointmentTime: '', reason: '' });

  const [patients, setPatients] = useState<any[]>([]);
  const [doctors, setDoctors] = useState<any[]>([]);
  
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    const handleOpenModal = (e: any) => {
      setActiveModal(e.detail);
    };
    window.addEventListener('openGlobalModal', handleOpenModal);
    return () => window.removeEventListener('openGlobalModal', handleOpenModal);
  }, []);

  useEffect(() => {
    if (activeModal === 'addAppointment') {
      const fetchFormData = async () => {
        try {
          const [usersRes, docsRes] = await Promise.all([
            api.get('/admin/users?limit=500'), // admin endpoint for all users
            api.get('/doctors') // public endpoint for all doctors
          ]);
          setPatients(usersRes.data.users?.filter((u: any) => u.role === 'patient') || []);
          setDoctors(docsRes.data.doctors || docsRes.data || []);
        } catch (error) {
          console.error("Failed to load users/doctors for appointment", error);
        }
      };
      fetchFormData();
    }
  }, [activeModal]);

  const closeModal = () => {
    setActiveModal(null);
    setUserForm({ name: '', email: '', password: '', phone: '', role: 'patient', address: '' });
    setDoctorForm({ name: '', email: '', password: '', phone: '', specialization: '', experience: '', fee: '', qualification: '' });
    setAppointmentForm({ patientId: '', doctorId: '', appointmentDate: '', appointmentTime: '', reason: '' });
  };

  const handleAddUser = async () => {
    try {
      setLoading(true);
      await api.post('/users/register', userForm);
      showNotification('User created successfully!', 'success');
      closeModal();
    } catch (error: any) {
      showNotification(error.response?.data?.message || 'Failed to create user', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleAddDoctor = async () => {
    try {
      setLoading(true);
      await api.post('/doctors/register', doctorForm);
      showNotification('Doctor created successfully!', 'success');
      closeModal();
    } catch (error: any) {
      showNotification(error.response?.data?.message || 'Failed to create doctor', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleAddAppointment = async () => {
    try {
      setLoading(true);
      if (!appointmentForm.patientId || !appointmentForm.doctorId || !appointmentForm.appointmentDate || !appointmentForm.appointmentTime) {
        showNotification('Patient, Doctor, Date, and Time are required', 'error');
        setLoading(false);
        return;
      }
      await api.post('/appointments', {
        ...appointmentForm,
        status: 'pending',
        overrideLimit: true
      });
      showNotification('Appointment created successfully!', 'success');
      closeModal();
    } catch (error: any) {
      showNotification(error.response?.data?.message || 'Failed to create appointment', 'error');
    } finally {
      setLoading(false);
    }
  };

  if (!activeModal) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[100] p-4">
      <style>{`
        .global-modal-input {
          color: #f3f4f6 !important;
        }
        .global-modal-input::placeholder {
          color: #6b7280 !important;
        }
        .global-modal-input option {
          color: #f3f4f6 !important;
          background-color: #111827 !important;
        }
      `}</style>
      <div className="bg-[#0a0f1c] border border-[#1f2937] rounded-2xl max-w-2xl w-full overflow-hidden shadow-2xl">
        <div className="p-6 border-b border-[#1f2937] flex items-center justify-between">
          <h2 className="text-xl font-bold text-white">
            {activeModal === 'addUser' && 'Add New User'}
            {activeModal === 'addDoctor' && 'Add New Doctor'}
            {activeModal === 'addAppointment' && 'Add New Appointment'}
          </h2>
          <button onClick={closeModal} className="p-2 hover:bg-[#111827] rounded-xl transition-colors">
            <FiX className="text-xl text-gray-400" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto max-h-[70vh] custom-scrollbar">
          {activeModal === 'addUser' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
              <div>
                <label className="block text-gray-400 mb-1.5">Name</label>
                <input type="text" value={userForm.name} onChange={e => setUserForm({...userForm, name: e.target.value})} className="global-modal-input w-full bg-[#111827] border border-[#1f2937] rounded-xl px-4 py-2.5 text-gray-100 placeholder-gray-500 focus:outline-none focus:border-blue-500" placeholder="John Doe" />
              </div>
              <div>
                <label className="block text-gray-400 mb-1.5">Email</label>
                <input type="email" value={userForm.email} onChange={e => setUserForm({...userForm, email: e.target.value})} className="global-modal-input w-full bg-[#111827] border border-[#1f2937] rounded-xl px-4 py-2.5 text-gray-100 placeholder-gray-500 focus:outline-none focus:border-blue-500" placeholder="john@example.com" />
              </div>
              <div>
                <label className="block text-gray-400 mb-1.5">Password</label>
                <div className="relative">
                  <input type={showPassword ? "text" : "password"} value={userForm.password} onChange={e => setUserForm({...userForm, password: e.target.value})} className="global-modal-input w-full bg-[#111827] border border-[#1f2937] rounded-xl px-4 py-2.5 pr-10 text-gray-100 placeholder-gray-500 focus:outline-none focus:border-blue-500" placeholder="••••••••" />
                  <button 
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-200"
                  >
                    {showPassword ? <FiEyeOff /> : <FiEye />}
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-gray-400 mb-1.5">Phone</label>
                <input type="text" value={userForm.phone} onChange={e => setUserForm({...userForm, phone: e.target.value})} className="global-modal-input w-full bg-[#111827] border border-[#1f2937] rounded-xl px-4 py-2.5 text-gray-100 placeholder-gray-500 focus:outline-none focus:border-blue-500" placeholder="+1234567890" />
              </div>
              <div>
                <label className="block text-gray-400 mb-1.5">Role</label>
                <select value={userForm.role} onChange={e => setUserForm({...userForm, role: e.target.value})} className="global-modal-input w-full bg-[#111827] border border-[#1f2937] rounded-xl px-4 py-2.5 text-gray-100 focus:outline-none focus:border-blue-500">
                  <option value="patient">Patient</option>
                  <option value="admin">Admin</option>
                  <option value="employee">Employee</option>
                </select>
              </div>
              <div className="md:col-span-2">
                <label className="block text-gray-400 mb-1.5">Address</label>
                <input type="text" value={userForm.address} onChange={e => setUserForm({...userForm, address: e.target.value})} className="global-modal-input w-full bg-[#111827] border border-[#1f2937] rounded-xl px-4 py-2.5 text-gray-100 placeholder-gray-500 focus:outline-none focus:border-blue-500" placeholder="123 Main St" />
              </div>
            </div>
          )}

          {activeModal === 'addDoctor' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
              <div>
                <label className="block text-gray-400 mb-1.5">Name</label>
                <input type="text" value={doctorForm.name} onChange={e => setDoctorForm({...doctorForm, name: e.target.value})} className="global-modal-input w-full bg-[#111827] border border-[#1f2937] rounded-xl px-4 py-2.5 text-gray-100 placeholder-gray-500 focus:outline-none focus:border-blue-500" />
              </div>
              <div>
                <label className="block text-gray-400 mb-1.5">Email</label>
                <input type="email" value={doctorForm.email} onChange={e => setDoctorForm({...doctorForm, email: e.target.value})} className="global-modal-input w-full bg-[#111827] border border-[#1f2937] rounded-xl px-4 py-2.5 text-gray-100 placeholder-gray-500 focus:outline-none focus:border-blue-500" />
              </div>
              <div>
                <label className="block text-gray-400 mb-1.5">Password</label>
                <div className="relative">
                  <input type={showPassword ? "text" : "password"} value={doctorForm.password} onChange={e => setDoctorForm({...doctorForm, password: e.target.value})} className="global-modal-input w-full bg-[#111827] border border-[#1f2937] rounded-xl px-4 py-2.5 pr-10 text-gray-100 placeholder-gray-500 focus:outline-none focus:border-blue-500" />
                  <button 
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-200"
                  >
                    {showPassword ? <FiEyeOff /> : <FiEye />}
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-gray-400 mb-1.5">Phone</label>
                <input type="text" value={doctorForm.phone} onChange={e => setDoctorForm({...doctorForm, phone: e.target.value})} className="global-modal-input w-full bg-[#111827] border border-[#1f2937] rounded-xl px-4 py-2.5 text-gray-100 placeholder-gray-500 focus:outline-none focus:border-blue-500" />
              </div>
              <div>
                <label className="block text-gray-400 mb-1.5">Specialization</label>
                <input type="text" value={doctorForm.specialization} onChange={e => setDoctorForm({...doctorForm, specialization: e.target.value})} className="global-modal-input w-full bg-[#111827] border border-[#1f2937] rounded-xl px-4 py-2.5 text-gray-100 placeholder-gray-500 focus:outline-none focus:border-blue-500" />
              </div>
              <div>
                <label className="block text-gray-400 mb-1.5">Experience (Years)</label>
                <input type="text" value={doctorForm.experience} onChange={e => setDoctorForm({...doctorForm, experience: e.target.value})} className="global-modal-input w-full bg-[#111827] border border-[#1f2937] rounded-xl px-4 py-2.5 text-gray-100 placeholder-gray-500 focus:outline-none focus:border-blue-500" />
              </div>
              <div>
                <label className="block text-gray-400 mb-1.5">Consultation Fee</label>
                <input type="text" value={doctorForm.fee} onChange={e => setDoctorForm({...doctorForm, fee: e.target.value})} className="global-modal-input w-full bg-[#111827] border border-[#1f2937] rounded-xl px-4 py-2.5 text-gray-100 placeholder-gray-500 focus:outline-none focus:border-blue-500" />
              </div>
              <div>
                <label className="block text-gray-400 mb-1.5">Qualification</label>
                <input type="text" value={doctorForm.qualification} onChange={e => setDoctorForm({...doctorForm, qualification: e.target.value})} className="global-modal-input w-full bg-[#111827] border border-[#1f2937] rounded-xl px-4 py-2.5 text-gray-100 placeholder-gray-500 focus:outline-none focus:border-blue-500" />
              </div>
            </div>
          )}

          {activeModal === 'addAppointment' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
              <div>
                <label className="block text-gray-400 mb-1.5">Patient</label>
                <select value={appointmentForm.patientId} onChange={e => setAppointmentForm({...appointmentForm, patientId: e.target.value})} className="global-modal-input w-full bg-[#111827] border border-[#1f2937] rounded-xl px-4 py-2.5 text-gray-100 focus:outline-none focus:border-blue-500">
                  <option value="">Select a patient...</option>
                  {patients.map(p => (
                    <option key={p.id || p._id} value={p.id || p._id}>{p.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-gray-400 mb-1.5">Doctor</label>
                <select value={appointmentForm.doctorId} onChange={e => setAppointmentForm({...appointmentForm, doctorId: e.target.value})} className="global-modal-input w-full bg-[#111827] border border-[#1f2937] rounded-xl px-4 py-2.5 text-gray-100 focus:outline-none focus:border-blue-500">
                  <option value="">Select a doctor...</option>
                  {doctors.map(d => (
                    <option key={d.id || d._id} value={d.id || d._id}>{d.user?.name || d.name} {d.specialization ? `(${d.specialization})` : ''}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-gray-400 mb-1.5">Date</label>
                <input type="date" value={appointmentForm.appointmentDate} onChange={e => setAppointmentForm({...appointmentForm, appointmentDate: e.target.value})} className="global-modal-input w-full bg-[#111827] border border-[#1f2937] rounded-xl px-4 py-2.5 text-gray-100 placeholder-gray-500 focus:outline-none focus:border-blue-500 [color-scheme:dark]" />
              </div>
              <div>
                <label className="block text-gray-400 mb-1.5">Time</label>
                <input type="time" value={appointmentForm.appointmentTime} onChange={e => setAppointmentForm({...appointmentForm, appointmentTime: e.target.value})} className="global-modal-input w-full bg-[#111827] border border-[#1f2937] rounded-xl px-4 py-2.5 text-gray-100 placeholder-gray-500 focus:outline-none focus:border-blue-500 [color-scheme:dark]" />
              </div>
              <div className="md:col-span-2">
                <label className="block text-gray-400 mb-1.5">Reason for Visit</label>
                <input type="text" value={appointmentForm.reason} onChange={e => setAppointmentForm({...appointmentForm, reason: e.target.value})} className="global-modal-input w-full bg-[#111827] border border-[#1f2937] rounded-xl px-4 py-2.5 text-gray-100 placeholder-gray-500 focus:outline-none focus:border-blue-500" placeholder="Briefly describe the reason for appointment" />
              </div>
            </div>
          )}
        </div>

        <div className="p-6 border-t border-[#1f2937] flex justify-end gap-3 bg-[#111827]/50">
          <button onClick={closeModal} className="px-5 py-2.5 text-gray-300 hover:bg-[#1f2937] rounded-xl transition-colors font-medium text-sm">
            Cancel
          </button>
          <button 
            onClick={activeModal === 'addUser' ? handleAddUser : activeModal === 'addDoctor' ? handleAddDoctor : handleAddAppointment} 
            disabled={loading}
            className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl transition-colors font-medium text-sm disabled:opacity-50"
          >
            {loading ? 'Creating...' : 'Create Record'}
          </button>
        </div>
      </div>
    </div>
  );
}
