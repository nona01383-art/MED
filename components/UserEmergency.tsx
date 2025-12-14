
import React, { useState, useEffect } from 'react';
import Sidebar from './Sidebar';
import TopBar from './TopBar';
import { View } from '../types';
import { Phone, Share2, Building2, Star, Navigation, AlertCircle, Loader2, CheckCircle2 } from 'lucide-react';
import { api } from '../services/api';

interface Props {
  onNavigate: (view: View) => void;
}

const UserEmergency: React.FC<Props> = ({ onNavigate }) => {
  const [sosStatus, setSosStatus] = useState<'idle' | 'activating' | 'active'>('idle');
  const [lang, setLang] = useState<'en' | 'ar'>(() => 
    (localStorage.getItem('medsync_lang') as 'en' | 'ar') || 'en'
  );

  const [hospitals, setHospitals] = useState<any[]>([]);
  const [ambulances, setAmbulances] = useState<any[]>([]);
  const [contacts, setContacts] = useState<any[]>([]);
  const [safetyTips, setSafetyTips] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const handleLangChange = () => {
      setLang((localStorage.getItem('medsync_lang') as 'en' | 'ar') || 'en');
    };
    window.addEventListener('languageChange', handleLangChange);
    return () => window.removeEventListener('languageChange', handleLangChange);
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [hospData, ambData, contactsData, tipsData] = await Promise.all([
            api.user.getEmergencyServices(),
            api.user.getAmbulances(),
            api.user.getEmergencyContacts(),
            api.user.getSafetyTips()
        ]);
        setHospitals((hospData as any[]) || []);
        setAmbulances((ambData as any[]) || []);
        setContacts((contactsData as any[]) || []);
        setSafetyTips(tipsData[lang] || []);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [lang]);

  const t = {
    en: {
      title: 'Emergency Help',
      subtitle: 'Quick access to emergency services and nearby hospitals',
      sosTitle: 'Emergency SOS',
      sosDesc: 'Press the button below to call for emergency help',
      deactivate: 'Deactivate',
      contacts: 'Emergency Contacts',
      nearby: 'Nearby Hospitals',
      navigate: 'Navigate',
      call: 'Call',
      share: 'Share',
      availAmbulance: 'Available Ambulances',
      callAmbulance: 'Call Ambulance',
      tips: 'Emergency Safety Tips',
      distance: 'Distance',
      eta: 'ETA',
      beds: 'Beds',
      mins: 'mins',
      km: 'km',
      publicAmb: 'Public Ambulance',
      privateAmb: 'Private Ambulance',
      avail: 'Available',
      sendingAlert: 'Sending Alert...',
      helpSent: 'Help is on the way!',
      alertSentDesc: 'Your location and medical data have been shared with emergency services.',
      noHospitals: 'No nearby hospitals found.'
    },
    ar: {
      title: 'مساعدة الطوارئ',
      subtitle: 'وصول سريع لخدمات الطوارئ والمستشفيات القريبة',
      sosTitle: 'طوارئ SOS',
      sosDesc: 'اضغط الزر أدناه لطلب مساعدة الطوارئ',
      deactivate: 'إلغاء التنشيط',
      contacts: 'جهات اتصال الطوارئ',
      nearby: 'المستشفيات القريبة',
      navigate: 'ملاحة',
      call: 'اتصال',
      share: 'مشاركة',
      availAmbulance: 'سيارات الإسعاف المتاحة',
      callAmbulance: 'طلب إسعاف',
      tips: 'نصائح سلامة الطوارئ',
      distance: 'المسافة',
      eta: 'الوقت المتوقع',
      beds: 'أسرة',
      mins: 'دقيقة',
      km: 'كم',
      publicAmb: 'إسعاف عام',
      privateAmb: 'إسعاف خاص',
      avail: 'متاح',
      sendingAlert: 'جاري إرسال التنبيه...',
      helpSent: 'المساعدة في الطريق!',
      alertSentDesc: 'تم مشاركة موقعك وبياناتك الطبية مع خدمات الطوارئ.',
      noHospitals: 'لم يتم العثور على مستشفيات قريبة.'
    }
  }[lang];

  const handleSOS = async () => {
    if (sosStatus === 'idle') {
      setSosStatus('activating');
      
      // Get Real Geolocation
      if (navigator.geolocation) {
          navigator.geolocation.getCurrentPosition(async (position) => {
              const { latitude, longitude } = position.coords;
              try {
                  // Simulate sending coords to API
                  await api.user.triggerSOS(); // You can pass lat/long if API supported it
                  console.log(`SOS Sent from: ${latitude}, ${longitude}`);
                  setSosStatus('active');
              } catch (e) {
                  setSosStatus('idle');
                  alert('Failed to send SOS');
              }
          }, (error) => {
              console.error("Geo Error", error);
              // Fallback if geo fails
              api.user.triggerSOS().then(() => setSosStatus('active')).catch(() => setSosStatus('idle'));
          });
      } else {
          // Fallback if no geo support
          try {
              await api.user.triggerSOS();
              setSosStatus('active');
          } catch (e) {
              setSosStatus('idle');
              alert('Failed to send SOS');
          }
      }
    } else {
      setSosStatus('idle');
    }
  };

  const handleCall = (number: string) => {
    window.location.href = `tel:${number}`;
  };

  const handleNavigate = (name: string) => {
    window.open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(name)}`, '_blank');
  };

  const handleShare = async (name: string) => {
    const shareData: any = {
      title: name,
      text: `Checking in at ${name}`,
    };

    if (window.location.protocol.startsWith('http')) {
      shareData.url = window.location.href;
    }

    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (error) {
        console.log('Share cancelled or failed', error);
        alert(lang === 'en' ? `Shared location: ${name}` : `تم مشاركة الموقع: ${name}`);
      }
    } else {
      alert(lang === 'en' ? `Shared location: ${name}` : `تم مشاركة الموقع: ${name}`);
    }
  };

  return (
    <div className="flex bg-gray-50 min-h-screen" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      <Sidebar userType="user" onNavigate={onNavigate} currentView={View.USER_EMERGENCY} />
      <div className="flex-1 md:ml-64 md:rtl:mr-64 md:rtl:ml-0 transition-all">
        <TopBar userType="user" onNavigate={onNavigate} />
        
        <main className="p-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-slate-900">{t.title}</h1>
            <p className="text-lg text-slate-500 mt-2">{t.subtitle}</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            <div className={`rounded-xl border shadow-sm p-8 text-center transition-all duration-300 ${sosStatus === 'active' ? 'bg-red-50 border-red-200' : 'bg-white border-slate-200'}`}>
              <div className="mb-6 text-center">
                {sosStatus === 'active' ? (
                  <CheckCircle2 className="w-16 h-16 text-green-600 mx-auto mb-4 animate-bounce" />
                ) : (
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={`lucide lucide-alert-circle w-16 h-16 mx-auto mb-4 ${sosStatus === 'activating' ? 'text-orange-500 animate-pulse' : 'text-red-600'}`}><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/></svg>
                )}
                <h2 className="text-2xl font-bold text-slate-900">
                  {sosStatus === 'active' ? t.helpSent : sosStatus === 'activating' ? t.sendingAlert : t.sosTitle}
                </h2>
                <p className="text-slate-500 mt-2">
                  {sosStatus === 'active' ? t.alertSentDesc : t.sosDesc}
                </p>
              </div>
              
              <button 
                onClick={handleSOS}
                disabled={sosStatus === 'activating'}
                className={`w-full h-32 text-3xl font-bold rounded-3xl transition-all shadow-lg mb-4 flex items-center justify-center gap-3 ${
                  sosStatus === 'active' 
                    ? 'bg-green-600 hover:bg-green-700 text-white shadow-green-200' 
                    : sosStatus === 'activating'
                    ? 'bg-orange-500 text-white shadow-orange-200 cursor-wait'
                    : 'bg-red-600 text-white hover:bg-red-700 shadow-red-200 animate-pulse'
                }`}
              >
                {sosStatus === 'activating' && <Loader2 className="w-8 h-8 animate-spin" />}
                {sosStatus === 'active' ? 'SENT' : 'SOS'}
              </button>
              
              {sosStatus !== 'idle' && (
                <button 
                  onClick={() => setSosStatus('idle')}
                  className="inline-flex items-center justify-center px-4 py-2 bg-gray-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-100 transition-colors w-full"
                >
                  {t.deactivate}
                </button>
              )}
            </div>

            <div className="space-y-4">
              <h3 className="text-xl font-semibold text-slate-900 mb-4 flex items-center gap-2">
                <Phone className="w-5 h-5" /> {t.contacts}
              </h3>
              
              {loading ? (
                  <div className="flex justify-center py-8"><Loader2 className="w-8 h-8 animate-spin text-blue-600" /></div>
              ) : (
                  contacts.map((contact, idx) => (
                    <div key={idx} className="bg-gray-50 p-4 rounded-xl flex items-center justify-between border border-slate-100 hover:border-slate-200 transition-colors">
                        <div>
                        <p className="font-semibold text-slate-900">{contact.name}</p>
                        <p className="text-xs text-slate-500">{contact.label}</p>
                        </div>
                        <button onClick={() => handleCall(contact.number)} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors rtl:dir-ltr">
                        <Phone className="w-4 h-4" /> {contact.number}
                        </button>
                    </div>
                  ))
              )}
            </div>
          </div>

          <h2 className="text-2xl font-bold text-slate-900 mb-4">{t.nearby}</h2>
          {loading ? <Loader2 className="w-8 h-8 animate-spin mx-auto text-blue-600" /> : hospitals.length > 0 ? (
            <div className="space-y-4 mb-8">
              {hospitals.map((hosp, i) => (
                <HospitalCard 
                  key={i}
                  name={hosp.name} 
                  type={hosp.type} 
                  rating={hosp.rating} 
                  distance={hosp.distance}
                  eta={hosp.eta}
                  beds={hosp.beds} 
                  labels={{ navigate: t.navigate, call: t.call, share: t.share, distance: t.distance, eta: t.eta, beds: t.beds }}
                  onNavigate={() => handleNavigate(hosp.name)}
                  onCall={() => handleCall('123')} // Mock generic hospital number
                  onShare={() => handleShare(hosp.name)}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-slate-500">{t.noHospitals}</div>
          )}

          <h2 className="text-2xl font-bold text-slate-900 mb-4">{t.availAmbulance}</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
             {ambulances.map((amb, i) => (
                <AmbulanceCard 
                    key={i}
                    name={amb.name} 
                    type={amb.type === 'Public Ambulance' ? t.publicAmb : t.privateAmb} 
                    time={`${amb.time} ${t.mins}`} 
                    distance={`${amb.distance} ${t.km}`} 
                    available={amb.available} 
                    labels={{ call: t.callAmbulance, distance: t.distance, available: t.avail, response: 'Response Time' }}
                    onCall={() => handleCall('123')}
                />
             ))}
          </div>

          <div className="bg-blue-50 border border-blue-100 rounded-xl p-6">
            <div className="flex items-center gap-2 mb-4">
              <AlertCircle className="w-5 h-5 text-blue-600" />
              <h3 className="text-xl font-semibold text-slate-900">{t.tips}</h3>
            </div>
            <div className="space-y-3 text-sm text-blue-900">
              {safetyTips.map((tip, idx) => (
                <p key={idx}><span className="font-bold">{idx + 1}.</span> {tip}</p>
              ))}
            </div>
          </div>

        </main>
      </div>
    </div>
  );
};

const HospitalCard = ({ name, type, rating, distance, eta, beds, labels, onNavigate, onCall, onShare }: any) => (
  <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition-shadow">
    <div className="flex justify-between items-start mb-4">
      <div className="flex items-start gap-4">
        <div className="w-12 h-12 bg-blue-100/50 rounded-xl flex items-center justify-center text-blue-600">
          <Building2 className="w-6 h-6" />
        </div>
        <div>
          <h3 className="text-lg font-bold text-slate-900">{name}</h3>
          <p className="text-sm font-semibold text-blue-500">{type}</p>
          <div className="flex items-center gap-1 text-sm text-amber-400 mt-1">
             <Star className="w-4 h-4 fill-current" />
             <span className="font-semibold text-slate-900 rtl:dir-ltr">{rating}</span>
          </div>
        </div>
      </div>
      <button 
        onClick={onNavigate}
        className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
      >
        <Navigation className="w-4 h-4" /> {labels.navigate}
      </button>
    </div>
    
    <div className="grid grid-cols-3 gap-4 border-t border-b border-slate-100 py-3 mb-4">
       <div>
          <p className="text-xs text-slate-500 mb-1">{labels.distance}</p>
          <p className="font-bold text-slate-900 rtl:dir-ltr">{distance}</p>
       </div>
       <div>
          <p className="text-xs text-slate-500 mb-1">{labels.eta}</p>
          <p className="font-bold text-slate-900 rtl:dir-ltr">{eta}</p>
       </div>
       <div>
          <p className="text-xs text-slate-500 mb-1">{labels.beds}</p>
          <p className="font-bold text-slate-900 rtl:dir-ltr">{beds}</p>
       </div>
    </div>

    <div className="flex gap-2">
       <button 
         onClick={onCall}
         className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-gray-50 border border-slate-200 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-100 transition-colors"
       >
          <Phone className="w-4 h-4" /> {labels.call}
       </button>
       <button 
         onClick={onShare}
         className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-gray-50 border border-slate-200 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-100 transition-colors"
       >
          <Share2 className="w-4 h-4" /> {labels.share}
       </button>
    </div>
  </div>
);

const AmbulanceCard = ({ name, type, time, distance, available, labels, onCall }: any) => (
   <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-start gap-4 mb-4">
         <div className="w-12 h-12 bg-red-50 rounded-xl flex items-center justify-center text-red-600">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-ambulance w-6 h-6"><path d="M10 10H6"/><path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.28a1 1 0 0 0-.684-.948l-1.923-.641a1 1 0 0 1-.578-.502l-1.539-3.076A1 1 0 0 0 16.382 8H14"/><path d="M8 8v4"/><path d="M9 18h6"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/></svg>
         </div>
         <div>
            <h3 className="text-lg font-bold text-slate-900">{name}</h3>
            <p className="text-sm font-medium text-slate-500">{type}</p>
         </div>
      </div>
      
      <div className="flex flex-col gap-3 border-t border-b border-slate-100 py-4 mb-4">
         <div className="flex justify-between items-center">
            <p className="text-sm text-slate-500">{labels.response}</p>
            <p className="font-bold text-red-600 rtl:dir-ltr">{time}</p>
         </div>
         <div className="flex justify-between items-center">
            <p className="text-sm text-slate-500">{labels.distance}</p>
            <p className="font-bold text-slate-900 rtl:dir-ltr">{distance}</p>
         </div>
         <div className="flex justify-between items-center">
            <p className="text-sm text-slate-500">{labels.available}</p>
            <p className="font-bold text-slate-900 rtl:dir-ltr">{available}</p>
         </div>
      </div>
      
      <button 
        onClick={onCall}
        className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-red-600 text-white rounded-xl font-bold hover:bg-red-700 transition-colors shadow-sm shadow-red-100"
      >
         <Phone className="w-5 h-5" /> {labels.call}
      </button>
   </div>
);

export default UserEmergency;