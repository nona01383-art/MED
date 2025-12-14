import React, { useState, useEffect } from 'react';
import Sidebar from './Sidebar';
import TopBar from './TopBar';
import { View } from '../types';
import { Navigation, Calendar, Clock, Loader2, MapPin } from 'lucide-react';
import { api } from '../services/api';

interface Props {
  onNavigate: (view: View) => void;
}

const UserHomeVisit: React.FC<Props> = ({ onNavigate }) => {
  const [lang, setLang] = useState<'en' | 'ar'>(() => 
    (localStorage.getItem('medsync_lang') as 'en' | 'ar') || 'en'
  );
  const [allVisits, setAllVisits] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const handleLangChange = () => {
      setLang((localStorage.getItem('medsync_lang') as 'en' | 'ar') || 'en');
    };
    window.addEventListener('languageChange', handleLangChange);
    
    fetchData();

    return () => window.removeEventListener('languageChange', handleLangChange);
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const data: any = await api.user.getBookedHomeVisits();
      setAllVisits(data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleReschedule = async (id: number) => {
    const visit = allVisits.find(v => v.id === id);
    const newDate = prompt(
        lang === 'en' ? 'Enter new date (YYYY-MM-DD):' : 'أدخل التاريخ الجديد (YYYY-MM-DD):', 
        visit?.date
    );
    if (newDate) {
        const newTime = prompt(
            lang === 'en' ? 'Enter new time:' : 'أدخل الوقت الجديد:', 
            visit?.time || '09:00 AM'
        );
        if (newTime) {
            try {
                await api.user.updateHomeVisit(id, { date: newDate, time: newTime });
                await fetchData();
                alert(lang === 'en' ? 'Visit rescheduled successfully' : 'تم إعادة جدولة الزيارة بنجاح');
            } catch (e) {
                console.error(e);
                alert('Failed to reschedule');
            }
        }
    }
  };

  const handleCancel = async (id: number) => {
      if(confirm(lang === 'en' ? 'Cancel this visit?' : 'إلغاء هذه الزيارة؟')) {
          try {
              await api.user.cancelHomeVisit(id);
              fetchData();
          } catch(e) {
              alert('Failed to cancel');
          }
      }
  };

  const t = {
    en: {
      title: 'Home Visits',
      subtitle: 'Manage your scheduled home visits',
      noVisits: 'No home visits scheduled.',
      reschedule: 'Reschedule',
      cancel: 'Cancel',
      status: 'Status'
    },
    ar: {
      title: 'زيارات منزلية',
      subtitle: 'إدارة زياراتك المنزلية المجدولة',
      noVisits: 'لا توجد زيارات منزلية مجدولة.',
      reschedule: 'إعادة جدولة',
      cancel: 'إلغاء',
      status: 'الحالة'
    }
  }[lang];

  return (
    <div className="flex bg-gray-50 min-h-screen" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      <Sidebar userType="user" onNavigate={onNavigate} currentView={View.USER_HOME_VISIT} />
      <div className="flex-1 md:ms-64 transition-all">
        <TopBar userType="user" onNavigate={onNavigate} />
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
              {allVisits.length > 0 ? allVisits.map((visit) => (
                <div key={visit.id} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row justify-between items-center gap-4">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center text-purple-600">
                      <Navigation className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900">{visit.name}</h3>
                      <p className="text-sm text-slate-500">{visit.address}</p>
                      <div className="flex gap-4 text-xs text-slate-500 mt-1">
                        <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {visit.date}</span>
                        <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {visit.time}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <span className="px-3 py-1 bg-gray-100 rounded-full text-xs font-medium text-slate-600 self-center">{visit.status}</span>
                    {visit.status !== 'cancelled' && (
                        <>
                        <button onClick={() => handleReschedule(visit.id)} className="px-4 py-2 bg-white border border-slate-200 text-slate-700 rounded-lg text-sm font-medium hover:bg-slate-50 transition-colors">
                        {t.reschedule}
                        </button>
                        <button onClick={() => handleCancel(visit.id)} className="px-4 py-2 bg-white border border-slate-200 text-red-600 rounded-lg text-sm font-medium hover:bg-red-50 transition-colors">
                        {t.cancel}
                        </button>
                        </>
                    )}
                  </div>
                </div>
              )) : (
                <div className="text-center py-12 text-slate-500">{t.noVisits}</div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default UserHomeVisit;