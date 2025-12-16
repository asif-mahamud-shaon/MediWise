'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useNotification } from '@/context/NotificationContext';
import api from '@/lib/api';
import { 
  FiCreditCard, 
  FiLock, 
  FiCheck, 
  FiArrowLeft,
  FiShield,
  FiGlobe,
  FiZap
} from 'react-icons/fi';
import { 
  SiStripe, 
  SiPaypal, 
  SiVisa, 
  SiMastercard,
  SiAmericanexpress,
  SiDiscover
} from 'react-icons/si';
import { FaRocket, FaUniversity, FaMobileAlt } from 'react-icons/fa';
import { MdPayment } from 'react-icons/md';
import Sidebar from '@/components/PatientSidebar';
import Loading from '@/components/Loading';

type PaymentMethod = 'stripe' | 'paypal' | 'razorpay' | 'bkash' | 'nagad' | 'rocket' | 'bank_transfer';

interface AppointmentDetails {
  id: string;
  doctor: {
    id: string;
    user: {
      name: string;
      email: string;
    };
    specialization: string;
    consultationFee: number;
  };
  appointmentDate: string;
  appointmentTime: string;
  reason: string;
  consultationFee: number;
}

export default function PaymentPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, loading: authLoading, logout } = useAuth();
  const { showNotification } = useNotification();
  const [appointment, setAppointment] = useState<AppointmentDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod | null>(null);
  const [error, setError] = useState('');
  const [cardDetails, setCardDetails] = useState({
    number: '',
    expiry: '',
    cvv: '',
    name: '',
  });

  const appointmentId = searchParams.get('appointmentId');

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
      return;
    }

    if (appointmentId) {
      fetchAppointmentDetails();
    } else {
      setError('No appointment ID provided');
      setLoading(false);
    }
  }, [appointmentId, user, authLoading]);

  const fetchAppointmentDetails = async () => {
    try {
      const response = await api.get(`/appointments/${appointmentId}`);
      const appointmentData = response.data.appointment;
      
      // Map the appointment data to match the expected structure
      if (appointmentData) {
        const mappedAppointment: AppointmentDetails = {
          id: appointmentData.id,
          doctor: {
            id: appointmentData.doctor?.id || '',
            user: {
              name: appointmentData.doctor?.user?.name || 'Unknown Doctor',
              email: appointmentData.doctor?.user?.email || '',
            },
            specialization: appointmentData.doctor?.specialization || 'General',
            consultationFee: parseFloat(appointmentData.doctor?.consultationFee || appointmentData.consultationFee || 0),
          },
          appointmentDate: appointmentData.appointmentDate,
          appointmentTime: appointmentData.appointmentTime,
          reason: appointmentData.reason || '',
          consultationFee: parseFloat(appointmentData.consultationFee || appointmentData.doctor?.consultationFee || 0),
        };
        setAppointment(mappedAppointment);
      }
    } catch (err: any) {
      console.error('Error fetching appointment:', err);
      setError(err.response?.data?.message || 'Failed to load appointment details');
    } finally {
      setLoading(false);
    }
  };

  const handlePayment = async () => {
    if (!selectedMethod) {
      setError('Please select a payment method');
      return;
    }

    setProcessing(true);
    setError('');

    try {
      const response = await api.post('/payments/appointment', {
        appointmentId: appointment?.id,
        paymentMethod: selectedMethod,
        amount: appointment?.consultationFee,
        cardDetails: selectedMethod === 'stripe' ? cardDetails : undefined,
      });

      if (response.data.success) {
        showNotification('Payment successful! Your appointment is confirmed.', 'success');
        router.push(`/patient/appointments?payment=success&id=${appointment?.id}`);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Payment failed. Please try again.');
    } finally {
      setProcessing(false);
    }
  };

  const formatCardNumber = (value: string) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    const matches = v.match(/\d{4,16}/g);
    const match = (matches && matches[0]) || '';
    const parts = [];
    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4));
    }
    if (parts.length) {
      return parts.join(' ');
    } else {
      return v;
    }
  };

  const formatExpiry = (value: string) => {
    const v = value.replace(/\D/g, '');
    if (v.length >= 2) {
      return v.substring(0, 2) + '/' + v.substring(2, 4);
    }
    return v;
  };

  if (authLoading || loading) {
    return <Loading />;
  }

  if (!user) {
    return null;
  }

  if (error && !appointment) {
    return (
      <div className="flex min-h-screen">
        <Sidebar user={user || null} logout={logout || (() => {})} />
        <main className="ml-64 flex-1 p-8">
          <div className="max-w-2xl mx-auto">
            <div className="bg-red-50 border border-red-200 rounded-lg p-6">
              <p className="text-red-700">{error}</p>
              <button
                onClick={() => router.back()}
                className="mt-4 text-teal-600 hover:underline"
              >
                ← Go Back
              </button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (!appointment) {
    return <Loading />;
  }

  const paymentMethods = [
    {
      id: 'stripe' as PaymentMethod,
      name: 'Credit/Debit Card',
      icon: <SiStripe className="w-8 h-8" />,
      description: 'Visa, Mastercard, Amex, Discover',
      color: 'from-indigo-500 to-purple-600',
      popular: true,
    },
    {
      id: 'paypal' as PaymentMethod,
      name: 'PayPal',
      icon: <SiPaypal className="w-8 h-8" />,
      description: 'Pay with your PayPal account',
      color: 'from-blue-500 to-blue-700',
      popular: true,
    },
    {
      id: 'razorpay' as PaymentMethod,
      name: 'Razorpay',
      icon: <MdPayment className="w-8 h-8" />,
      description: 'UPI, Cards, Netbanking',
      color: 'from-orange-500 to-red-600',
      popular: false,
    },
    {
      id: 'bkash' as PaymentMethod,
      name: 'bKash',
      icon: <FaMobileAlt className="w-8 h-8" />,
      description: 'Mobile Banking',
      color: 'from-pink-500 to-pink-700',
      popular: false,
    },
    {
      id: 'nagad' as PaymentMethod,
      name: 'Nagad',
      icon: <FiZap className="w-8 h-8" />,
      description: 'Mobile Banking',
      color: 'from-green-500 to-green-700',
      popular: false,
    },
    {
      id: 'rocket' as PaymentMethod,
      name: 'Rocket',
      icon: <FaRocket className="w-8 h-8" />,
      description: 'Mobile Banking',
      color: 'from-yellow-500 to-orange-600',
      popular: false,
    },
    {
      id: 'bank_transfer' as PaymentMethod,
      name: 'Bank Transfer',
      icon: <FaUniversity className="w-8 h-8" />,
      description: 'Direct bank transfer',
      color: 'from-gray-500 to-gray-700',
      popular: false,
    },
  ];

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-indigo-50">
      <Sidebar user={user || null} logout={logout || (() => {})} />
      <main className="ml-64 flex-1 p-8">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <button
              onClick={() => router.back()}
              className="flex items-center gap-2 text-gray-600 hover:text-teal-600 mb-4 transition-colors"
            >
              <FiArrowLeft className="w-5 h-5" />
              <span>Back to Booking</span>
            </button>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">Complete Your Payment</h1>
            <p className="text-gray-600">Secure payment powered by global payment gateways</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Column - Payment Methods */}
            <div className="lg:col-span-2 space-y-6">
              {/* Security Badge */}
              <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
                <div className="flex items-center gap-3 mb-4">
                  <FiShield className="w-6 h-6 text-green-500" />
                  <span className="font-semibold text-gray-900">Secure Payment</span>
                </div>
                <p className="text-sm text-gray-600">
                  Your payment is encrypted and secure. We accept all major payment methods worldwide.
                </p>
              </div>

              {/* Payment Methods */}
              <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
                <h2 className="text-xl font-bold text-gray-900 mb-6">Select Payment Method</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {paymentMethods.map((method) => (
                    <button
                      key={method.id}
                      onClick={() => setSelectedMethod(method.id)}
                      className={`relative p-6 rounded-xl border-2 transition-all duration-300 transform hover:scale-105 ${
                        selectedMethod === method.id
                          ? 'border-teal-500 bg-gradient-to-br ' + method.color + ' text-white shadow-xl'
                          : 'border-gray-200 bg-white hover:border-teal-300 text-gray-900'
                      }`}
                    >
                      {method.popular && (
                        <span className="absolute top-2 right-2 bg-yellow-400 text-yellow-900 text-xs font-bold px-2 py-1 rounded-full">
                          Popular
                        </span>
                      )}
                      <div className="flex flex-col items-center gap-3">
                        <div className={selectedMethod === method.id ? 'text-white' : 'text-gray-600'}>
                          {method.icon}
                        </div>
                        <div className="text-center">
                          <div className={`font-bold text-lg ${selectedMethod === method.id ? 'text-white' : 'text-gray-900'}`}>
                            {method.name}
                          </div>
                          <div className={`text-xs mt-1 ${selectedMethod === method.id ? 'text-white/90' : 'text-gray-500'}`}>
                            {method.description}
                          </div>
                        </div>
                        {selectedMethod === method.id && (
                          <FiCheck className="w-6 h-6 text-white" />
                        )}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Card Details Form (for Stripe) */}
              {selectedMethod === 'stripe' && (
                <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100 animate-fadeIn">
                  <h3 className="text-lg font-bold text-gray-900 mb-4">Card Details</h3>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Card Number
                      </label>
                      <div className="relative">
                        <input
                          type="text"
                          maxLength={19}
                          value={cardDetails.number}
                          onChange={(e) => setCardDetails({ ...cardDetails, number: formatCardNumber(e.target.value) })}
                          placeholder="1234 5678 9012 3456"
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                        />
                        <div className="absolute right-3 top-3 flex gap-2">
                          <SiVisa className="w-6 h-6 text-blue-600" />
                          <SiMastercard className="w-6 h-6 text-red-600" />
                          <SiAmericanexpress className="w-6 h-6 text-blue-500" />
                          <SiDiscover className="w-6 h-6 text-orange-600" />
                        </div>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Expiry Date
                        </label>
                        <input
                          type="text"
                          maxLength={5}
                          value={cardDetails.expiry}
                          onChange={(e) => setCardDetails({ ...cardDetails, expiry: formatExpiry(e.target.value) })}
                          placeholder="MM/YY"
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          CVV
                        </label>
                        <input
                          type="text"
                          maxLength={4}
                          value={cardDetails.cvv}
                          onChange={(e) => setCardDetails({ ...cardDetails, cvv: e.target.value.replace(/\D/g, '') })}
                          placeholder="123"
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Cardholder Name
                      </label>
                      <input
                        type="text"
                        value={cardDetails.name}
                        onChange={(e) => setCardDetails({ ...cardDetails, name: e.target.value })}
                        placeholder="John Doe"
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Mobile Banking Forms */}
              {(selectedMethod === 'bkash' || selectedMethod === 'nagad' || selectedMethod === 'rocket') && (
                <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100 animate-fadeIn">
                  <h3 className="text-lg font-bold text-gray-900 mb-4">
                    {selectedMethod === 'bkash' ? 'bKash' : selectedMethod === 'nagad' ? 'Nagad' : 'Rocket'} Payment
                  </h3>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Mobile Number
                      </label>
                      <input
                        type="tel"
                        placeholder="01XXXXXXXXX"
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        PIN
                      </label>
                      <input
                        type="password"
                        placeholder="Enter your PIN"
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Error Message */}
              {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <p className="text-red-700 text-sm">{error}</p>
                </div>
              )}

              {/* Pay Button */}
              <button
                onClick={handlePayment}
                disabled={!selectedMethod || processing}
                className="w-full bg-gradient-to-r from-teal-500 to-teal-600 text-white font-bold py-4 px-6 rounded-xl shadow-lg hover:from-teal-600 hover:to-teal-700 transform hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-3"
              >
                {processing ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Processing...</span>
                  </>
                ) : (
                  <>
                    <FiLock className="w-5 h-5" />
                    <span>Pay ${appointment.consultationFee.toFixed(2)}</span>
                  </>
                )}
              </button>
            </div>

            {/* Right Column - Order Summary */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100 sticky top-8">
                <h2 className="text-xl font-bold text-gray-900 mb-6">Appointment Summary</h2>
                
                {/* Doctor Info */}
                <div className="flex items-start gap-4 mb-6 pb-6 border-b border-gray-200">
                  <div className="w-16 h-16 bg-gradient-to-br from-teal-400 to-teal-600 rounded-full flex items-center justify-center text-white font-bold text-xl">
                    {appointment.doctor.user.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1">
                    <h3 className="font-bold text-gray-900">{appointment.doctor.user.name}</h3>
                    <p className="text-sm text-gray-600">{appointment.doctor.specialization}</p>
                  </div>
                </div>

                {/* Appointment Details */}
                <div className="space-y-4 mb-6">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Date</span>
                    <span className="font-semibold text-gray-900">
                      {new Date(appointment.appointmentDate).toLocaleDateString('en-US', {
                        weekday: 'long',
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Time</span>
                    <span className="font-semibold text-gray-900">{appointment.appointmentTime}</span>
                  </div>
                  {appointment.reason && (
                    <div className="pt-4 border-t border-gray-200">
                      <span className="text-gray-600 text-sm">Reason</span>
                      <p className="text-sm text-gray-900 mt-1">{appointment.reason}</p>
                    </div>
                  )}
                </div>

                {/* Price Breakdown */}
                <div className="space-y-3 pt-6 border-t border-gray-200">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Consultation Fee</span>
                    <span className="font-semibold text-gray-900">${appointment.consultationFee.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between items-center pt-3 border-t border-gray-200">
                    <span className="text-lg font-bold text-gray-900">Total</span>
                    <span className="text-2xl font-bold text-teal-600">${appointment.consultationFee.toFixed(2)}</span>
                  </div>
                </div>

                {/* Security Features */}
                <div className="mt-6 pt-6 border-t border-gray-200">
                  <div className="flex items-center gap-2 text-sm text-gray-600 mb-2">
                    <FiLock className="w-4 h-4" />
                    <span>256-bit SSL Encryption</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600 mb-2">
                    <FiShield className="w-4 h-4" />
                    <span>Secure Payment Gateway</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <FiGlobe className="w-4 h-4" />
                    <span>Global Payment Support</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

