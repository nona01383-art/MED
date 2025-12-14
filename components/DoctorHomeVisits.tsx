
import React, { useState, useEffect } from 'react';
import Sidebar from './Sidebar';
import TopBar from './TopBar';
import { View } from '../types';
import { MapPin, Phone, MessageSquare, Navigation, Calendar, Clock, CheckCircle2, Loader2 } from 'lucide-react';
import { api } from '../services/api';

interface Props {
  onNavigate: (view: View) => void;
}

const DoctorHomeVisits: React.FC<Props> = ({ onNavigate }) => {
  const [lang, setLang] = useState<'en' | 'ar'>(() => 
    (localStorage.getItem('medsync_lang') as 'en' | 'ar') || 'en'
  );

  const [visits, setVisits] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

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
      const data = await api.doctor.getHomeVisits();
      setVisits(data as any[]);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleNavigate = (address: string) => {
    const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
    window.open(url, '_blank');
  };

  const handleCall = () => {
    window.location.href = 'tel:+1234567890';
  };

  const handleMessage = async (name: string) => {
    const msg = prompt(lang === 'en' ? `Send message to ${name}:` : `إرسال رسالة إلى ${name}:`);
    if (msg) {
        try {
            await api.doctor.sendMessage(name, msg);
            alert(lang === 'en' ? 'Message sent successfully' : 'تم إرسال الرسالة بنجاح');
        } catch (e) {
            alert('Failed to send message');
        }
    }
  };

  const handleComplete = async (id: number) => {
    if (confirm(lang === 'en' ? 'Mark this visit as completed?' : 'هل تريد تحديد هذه الزيارة كمكتملة؟')) {
      await api.doctor.updateHomeVisit(id, { status: 'completed' });
      await fetchVisits();
    }
  };

  const showVisitDetails = (visit: any) => {
    alert(lang === 'en' 
      ? `Patient: ${visit.name}\nAddress: ${visit.address}\nTime: ${visit.time}\nStatus: ${visit.status}` 
      : `المريض: ${visit.name}\nالعنوان: ${visit.address}\nالوقت: ${visit.time}\nالحالة: ${visit.status}`
    );
  }

  const t = {
    en: {
      title: 'Home Visits Map',
      subtitle: 'View all patient home visit locations and manage visits',
      locations: 'Visit Locations',
      scheduled: 'Scheduled Home Visits',
      navigate: 'Navigate',
      call: 'Call',
      message: 'Message',
      today: 'Today',
      tomorrow: 'Tomorrow',
      away: 'away',
      confirmed: 'Confirmed Visits',
      pendingConf: 'Pending Confirmation',
      currentLoc: 'Your Current Location',
      scheduledStatus: 'scheduled',
      pendingStatus: 'pending',
      completedStatus: 'completed',
      markComplete: 'Mark Complete'
    },
    ar: {
      title: 'خريطة الزيارات المنزلية',
      subtitle: 'عرض جميع مواقع زيارات المرضى وإدارتها',
      locations: 'مواقع الزيارة',
      scheduled: 'الزيارات المنزلية المجدولة',
      navigate: 'الملاحة',
      call: 'اتصال',
      message: 'رسالة',
      today: 'اليوم',
      tomorrow: 'غداً',
      away: 'يبعد',
      confirmed: 'زيارات مؤكدة',
      pendingConf: 'بانتظار التأكيد',
      currentLoc: 'موقعك الحالي',
      scheduledStatus: 'مجدول',
      pendingStatus: 'معلق',
      completedStatus: 'مكتمل',
      markComplete: 'تحديد كمكتمل'
    }
  }[lang];

  return (
    <div className="flex bg-gray-50 min-h-screen" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      <Sidebar userType="doctor" onNavigate={onNavigate} currentView={View.DOCTOR_HOME_VISITS} />
      <div className="flex-1 md:ml-64 md:rtl:mr-64 md:rtl:ml-0 transition-all">
        <TopBar userType="doctor" onNavigate={onNavigate} />
        
        <main className="p-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-slate-900">{t.title}</h1>
            <p className="text-slate-500 mt-2">{t.subtitle}</p>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 shadow-sm mb-8 p-6">
             <h3 className="text-lg font-semibold text-slate-900 mb-4">{t.locations}</h3>
             <div className="relative w-full h-96 bg-blue-50 rounded-xl overflow-hidden border border-slate-200 flex items-center justify-center bg-slate-100 group">
                 {/* Placeholder for map */}
                 <div className="absolute inset-0 flex items-center justify-center opacity-10" style={{backgroundImage: "radial-gradient(#cbd5e1 2px, transparent 2px)", backgroundSize: "30px 30px"}}></div>
                 
                 {/* Map Points from state */}
                 {visits.slice(0, 3).map((v, i) => (
                    <div 
                      key={v.id} 
                      className={`absolute w-8 h-8 rounded-full border-2 border-white shadow-lg flex items-center justify-center text-white font-bold text-xs cursor-pointer hover:scale-110 transition-transform z-10 ${v.status === 'pending' ? 'bg-yellow-500' : 'bg-blue-500'}`} 
                      style={{ top: v.mapPosition?.top || `${35 + i * 10}%`, left: v.mapPosition?.left || `${25 + i * 20}%` }}
                      title={v.name}
                      onClick={() => showVisitDetails(v)}
                    >
                      {i + 1}
                    </div>
                 ))}
                
                <div className="absolute bottom-4 left-4 bg-white/90 backdrop-blur p-3 rounded-lg shadow-sm text-xs space-y-2 border border-slate-100 rtl:right-4 rtl:left-auto z-20">
                   <div className="flex items-center gap-2"><span className="w-3 h-3 bg-blue-500 rounded-full block"></span>{t.confirmed}</div>
                   <div className="flex items-center gap-2"><span className="w-3 h-3 bg-yellow-500 rounded-full block"></span>{t.pendingConf}</div>
                   <div className="flex items-center gap-2"><span className="w-3 h-3 bg-green-500 rounded-full block"></span>{t.currentLoc}</div>
                </div>
             </div>
          </div>

          {loading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="w-10 h-10 animate-spin text-blue-600" />
            </div>
          ) : (
            <div className="mb-8">
               <h2 className="text-xl font-bold text-slate-900 mb-4">{t.scheduled} ({visits.filter(v => v.status !== 'completed').length})</h2>
               <div className="space-y-4">
                  {visits.map((visit) => (
                    <div key={visit.id} className={`bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4 transition-all hover:shadow-md ${visit.status === 'completed' ? 'opacity-70 bg-slate-50' : ''}`}>
                       <div className="flex items-start gap-4 w-full md:w-auto">
                          <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${visit.seed}`} alt={visit.name} className="w-12 h-12 rounded-full bg-slate-100" />
                          <div>
                             <div className="flex items-center gap-2 mb-1">
                                <h4 className="font-semibold text-slate-900">{visit.name}</h4>
                                <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${
                                  visit.status === 'completed' ? 'bg-green-100 text-green-700' :
                                  visit.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                                  'bg-blue-100 text-blue-700'
                                }`}>
                                  {visit.status === 'completed' ? t.completedStatus :
                                   visit.status === 'pending' ? t.pendingStatus : t.scheduledStatus}
                                </span>
                             </div>
                             <div className="space-y-1 text-sm text-slate-500">
                                <div className="flex items-start gap-2">
                                   <MapPin className="w-4 h-4 mt-0.5 shrink-0" />
                                   <span className="rtl:text-right">{visit.address}</span>
                                </div>
                                <div className="flex items-center gap-4 flex-wrap">
                                   <span className="flex items-center gap-1"><Calendar className="w-4 h-4" /> {visit.date === new Date().toISOString().split('T')[0] ? t.today : t.tomorrow}</span>
                                   <span className="flex items-center gap-1"><Clock className="w-4 h-4" /> <span className="rtl:dir-ltr">{visit.time}</span></span>
                                   <span className="flex items-center gap-1"><Navigation className="w-4 h-4" /> <span className="rtl:dir-ltr">{visit.distance}</span> {t.away}</span>
                                </div>
                             </div>
                          </div>
                       </div>
                       <div className="flex flex-col gap-2 w-full md:w-auto min-w-[140px]">
                          {visit.status === 'completed' ? (
                            <button disabled className="flex items-center justify-center gap-2 px-4 py-2 bg-green-50 text-green-700 rounded-lg text-sm font-medium border border-green-100">
                               <CheckCircle2 className="w-4 h-4" /> {t.completedStatus}
                            </button>
                          ) : (
                            <>
                              <button 
                                onClick={() => handleNavigate(visit.address)}
                                className="flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
                              >
                                 <Navigation className="w-4 h-4" /> {t.navigate}
                              </button>
                              <div className="flex gap-2">
                                 <button onClick={handleCall} className="flex-1 flex items-center justify-center gap-2 py-2 bg-gray-50 border border-slate-200 rounded-lg text-sm font-medium hover:bg-slate-100">
                                    <Phone className="w-4 h-4" />
                                 </button>
                                 <button onClick={() => handleMessage(visit.name)} className="flex-1 flex items-center justify-center gap-2 py-2 bg-gray-50 border border-slate-200 rounded-lg text-sm font-medium hover:bg-slate-100">
                                    <MessageSquare className="w-4 h-4" />
                                 </button>
                              </div>
                              {visit.status === 'scheduled' && (
                                <button 
                                  onClick={() => handleComplete(visit.id)}
                                  className="flex items-center justify-center gap-2 px-4 py-2 bg-white border border-green-600 text-green-600 rounded-lg text-sm font-medium hover:bg-green-50 transition-colors mt-1"
                                >
                                   <CheckCircle2 className="w-4 h-4" /> {t.markComplete}
                                </button>
                              )}
                            </>
                          )}
                       </div>
                    </div>
                  ))}
               </div>
            </div>
          )}

        </main>
      </div>
    </div>
  );
};

export default DoctorHomeVisits;
