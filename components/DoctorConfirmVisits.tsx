
import React, { useState, useEffect } from 'react';
import Sidebar from './Sidebar';
import TopBar from './TopBar';
import { View } from '../types';
import { Check, X, MapPin, Calendar, Clock, Loader2, Edit3, AlertCircle } from 'lucide-react';
import { api } from '../services/api';

interface Props {
  onNavigate: (view: View) => void;
}

const DoctorConfirmVisits: React.FC<Props> = ({ onNavigate }) => {
  const [lang, setLang] = useState<'en' | 'ar'>(() => 
    (localStorage.getItem('medsync_lang') as 'en' | 'ar') || 'en'
  );
  const [pendingVisits, setPendingVisits] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<{[key: string]: boolean}>({});
  
  // Reschedule Modal State
  const [rescheduleVisit, setRescheduleVisit] = useState<any | null>(null);
  const [newDate, setNewDate] = useState('');
  const [newTime, setNewTime] = useState('');

  useEffect(() => {
    const handleLangChange = () => {
      setLang((localStorage.getItem('medsync_lang') as 'en' | 'ar') || 'en');
    };
    window.addEventListener('languageChange', handleLangChange);
    
    fetchVisits();

    return () => window.removeEventListener('languageChange', handleLangChange);
  }, []);

  const fetchVisits = async () => {
    setLoading(true);
    try {
      const data: any = await api.doctor.getHomeVisits();
      // Filter for pending status to match the requirement "Review and confirm pending requests"
      setPendingVisits(data.filter((v: any) => v.status === 'pending') || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleConfirm = async (id: number) => {
      setActionLoading(prev => ({ ...prev, [`confirm-${id}`]: true }));
      // Optimistic update
      const previousVisits = [...pendingVisits];
      setPendingVisits(prev => prev.filter(v => v.id !== id));

      try {
        await api.doctor.updateHomeVisit(id, { status: 'scheduled' });
      } catch (e) {
        // Revert
        setPendingVisits(previousVisits);
        alert(lang === 'en' ? 'Failed to confirm visit' : 'فشل تأكيد الزيارة');
      } finally {
        setActionLoading(prev => ({ ...prev, [`confirm-${id}`]: false }));
      }
  };

  const handleReject = async (id: number) => {
      // Remove confirm dialog
      setActionLoading(prev => ({ ...prev, [`reject-${id}`]: true }));
      
      // Optimistic update
      const previousVisits = [...pendingVisits];
      setPendingVisits(prev => prev.filter(v => v.id !== id));

      try {
          await api.doctor.updateHomeVisit(id, { status: 'cancelled' });
      } catch (e) {
          // Revert
          setPendingVisits(previousVisits);
          alert(lang === 'en' ? 'Failed to reject visit' : 'فشل رفض الزيارة');
      } finally {
          setActionLoading(prev => ({ ...prev, [`reject-${id}`]: false }));
      }
  };

  const openRescheduleModal = (visit: any) => {
    setRescheduleVisit(visit);
    setNewDate(visit.date); // Pre-fill current date
    setNewTime(visit.time); // Pre-fill current time
  };

  const handleRescheduleSubmit = async () => {
    if (!rescheduleVisit || !newDate || !newTime) return;
    
    const id = rescheduleVisit.id;
    setActionLoading(prev => ({ ...prev, [`reschedule-${id}`]: true }));
    
    try {
        await api.doctor.updateHomeVisit(id, { date: newDate, time: newTime });
        // Dynamic Update: Update the specific item in the list with new details but keep it pending for review
        setPendingVisits(prev => prev.map(v => v.id === id ? { ...v, date: newDate, time: newTime } : v));
        setRescheduleVisit(null);
        alert(lang === 'en' ? 'Visit rescheduled successfully.' : 'تم إعادة جدولة الزيارة بنجاح.');
    } catch (e) {
        alert(lang === 'en' ? 'Failed to reschedule' : 'فشل إعادة الجدولة');
    } finally {
        setActionLoading(prev => ({ ...prev, [`reschedule-${id}`]: false }));
    }
  };

  const t = {
    en: {
      title: 'Confirm Home Visits',
      subtitle: 'Review and confirm pending home visit requests',
      noVisits: 'No pending visits.',
      confirm: 'Confirm',
      reject: 'Reject',
      reschedule: 'Reschedule',
      address: 'Address',
      date: 'Date',
      time: 'Time',
      cancel: 'Cancel',
      save: 'Save Changes',
      rescheduleTitle: 'Reschedule Visit',
      rescheduleDesc: 'Choose a new date and time for this home visit.'
    },
    ar: {
      title: 'تأكيد الزيارات المنزلية',
      subtitle: 'مراجعة وتأكيد طلبات الزيارات المنزلية المعلقة',
      noVisits: 'لا توجد زيارات معلقة.',
      confirm: 'تأكيد',
      reject: 'رفض',
      reschedule: 'إعادة جدولة',
      address: 'العنوان',
      date: 'التاريخ',
      time: 'الوقت',
      cancel: 'إلغاء',
      save: 'حفظ التغييرات',
      rescheduleTitle: 'إعادة جدولة الزيارة',
      rescheduleDesc: 'اختر تاريخاً ووقتاً جديدين لهذه الزيارة المنزلية.'
    }
  }[lang];

  return (
    <div className="flex bg-gray-50 min-h-screen" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      <Sidebar userType="doctor" onNavigate={onNavigate} currentView={View.DOCTOR_CONFIRM_VISITS} />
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
              {pendingVisits.length > 0 ? pendingVisits.map((visit) => (
                <div key={visit.id} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row justify-between items-center gap-6 animate-in fade-in slide-in-from-bottom-2">
                  <div className="flex items-start gap-4 w-full md:w-auto">
                    <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center text-purple-600 shrink-0">
                      <MapPin className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900 text-lg">{visit.name}</h3>
                      <p className="text-sm text-slate-500 mb-2">{visit.address}</p>
                      <div className="flex flex-wrap gap-4 text-sm text-slate-600">
                        <span className="flex items-center gap-1.5 bg-slate-50 px-2 py-1 rounded-lg border border-slate-100"><Calendar className="w-4 h-4 text-blue-500" /> {visit.date}</span>
                        <span className="flex items-center gap-1.5 bg-slate-50 px-2 py-1 rounded-lg border border-slate-100"><Clock className="w-4 h-4 text-orange-500" /> <span className="rtl:dir-ltr">{visit.time}</span></span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex gap-2 w-full md:w-auto">
                    <button 
                        onClick={() => handleConfirm(visit.id)} 
                        disabled={actionLoading[`confirm-${visit.id}`]}
                        className="flex-1 md:flex-none px-5 py-2.5 bg-green-600 text-white rounded-xl text-sm font-medium hover:bg-green-700 transition-colors flex items-center justify-center gap-2 shadow-sm shadow-green-600/20"
                    >
                      {actionLoading[`confirm-${visit.id}`] ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />} 
                      {t.confirm}
                    </button>
                    <button 
                        onClick={() => openRescheduleModal(visit)}
                        disabled={actionLoading[`reschedule-${visit.id}`]}
                        className="flex-1 md:flex-none px-5 py-2.5 bg-white border border-slate-200 text-slate-700 rounded-xl text-sm font-medium hover:bg-slate-50 transition-colors flex items-center justify-center gap-2"
                    >
                        <Edit3 className="w-4 h-4" />
                        {t.reschedule}
                    </button>
                    <button 
                        onClick={() => handleReject(visit.id)} 
                        disabled={actionLoading[`reject-${visit.id}`]}
                        className="flex-1 md:flex-none px-5 py-2.5 bg-white border border-slate-200 text-red-600 rounded-xl text-sm font-medium hover:bg-red-50 transition-colors flex items-center justify-center gap-2"
                    >
                      {actionLoading[`reject-${visit.id}`] ? <Loader2 className="w-4 h-4 animate-spin" /> : <X className="w-4 h-4" />} 
                      {t.reject}
                    </button>
                  </div>
                </div>
              )) : (
                <div className="text-center py-16 text-slate-500 bg-white rounded-2xl border border-dashed border-slate-300">
                    <Check className="w-12 h-12 mx-auto mb-4 text-slate-300" />
                    {t.noVisits}
                </div>
              )}
            </div>
          )}

          {/* Reschedule Modal */}
          {rescheduleVisit && (
            <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in duration-200">
                <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl p-6 animate-in zoom-in-95 duration-200">
                    <div className="flex justify-between items-center mb-4">
                        <div>
                            <h3 className="text-xl font-bold text-slate-900">{t.rescheduleTitle}</h3>
                            <p className="text-sm text-slate-500 mt-1">{t.rescheduleDesc}</p>
                        </div>
                        <button onClick={() => setRescheduleVisit(null)} className="p-1 hover:bg-slate-100 rounded-full transition-colors">
                            <X className="w-5 h-5 text-slate-500" />
                        </button>
                    </div>
                    
                    <div className="bg-blue-50 p-4 rounded-xl mb-6 flex items-start gap-3">
                        <AlertCircle className="w-5 h-5 text-blue-600 mt-0.5" />
                        <div>
                            <p className="font-semibold text-blue-900">{rescheduleVisit.name}</p>
                            <p className="text-sm text-blue-700">{rescheduleVisit.address}</p>
                        </div>
                    </div>

                    <div className="space-y-4 mb-6">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">{t.date}</label>
                            <input 
                                type="date" 
                                value={newDate}
                                onChange={(e) => setNewDate(e.target.value)}
                                className="w-full px-4 py-2 bg-gray-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">{t.time}</label>
                            <input 
                                type="text" 
                                value={newTime}
                                onChange={(e) => setNewTime(e.target.value)}
                                placeholder="11:00 AM"
                                className="w-full px-4 py-2 bg-gray-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                            />
                        </div>
                    </div>

                    <div className="flex gap-3">
                        <button 
                            onClick={() => setRescheduleVisit(null)}
                            className="flex-1 py-2.5 border border-slate-200 text-slate-700 rounded-xl font-medium hover:bg-slate-50 transition-colors"
                        >
                            {t.cancel}
                        </button>
                        <button 
                            onClick={handleRescheduleSubmit}
                            className="flex-1 py-2.5 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 transition-colors shadow-sm"
                        >
                            {t.save}
                        </button>
                    </div>
                </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default DoctorConfirmVisits;
