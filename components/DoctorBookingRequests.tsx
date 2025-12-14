
import React, { useState, useEffect } from 'react';
import Sidebar from './Sidebar';
import TopBar from './TopBar';
import { View } from '../types';
import { Check, X, Clock, Calendar, User, Loader2 } from 'lucide-react';
import { api } from '../services/api';

interface Props {
  onNavigate: (view: View) => void;
}

const DoctorBookingRequests: React.FC<Props> = ({ onNavigate }) => {
  const [lang, setLang] = useState<'en' | 'ar'>(() => 
    (localStorage.getItem('medsync_lang') as 'en' | 'ar') || 'en'
  );
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<{[key: string]: boolean}>({});

  useEffect(() => {
    const handleLangChange = () => {
      setLang((localStorage.getItem('medsync_lang') as 'en' | 'ar') || 'en');
    };
    window.addEventListener('languageChange', handleLangChange);
    
    fetchRequests();

    return () => window.removeEventListener('languageChange', handleLangChange);
  }, []);

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const data: any = await api.doctor.getRequests();
      setRequests(data || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleAccept = async (id: number | string) => {
      setActionLoading(prev => ({...prev, [`accept-${id}`]: true}));
      // Optimistically remove from list
      const previousRequests = [...requests];
      setRequests(prev => prev.filter(r => r.id !== id));

      try {
        await api.doctor.updateRequest(id, { status: 'confirmed' });
      } catch (e) {
        // Revert on failure
        setRequests(previousRequests);
        alert(lang === 'en' ? 'Action failed' : 'فشل الإجراء');
      } finally {
        setActionLoading(prev => ({...prev, [`accept-${id}`]: false}));
      }
  };

  const handleReject = async (id: number | string) => {
      // Remove confirm dialog for instant action
      setActionLoading(prev => ({...prev, [`reject-${id}`]: true}));
      
      // Optimistically remove from list
      const previousRequests = [...requests];
      setRequests(prev => prev.filter(r => r.id !== id));

      try {
          await api.doctor.updateRequest(id, { status: 'rejected' });
      } catch (e) {
          // Revert on failure
          setRequests(previousRequests);
          alert(lang === 'en' ? 'Action failed' : 'فشل الإجراء');
      } finally {
          setActionLoading(prev => ({...prev, [`reject-${id}`]: false}));
      }
  };

  const handleReschedule = async (id: number | string) => {
    const req = requests.find(r => r.id === id);
    if (!req) return;
    
    const newTime = prompt(lang === 'en' ? 'Enter new time:' : 'أدخل الوقت الجديد:', req.time);
    if (newTime && newTime !== req.time) {
        setActionLoading(prev => ({...prev, [`reschedule-${id}`]: true}));
        try {
            await api.doctor.updateRequest(id, { time: newTime });
            // Update local state to reflect new time, keep it in list
            setRequests(prev => prev.map(r => r.id === id ? { ...r, time: newTime } : r));
            alert(lang === 'en' ? 'Request rescheduled and user notified.' : 'تمت إعادة جدولة الطلب وإبلاغ المستخدم.');
        } catch (e) {
            alert('Failed to reschedule');
        } finally {
            setActionLoading(prev => ({...prev, [`reschedule-${id}`]: false}));
        }
    }
  };

  const t = {
    en: {
      title: 'Booking Requests',
      subtitle: 'Manage incoming appointment requests',
      noRequests: 'No pending requests.',
      accept: 'Accept',
      reject: 'Reject',
      reschedule: 'Reschedule',
      sent: 'Sent'
    },
    ar: {
      title: 'طلبات الحجز',
      subtitle: 'إدارة طلبات المواعيد الواردة',
      noRequests: 'لا توجد طلبات معلقة.',
      accept: 'قبول',
      reject: 'رفض',
      reschedule: 'إعادة جدولة',
      sent: 'أرسل'
    }
  }[lang];

  return (
    <div className="flex bg-gray-50 min-h-screen" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      <Sidebar userType="doctor" onNavigate={onNavigate} currentView={View.DOCTOR_BOOKING_REQUESTS} />
      <div className="flex-1 md:ms-64 transition-all">
        <TopBar userType="doctor" onNavigate={onNavigate} />
        <main className="p-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-slate-900">{t.title}</h1>
            <p className="text-slate-500 mt-2">{t.subtitle}</p>
          </div>

          {loading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="w-10 h-10 animate-spin text-blue-600" />
            </div>
          ) : (
            <div className="space-y-4">
              {requests.length > 0 ? requests.map((req) => (
                <div key={req.id} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row justify-between items-center gap-4 animate-in fade-in slide-in-from-bottom-2">
                  <div className="flex items-center gap-4 w-full md:w-auto">
                    <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 shrink-0">
                      <User className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900">{req.name}</h3>
                      <p className="text-sm text-slate-500">{req.type}</p>
                      <div className="flex gap-4 text-xs text-slate-500 mt-1">
                        <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {req.time}</span>
                        <span>{t.sent}: {req.sent}</span>
                      </div>
                      {req.note && <p className="text-xs text-slate-400 mt-1 italic">"{req.note}"</p>}
                    </div>
                  </div>
                  <div className="flex gap-2 w-full md:w-auto">
                    <button 
                      onClick={() => handleAccept(req.id)}
                      disabled={actionLoading[`accept-${req.id}`]} 
                      className="flex-1 md:flex-none px-4 py-2 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700 transition-colors flex items-center justify-center gap-1 shadow-sm"
                    >
                      {actionLoading[`accept-${req.id}`] ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />} 
                      {t.accept}
                    </button>
                    <button 
                      onClick={() => handleReschedule(req.id)} 
                      disabled={actionLoading[`reschedule-${req.id}`]}
                      className="flex-1 md:flex-none px-4 py-2 bg-white border border-slate-200 text-slate-700 rounded-lg text-sm font-medium hover:bg-slate-50 transition-colors flex items-center justify-center gap-1"
                    >
                      {actionLoading[`reschedule-${req.id}`] ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                      {t.reschedule}
                    </button>
                    <button 
                      onClick={() => handleReject(req.id)} 
                      disabled={actionLoading[`reject-${req.id}`]}
                      className="flex-1 md:flex-none px-4 py-2 bg-white border border-slate-200 text-red-600 rounded-lg text-sm font-medium hover:bg-red-50 transition-colors flex items-center justify-center gap-1"
                    >
                      {actionLoading[`reject-${req.id}`] ? <Loader2 className="w-4 h-4 animate-spin" /> : <X className="w-4 h-4" />} 
                      {t.reject}
                    </button>
                  </div>
                </div>
              )) : (
                <div className="text-center py-12 text-slate-500 bg-white rounded-xl border border-dashed border-slate-300">
                    <Check className="w-12 h-12 mx-auto mb-4 text-slate-300" />
                    {t.noRequests}
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default DoctorBookingRequests;
