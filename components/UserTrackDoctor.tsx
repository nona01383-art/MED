
import React, { useState, useEffect } from 'react';
import Sidebar from './Sidebar';
import TopBar from './TopBar';
import { View } from '../types';
import { Navigation, MessageSquare, Phone, User, Clock, MapPin, CheckCircle2, Car, Loader2, Check } from 'lucide-react';
import { api } from '../services/api';

interface Props {
  onNavigate: (view: View) => void;
}

const UserTrackDoctor: React.FC<Props> = ({ onNavigate }) => {
  const [activeTab, setActiveTab] = useState<'active' | 'history'>('active');
  const [lang, setLang] = useState<'en' | 'ar'>(() => 
    (localStorage.getItem('medsync_lang') as 'en' | 'ar') || 'en'
  );
  
  const [actionStatus, setActionStatus] = useState<{[key: string]: 'loading' | 'success' | null}>({});

  const [trackingInfo, setTrackingInfo] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const handleLangChange = () => {
      setLang((localStorage.getItem('medsync_lang') as 'en' | 'ar') || 'en');
    };
    window.addEventListener('languageChange', handleLangChange);
    return () => window.removeEventListener('languageChange', handleLangChange);
  }, []);

  useEffect(() => {
    const fetchInfo = async () => {
        try {
            const data = await api.user.getTrackingInfo();
            setTrackingInfo(data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };
    
    fetchInfo();
    
    // Poll for real-time updates every 5 seconds to simulate movement
    const interval = setInterval(fetchInfo, 5000);
    return () => clearInterval(interval);
  }, []);

  const t = {
    en: {
      title: 'Track Doctor Visit',
      subtitle: "Real-time tracking of your doctor's location and arrival time",
      activeTab: 'Active Tracking',
      historyTab: 'History',
      status: 'Status',
      onTheWay: 'On the way',
      eta: 'ETA',
      distance: 'Distance',
      yourHome: 'Your Home',
      doctorLoc: 'Doctor Location',
      getDirections: 'Get Directions',
      gettingDirections: 'Opening Maps...',
      sendMessage: 'Send Message',
      messageSent: 'Message Sent',
      sending: 'Sending...',
      docDetails: 'Doctor Details',
      callDoc: 'Call Doctor',
      genPrac: 'General Practitioner',
      apptDetails: 'Appointment Details',
      time: 'Time',
      address: 'Address',
      note: 'Note',
      vehicleInfo: 'Vehicle Information',
      vehicle: 'Vehicle',
      docVerified: 'Doctor verified',
      insCovered: 'Insurance covered',
      safetyTips: 'Safety Tips',
      tipText: 'Verify doctor ID before opening the door',
      trackingHist: 'Tracking History',
      completed: 'Completed',
      location: 'Location',
      viewDetails: 'View Details',
      derm: 'Dermatology consultation - skin examination',
      ortho: 'Orthopedic consultation - back pain assessment',
      noActive: 'No active visit to track.'
    },
    ar: {
      title: 'تتبع زيارة الطبيب',
      subtitle: 'تتبع فوري لموقع طبيبك ووقت وصوله',
      activeTab: 'تتبع نشط',
      historyTab: 'السجل',
      status: 'الحالة',
      onTheWay: 'في الطريق',
      eta: 'الوقت المتوقع',
      distance: 'المسافة',
      yourHome: 'منزلك',
      doctorLoc: 'موقع الطبيب',
      getDirections: 'الحصول على الاتجاهات',
      gettingDirections: 'جاري فتح الخرائط...',
      sendMessage: 'إرسال رسالة',
      messageSent: 'تم الإرسال',
      sending: 'جاري الإرسال...',
      docDetails: 'تفاصيل الطبيب',
      callDoc: 'اتصال بالطبيب',
      genPrac: 'ممارس عام',
      apptDetails: 'تفاصيل الموعد',
      time: 'الوقت',
      address: 'العنوان',
      note: 'ملاحظة',
      vehicleInfo: 'معلومات المركبة',
      vehicle: 'المركبة',
      docVerified: 'طبيب معتمد',
      insCovered: 'مغطى بالتأمين',
      safetyTips: 'نصائح السلامة',
      tipText: 'تحقق من هوية الطبيب قبل فتح الباب',
      trackingHist: 'سجل التتبع',
      completed: 'مكتمل',
      location: 'الموقع',
      viewDetails: 'عرض التفاصيل',
      derm: 'استشارة جلدية - فحص الجلد',
      ortho: 'استشارة عظام - تقييم آلام الظهر',
      noActive: 'لا توجد زيارة نشطة للتتبع.'
    }
  }[lang];

  const handleAction = async (action: string) => {
    if (action === 'Send Message') {
        const msg = prompt(lang === 'en' ? 'Enter message to doctor:' : 'أدخل رسالتك للطبيب:');
        if (msg) {
            setActionStatus(prev => ({...prev, message: 'loading'}));
            try {
                await api.user.sendMessageToDoctor(msg);
                setActionStatus(prev => ({...prev, message: 'success'}));
                setTimeout(() => setActionStatus(prev => ({...prev, message: null})), 2000);
            } catch (e) {
                alert('Failed to send message');
                setActionStatus(prev => ({...prev, message: null}));
            }
        }
    } else {
        // Get Directions Action
        if (trackingInfo?.address) {
            setActionStatus(prev => ({...prev, directions: 'loading'}));
            setTimeout(() => {
                const mapUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(trackingInfo.address)}`;
                window.open(mapUrl, '_blank');
                setActionStatus(prev => ({...prev, directions: null}));
            }, 800);
        }
    }
  };

  const showLocationAlert = (type: 'user' | 'doctor') => {
    if (type === 'user') {
      alert(lang === 'en' ? 'Your Location: 123 Main Street' : 'موقعك: 123 شارع رئيسي');
    } else {
      alert(lang === 'en' ? `Doctor Location: ${trackingInfo.distance}\nETA: ${trackingInfo.eta}` : `موقع الطبيب: يبعد ${trackingInfo.distance}\nالوقت المتوقع: ${trackingInfo.eta}`);
    }
  };

  return (
    <div className="flex bg-gray-50 min-h-screen" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      <Sidebar userType="user" onNavigate={onNavigate} currentView={View.USER_TRACK_DOCTOR} />
      <div className="flex-1 md:ml-64 md:rtl:mr-64 md:rtl:ml-0 transition-all">
        <TopBar userType="user" onNavigate={onNavigate} />
        
        <main className="p-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-slate-900">{t.title}</h1>
            <p className="text-slate-500 mt-2">{t.subtitle}</p>
          </div>

          <div className="flex gap-2 border-b border-slate-200 mb-8 text-sm font-medium text-slate-600">
             <button 
                onClick={() => setActiveTab('active')}
                className={`px-4 py-2 rounded-t-lg transition-colors ${activeTab === 'active' ? 'bg-blue-600 text-white' : 'hover:bg-slate-50'}`}
             >
                {t.activeTab}
             </button>
             <button 
                onClick={() => setActiveTab('history')}
                className={`px-4 py-2 rounded-t-lg transition-colors ${activeTab === 'history' ? 'bg-blue-600 text-white' : 'hover:bg-slate-50'}`}
             >
                {t.historyTab}
             </button>
          </div>

          {activeTab === 'active' && (
            loading ? (
                <div className="flex justify-center py-12">
                    <Loader2 className="w-10 h-10 animate-spin text-blue-600" />
                </div>
            ) : trackingInfo ? (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
               {/* Map & Tracking Info */}
               <div className="lg:col-span-2 space-y-6">
                  {/* Map Container */}
                  <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
                     <div className="relative h-[450px] bg-blue-50 flex items-center justify-center">
                        {/* Mock Map Grid */}
                        <div className="absolute inset-0 flex" style={{backgroundImage: "linear-gradient(to right, #e2e8f0 1px, transparent 1px), linear-gradient(to bottom, #e2e8f0 1px, transparent 1px)", backgroundSize: "40px 40px"}}></div>
                        
                        {/* Path Line Mock */}
                        <div className="absolute inset-0">
                           <svg className="w-full h-full">
                              <line 
                                x1={trackingInfo.mapPositions?.path?.x1 || "33%"} 
                                y1={trackingInfo.mapPositions?.path?.y1 || "30%"} 
                                x2={trackingInfo.mapPositions?.path?.x2 || "67%"} 
                                y2={trackingInfo.mapPositions?.path?.y2 || "65%"} 
                                stroke="#3b82f6" 
                                strokeWidth="2" 
                                strokeDasharray="5,5" 
                              />
                           </svg>
                        </div>

                        {/* User Location Pin */}
                        <div 
                          className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center cursor-pointer hover:scale-110 transition-transform"
                          style={{
                              top: trackingInfo.mapPositions?.user?.top || '30%',
                              left: trackingInfo.mapPositions?.user?.left || '33%'
                          }}
                          onClick={() => showLocationAlert('user')}
                        >
                           <div className="w-12 h-12 bg-green-500 rounded-full border-4 border-white shadow-lg flex items-center justify-center z-10">
                              <MapPin className="w-6 h-6 text-white" />
                           </div>
                           <div className="mt-2 px-3 py-1 bg-white/90 backdrop-blur rounded-lg text-xs font-bold shadow-sm text-slate-900">{t.yourHome}</div>
                        </div>

                        {/* Doctor Location Pin */}
                        <div 
                          className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center cursor-pointer hover:scale-110 transition-transform"
                          style={{
                              top: trackingInfo.mapPositions?.doctor?.top || '65%',
                              left: trackingInfo.mapPositions?.doctor?.left || '67%'
                          }}
                          onClick={() => showLocationAlert('doctor')}
                        >
                            <div className="w-12 h-12 bg-blue-600 rounded-full border-4 border-white shadow-lg flex items-center justify-center z-10 animate-pulse">
                              <User className="w-6 h-6 text-white" />
                           </div>
                           <div className="mt-2 px-3 py-1 bg-white/90 backdrop-blur rounded-lg text-xs font-bold shadow-sm text-slate-900">Dr. {trackingInfo.doctorName?.split(' ')[1] || 'Doc'}</div>
                        </div>

                        {/* Legend */}
                        <div className="absolute bottom-4 left-4 rtl:left-auto rtl:right-4 bg-white/90 backdrop-blur p-3 rounded-lg text-xs border border-slate-100 space-y-1 shadow-sm text-slate-700">
                           <div className="flex items-center gap-2"><div className="w-3 h-3 bg-green-500 rounded-full"></div> {t.yourHome}</div>
                           <div className="flex items-center gap-2"><div className="w-3 h-3 bg-blue-600 rounded-full"></div> {t.doctorLoc}</div>
                        </div>
                     </div>
                     
                     <div className="p-6 border-t border-slate-200">
                        <div className="grid grid-cols-3 gap-4 mb-6">
                           <div>
                              <p className="text-xs text-slate-500 mb-1">{t.status}</p>
                              <p className="text-lg font-bold text-blue-600">{t.onTheWay}</p>
                           </div>
                           <div>
                              <p className="text-xs text-slate-500 mb-1">{t.eta}</p>
                              <p className="text-lg font-bold text-slate-900 rtl:dir-ltr">{trackingInfo.eta}</p>
                           </div>
                           <div>
                              <p className="text-xs text-slate-500 mb-1">{t.distance}</p>
                              <p className="text-lg font-bold text-slate-900 rtl:dir-ltr">{trackingInfo.distance}</p>
                           </div>
                        </div>
                        
                        <div className="w-full bg-slate-100 h-2 rounded-full mb-6 overflow-hidden">
                           <div className="bg-gradient-to-r from-blue-500 to-green-500 h-full rounded-full rtl:bg-gradient-to-l" style={{width: '75%'}}></div>
                        </div>
                     </div>
                  </div>

                  <div className="flex gap-4">
                     <button 
                        onClick={() => handleAction('Get Directions')}
                        disabled={actionStatus.directions === 'loading'}
                        className="flex-1 py-3 bg-white border border-slate-200 rounded-xl font-medium text-slate-700 hover:bg-slate-50 transition-colors flex items-center justify-center gap-2"
                     >
                        {actionStatus.directions === 'loading' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Navigation className="w-4 h-4 rtl:ml-2 rtl:mr-0" />}
                        {actionStatus.directions === 'loading' ? t.gettingDirections : t.getDirections}
                     </button>
                     <button 
                        onClick={() => handleAction('Send Message')}
                        disabled={actionStatus.message === 'loading'}
                        className={`flex-1 py-3 border rounded-xl font-medium transition-colors flex items-center justify-center gap-2 ${actionStatus.message === 'success' ? 'bg-green-50 border-green-200 text-green-700' : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'}`}
                     >
                        {actionStatus.message === 'loading' ? <Loader2 className="w-4 h-4 animate-spin" /> : actionStatus.message === 'success' ? <Check className="w-4 h-4" /> : <MessageSquare className="w-4 h-4 rtl:ml-2 rtl:mr-0" />}
                        {actionStatus.message === 'loading' ? t.sending : actionStatus.message === 'success' ? t.messageSent : t.sendMessage}
                     </button>
                  </div>
               </div>

               {/* Right Column Info */}
               <div className="space-y-6">
                  {/* Doctor Details */}
                  <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
                     <h3 className="font-bold text-slate-900 mb-4">{t.docDetails}</h3>
                     <div className="flex items-center gap-4 mb-6">
                        <div className="w-14 h-14 bg-blue-100 rounded-full flex items-center justify-center text-blue-600">
                           <User className="w-7 h-7" />
                        </div>
                        <div>
                           <p className="font-bold text-slate-900 text-lg">{trackingInfo.doctorName}</p>
                           <p className="text-blue-600 text-sm">{trackingInfo.specialty}</p>
                        </div>
                     </div>
                     <div className="mb-6 p-3 bg-slate-50 rounded-lg border border-slate-100">
                        <p className="text-xs text-slate-500 mb-1">{t.callDoc}</p>
                        <p className="font-semibold text-slate-900 flex items-center gap-2 rtl:dir-ltr">
                           <Phone className="w-4 h-4 text-slate-400" /> {trackingInfo.phone}
                        </p>
                     </div>
                     <button 
                        onClick={() => window.open(`tel:${trackingInfo.phone}`)}
                        className="w-full py-3 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 transition-colors flex items-center justify-center gap-2 shadow-sm shadow-blue-600/20"
                     >
                        <Phone className="w-4 h-4 rtl:ml-2 rtl:mr-0" /> {t.callDoc}
                     </button>
                  </div>

                  {/* Appointment Details */}
                  <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
                     <h3 className="font-bold text-slate-900 mb-4">{t.apptDetails}</h3>
                     <div className="space-y-4">
                        <div>
                           <p className="text-xs text-slate-500 mb-1">{t.time}</p>
                           <p className="font-semibold text-slate-900 flex items-center gap-2">
                              <Clock className="w-4 h-4 text-slate-400" /> <span className="rtl:dir-ltr">{trackingInfo.appointmentTime}</span>
                           </p>
                        </div>
                        <div>
                           <p className="text-xs text-slate-500 mb-1">{t.address}</p>
                           <p className="font-semibold text-slate-900">{trackingInfo.address}</p>
                        </div>
                        <div className="bg-yellow-50 p-3 rounded-lg border border-yellow-100">
                           <p className="text-xs text-yellow-800 font-bold mb-1">{t.note}</p>
                           <p className="text-sm text-yellow-700">{trackingInfo.note}</p>
                        </div>
                     </div>
                  </div>

                  {/* Vehicle Information */}
                  <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
                     <h3 className="font-bold text-slate-900 mb-4">{t.vehicleInfo}</h3>
                     <div className="flex items-center gap-3">
                        <div className="p-2 bg-slate-100 rounded-lg">
                           <Car className="w-5 h-5 text-slate-600" />
                        </div>
                        <div>
                           <p className="text-xs text-slate-500">{t.vehicle}</p>
                           <p className="font-semibold text-slate-900">{trackingInfo.vehicle}</p>
                        </div>
                     </div>
                  </div>

                  {/* Safety Tips */}
                  <div className="bg-green-50 border border-green-100 rounded-xl p-4">
                     <div className="flex items-start gap-3">
                        <CheckCircle2 className="w-5 h-5 text-green-600 mt-0.5 shrink-0" />
                        <div>
                           <h4 className="font-bold text-green-800 text-sm">{t.safetyTips}</h4>
                           <p className="text-xs text-green-700 mt-1">{t.tipText}</p>
                           <div className="mt-2 flex gap-2 text-[10px] text-green-700 font-medium">
                              <span className="bg-green-100 px-2 py-0.5 rounded border border-green-200">{t.docVerified}</span>
                              <span className="bg-green-100 px-2 py-0.5 rounded border border-green-200">{t.insCovered}</span>
                           </div>
                        </div>
                     </div>
                  </div>
               </div>
            </div>
            ) : (
                <div className="text-center py-12 text-slate-500 bg-white rounded-xl border border-slate-200">
                    <MapPin className="w-12 h-12 mx-auto mb-4 text-slate-300" />
                    {t.noActive}
                </div>
            )
          )}

          {activeTab === 'history' && (
             <div className="space-y-6">
                <h2 className="text-2xl font-bold text-slate-900">{t.trackingHist}</h2>
                
                {/* History Item 1 */}
                <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
                   <div className="flex flex-col md:flex-row justify-between items-start mb-4">
                      <div className="flex gap-4">
                         <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center text-slate-500">
                            <User className="w-6 h-6" />
                         </div>
                         <div>
                            <h3 className="font-bold text-slate-900">Dr. Emily Rodriguez</h3>
                            <p className="text-sm text-slate-500">{t.derm}</p>
                            <p className="text-xs text-slate-400 mt-1 rtl:dir-ltr">Nov 15, 2024 • 3:00 PM</p>
                         </div>
                      </div>
                      <span className="px-3 py-1 bg-green-100 text-green-700 text-xs font-bold rounded-full mt-2 md:mt-0">{t.completed}</span>
                   </div>
                   
                   <div className="border-t border-slate-100 pt-4 mt-4">
                      <div className="flex items-center gap-2 text-sm text-slate-600">
                         <MapPin className="w-4 h-4 text-slate-400" /> 
                         <span className="font-medium">{t.location}:</span> 123 Main Street
                      </div>
                   </div>
                   
                   <div className="mt-4 flex gap-3">
                      <button className="flex-1 py-2 bg-white border border-slate-200 text-slate-700 rounded-lg text-sm font-medium hover:bg-slate-50 transition-colors">
                         {t.viewDetails}
                      </button>
                   </div>
                </div>

                {/* History Item 2 */}
                <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
                   <div className="flex flex-col md:flex-row justify-between items-start mb-4">
                      <div className="flex gap-4">
                         <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center text-slate-500">
                            <User className="w-6 h-6" />
                         </div>
                         <div>
                            <h3 className="font-bold text-slate-900">Dr. Rajesh Patel</h3>
                            <p className="text-sm text-slate-500">{t.ortho}</p>
                            <p className="text-xs text-slate-400 mt-1 rtl:dir-ltr">Oct 28, 2024 • 11:00 AM</p>
                         </div>
                      </div>
                      <span className="px-3 py-1 bg-green-100 text-green-700 text-xs font-bold rounded-full mt-2 md:mt-0">{t.completed}</span>
                   </div>
                   
                   <div className="border-t border-slate-100 pt-4 mt-4">
                      <div className="flex items-center gap-2 text-sm text-slate-600">
                         <MapPin className="w-4 h-4 text-slate-400" /> 
                         <span className="font-medium">{t.location}:</span> 123 Main Street
                      </div>
                   </div>
                   
                   <div className="mt-4 flex gap-3">
                      <button className="flex-1 py-2 bg-white border border-slate-200 text-slate-700 rounded-lg text-sm font-medium hover:bg-slate-50 transition-colors">
                         {t.viewDetails}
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

export default UserTrackDoctor;
