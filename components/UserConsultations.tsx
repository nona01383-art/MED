
import React, { useState, useEffect, useRef } from 'react';
import Sidebar from './Sidebar';
import TopBar from './TopBar';
import { View } from '../types';
import { Video, Calendar, Clock, Loader2, Mic, MicOff, VideoOff, Share2, StopCircle, PhoneOff, MessageSquare, X, Send } from 'lucide-react';
import { api } from '../services/api';

interface Props {
  onNavigate: (view: View) => void;
}

const UserConsultations: React.FC<Props> = ({ onNavigate }) => {
  const [lang, setLang] = useState<'en' | 'ar'>(() => 
    (localStorage.getItem('medsync_lang') as 'en' | 'ar') || 'en'
  );
  const [allConsultations, setAllConsultations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Active Call State
  const [activeCall, setActiveCall] = useState<any | null>(null);
  const [callActive, setCallActive] = useState(true);
  const [isMicOn, setIsMicOn] = useState(true);
  const [isVideoOn, setIsVideoOn] = useState(true);
  const [isSharing, setIsSharing] = useState(false);
  const [showChat, setShowChat] = useState(false);
  
  // Chat State
  const [chatMessage, setChatMessage] = useState('');
  const [chatHistory, setChatHistory] = useState<{sender: 'me' | 'doctor', text: string, time: string}[]>([]);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleLangChange = () => {
      setLang((localStorage.getItem('medsync_lang') as 'en' | 'ar') || 'en');
    };
    window.addEventListener('languageChange', handleLangChange);
    
    fetchConsultations();

    return () => window.removeEventListener('languageChange', handleLangChange);
  }, []);

  // Initialize call from session
  useEffect(() => {
    const sessionCall = sessionStorage.getItem('medsync_active_call');
    if (sessionCall) {
      const parsed = JSON.parse(sessionCall);
      setActiveCall({
        ...parsed,
        duration: '00:00',
        startTime: parsed.startTime || Date.now()
      });
      // Fetch existing chat history if any
      const fetchChat = async () => {
          const history: any = await api.doctor.getChatHistory(parsed.id);
          if (history && history.length > 0) {
              setChatHistory(history);
          } else {
              setChatHistory([{ sender: 'doctor', text: 'Hello! How can I help you today?', time: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) }]);
          }
      };
      fetchChat();
    }
  }, []);

  useEffect(() => {
    if (showChat) {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatHistory, showChat]);

  // Real-time Chat Polling
  useEffect(() => {
    let interval: any;
    if (activeCall?.id && showChat) {
        interval = setInterval(async () => {
            const history: any = await api.doctor.getChatHistory(activeCall.id);
            if (history && Array.isArray(history)) {
                setChatHistory(history);
            }
        }, 2000);
    }
    return () => clearInterval(interval);
  }, [activeCall?.id, showChat]);

  // Timer logic for active call
  useEffect(() => {
    let interval: any;
    if (activeCall && callActive) {
      interval = setInterval(() => {
        setActiveCall((prev: any) => {
          if (!prev || !prev.startTime) return prev;
          
          const elapsed = Math.floor((Date.now() - prev.startTime) / 1000);
          const mins = Math.floor(elapsed / 60);
          const secs = elapsed % 60;
          
          return {
            ...prev,
            duration: `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
          };
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [activeCall, callActive]);

  const fetchConsultations = async () => {
    setLoading(true);
    try {
      const data: any = await api.user.getAppointments();
      // Filter for online consultations
      const online = data.filter((a: any) => a.type === 'video' || a.type === 'Online Consultation');
      setAllConsultations(online);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleReschedule = async (id: number) => {
    const consultation = allConsultations.find(c => c.id === id);
    const newDate = prompt(
        lang === 'en' ? 'Enter new date (YYYY-MM-DD):' : 'أدخل التاريخ الجديد (YYYY-MM-DD):', 
        consultation?.date
    );
    if (newDate) {
      const newTime = prompt(
        lang === 'en' ? 'Enter new time:' : 'أدخل الوقت الجديد:', 
        consultation?.time || '10:00 AM'
      );
      if (newTime) {
          try {
            await api.user.updateAppointment(id, { date: newDate, time: newTime });
            setAllConsultations(prev => prev.map(c => c.id === id ? { ...c, date: newDate, time: newTime } : c));
            alert(lang === 'en' ? 'Consultation rescheduled.' : 'تم إعادة جدولة الاستشارة.');
          } catch (e) {
            console.error(e);
            alert('Failed to reschedule');
          }
      }
    }
  };

  const handleJoin = (id: number, doctorName: string, seed: string) => {
      const newCall = {
          id,
          name: doctorName,
          duration: '00:00',
          startTime: Date.now(),
          image: seed
      };
      setActiveCall(newCall);
      sessionStorage.setItem('medsync_active_call', JSON.stringify(newCall));
      
      const initialChat = [{ sender: 'doctor' as const, text: 'Hello! How can I help you today?', time: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) }];
      setChatHistory(initialChat);
      api.doctor.saveChatMessage(id, initialChat[0]);
  };

  const handleEndCall = () => {
      if (confirm(lang === 'en' ? 'End call?' : 'إنهاء المكالمة؟')) {
          setActiveCall(null);
          sessionStorage.removeItem('medsync_active_call');
          setCallActive(true);
      }
  };

  const handleSendMessage = async () => {
    if (chatMessage.trim() && activeCall?.id) {
        const newMessage = {
            sender: 'me' as const,
            text: chatMessage,
            time: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})
        };
        // Optimistic update
        setChatHistory(prev => [...prev, newMessage]);
        setChatMessage('');
        
        await api.doctor.saveChatMessage(activeCall.id, newMessage); // Using existing API helper
    }
  };

  const t = {
    en: {
      title: 'My Consultations',
      subtitle: 'Manage your online video consultations',
      noCons: 'No consultations found.',
      join: 'Join Call',
      reschedule: 'Reschedule',
      date: 'Date',
      time: 'Time',
      doctor: 'Doctor',
      active: 'Active Call',
      screenSharing: 'You are sharing your screen',
      callEnded: 'Call Ended',
      rejoin: 'Rejoin',
      ongoing: 'Ongoing',
      mins: 'mins',
      stopSharing: 'Stop Sharing',
      shareScreen: 'Share Screen',
      chat: 'Chat',
      typeMessage: 'Type a message...'
    },
    ar: {
      title: 'استشاراتي',
      subtitle: 'إدارة استشارات الفيديو عبر الإنترنت',
      noCons: 'لم يتم العثور على استشارات.',
      join: 'انضم للمكالمة',
      reschedule: 'إعادة جدولة',
      date: 'التاريخ',
      time: 'الوقت',
      doctor: 'الطبيب',
      active: 'مكالمة نشطة',
      screenSharing: 'أنت تشارك شاشتك',
      callEnded: 'انتهت المكالمة',
      rejoin: 'إعادة الانضمام',
      ongoing: 'جاري',
      mins: 'دقيقة',
      stopSharing: 'إيقاف المشاركة',
      shareScreen: 'مشاركة الشاشة',
      chat: 'دردشة',
      typeMessage: 'اكتب رسالة...'
    }
  }[lang];

  return (
    <div className="flex bg-gray-50 min-h-screen" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      <Sidebar userType="user" onNavigate={onNavigate} currentView={View.USER_CONSULTATIONS} />
      <div className="flex-1 md:ms-64 transition-all">
        <TopBar userType="user" onNavigate={onNavigate} />
        <main className="p-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-slate-900">{t.title}</h1>
            <p className="text-slate-500 mt-2">{t.subtitle}</p>
          </div>

          {/* Active Call UI */}
          {activeCall && (
             <div className="mb-8">
               <h2 className="text-xl font-bold text-slate-900 mb-4">{t.active}</h2>
               <div className="bg-blue-50 rounded-xl border border-blue-100 shadow-sm overflow-hidden grid grid-cols-1 lg:grid-cols-3">
                  <div className="lg:col-span-2">
                    <div className="p-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 h-[300px]">
                            {/* Self View */}
                            <div className="bg-slate-900 rounded-xl flex items-center justify-center relative overflow-hidden group">
                              {isSharing ? (
                                  <div className="absolute inset-0 bg-slate-800 flex flex-col items-center justify-center text-white">
                                      <Share2 className="w-12 h-12 mb-2 animate-pulse" />
                                      <p>{t.screenSharing}</p>
                                  </div>
                              ) : isVideoOn && callActive ? (
                                <>
                                  <div className="absolute inset-0 bg-gradient-to-br from-slate-800 to-slate-900 opacity-100"></div>
                                  <div className="relative text-center">
                                      <Video className="w-12 h-12 text-white mx-auto mb-2 opacity-50" />
                                      <p className="text-slate-400 text-sm">Your Camera</p>
                                  </div>
                                </>
                              ) : (
                                <div className="flex flex-col items-center justify-center text-slate-500">
                                  <VideoOff className="w-12 h-12 mb-2" />
                                  <p>{callActive ? 'Camera Off' : t.callEnded}</p>
                                </div>
                              )}
                              {!isMicOn && (
                                <div className="absolute top-4 right-4 bg-red-500 p-2 rounded-full text-white">
                                  <MicOff className="w-4 h-4" />
                                </div>
                              )}
                              {!callActive && (
                                <div className="absolute inset-0 bg-black/80 backdrop-blur-sm z-50 flex flex-col items-center justify-center text-white">
                                  <h3 className="text-2xl font-bold mb-4">{t.callEnded}</h3>
                                  <button 
                                    onClick={() => setCallActive(true)}
                                    className="px-6 py-2 bg-blue-600 hover:bg-blue-700 rounded-xl font-medium transition-colors"
                                  >
                                    {t.rejoin}
                                  </button>
                                </div>
                              )}
                            </div>
                            
                            {/* Remote View */}
                            <div className="bg-blue-700 rounded-xl flex items-center justify-center relative overflow-hidden">
                              <div className="absolute inset-0 bg-gradient-to-br from-blue-600 to-blue-800"></div>
                              <div className="relative text-center">
                                  <div className="w-24 h-24 rounded-full mx-auto mb-4 overflow-hidden border-4 border-white/20">
                                    <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${activeCall.image}`} alt="Doctor" className="w-full h-full object-cover" />
                                  </div>
                                  <p className="text-white font-semibold text-lg">{activeCall.name}</p>
                                  <p className="text-blue-200 text-sm">{t.ongoing}: {activeCall.duration}</p>
                              </div>
                            </div>
                        </div>
                    </div>
                    
                    <div className="bg-white p-4 border-t border-blue-100 flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <span className="px-2.5 py-0.5 bg-green-600 text-white rounded-full text-xs font-semibold border border-white/20 shadow-sm animate-pulse">{t.ongoing}</span>
                            <div className="flex flex-col">
                              <span className="font-semibold text-slate-900">{activeCall.name}</span>
                              <span className="text-xs text-slate-500 rtl:dir-ltr">{activeCall.duration} {t.mins}</span>
                            </div>
                        </div>
                        <div className="flex gap-3">
                            <button 
                              onClick={() => setIsVideoOn(!isVideoOn)}
                              className={`p-3 rounded-full transition-colors shadow-sm ${isVideoOn ? 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50' : 'bg-red-100 text-red-600'}`}
                            >
                              {isVideoOn ? <Video className="w-5 h-5" /> : <VideoOff className="w-5 h-5" />}
                            </button>
                            <button 
                              onClick={() => setIsMicOn(!isMicOn)}
                              className={`p-3 rounded-full transition-colors shadow-sm ${isMicOn ? 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50' : 'bg-red-100 text-red-600'}`}
                            >
                              {isMicOn ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}
                            </button>
                            <button 
                              onClick={() => setIsSharing(!isSharing)}
                              className={`p-3 rounded-full transition-colors shadow-sm ${isSharing ? 'bg-green-100 text-green-700 border border-green-200' : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'}`}
                              title={isSharing ? t.stopSharing : t.shareScreen}
                            >
                              {isSharing ? <StopCircle className="w-5 h-5" /> : <Share2 className="w-5 h-5" />}
                            </button>
                            <button 
                              onClick={() => setShowChat(!showChat)}
                              className={`p-3 rounded-full transition-colors shadow-sm ${showChat ? 'bg-blue-100 text-blue-700 border border-blue-200' : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'}`}
                              title={t.chat}
                            >
                              <MessageSquare className="w-5 h-5" />
                            </button>
                            <button 
                              onClick={handleEndCall}
                              className="p-3 bg-red-500 hover:bg-red-600 text-white rounded-full transition-colors shadow-sm shadow-red-500/20"
                            >
                              <PhoneOff className="w-5 h-5" />
                            </button>
                        </div>
                    </div>
                  </div>
                  
                  {/* Chat Panel */}
                  <div className={`bg-white p-6 border-l border-blue-100 flex flex-col h-full relative ${showChat ? 'block' : 'hidden lg:flex'}`}>
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="text-lg font-bold text-slate-900">{t.chat}</h3>
                        <button onClick={() => setShowChat(false)} className="text-slate-400 hover:text-slate-600 lg:hidden"><X className="w-4 h-4"/></button>
                    </div>
                    <div className="flex-1 bg-slate-50 rounded-xl p-4 mb-4 overflow-y-auto space-y-3 max-h-[300px] lg:max-h-none">
                        {chatHistory.length > 0 ? chatHistory.map((msg, idx) => (
                            <div key={idx} className={`flex ${msg.sender === 'me' ? 'justify-end' : 'justify-start'}`}>
                                <div className={`max-w-[85%] px-3 py-2 rounded-xl text-sm ${msg.sender === 'me' ? 'bg-blue-600 text-white rounded-br-none' : 'bg-white border border-slate-200 text-slate-700 rounded-bl-none shadow-sm'}`}>
                                    <p>{msg.text}</p>
                                    <p className={`text-[10px] mt-1 text-right ${msg.sender === 'me' ? 'text-blue-100' : 'text-slate-400'}`}>{msg.time}</p>
                                </div>
                            </div>
                        )) : (
                            <div className="h-full flex items-center justify-center text-slate-400 text-sm">
                                No messages yet
                            </div>
                        )}
                        <div ref={chatEndRef} />
                    </div>
                    <div className="flex gap-2">
                      <input 
                          type="text" 
                          value={chatMessage}
                          onChange={(e) => setChatMessage(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                          placeholder={t.typeMessage} 
                          className="flex-1 px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 text-sm"
                      />
                      <button onClick={handleSendMessage} className="p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                        <Send className="w-4 h-4 rtl:-scale-x-100" />
                      </button>
                    </div>
                  </div>
               </div>
             </div>
          )}

          {loading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="w-10 h-10 animate-spin text-blue-600" />
            </div>
          ) : (
            <div className="space-y-4">
              {allConsultations.length > 0 ? allConsultations.map((cons) => (
                <div key={cons.id} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row justify-between items-center gap-4">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center text-blue-600">
                      <Video className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900">{cons.doctor}</h3>
                      <p className="text-sm text-slate-500">{cons.role}</p>
                      <div className="flex gap-4 text-xs text-slate-500 mt-1">
                        <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {cons.date}</span>
                        <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {cons.time}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => handleJoin(cons.id, cons.doctor, cons.dSeed || cons.seed)}
                      disabled={!!activeCall}
                      className={`px-4 py-2 text-white rounded-lg text-sm font-medium transition-colors ${activeCall ? 'bg-slate-300 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'}`}
                    >
                      {t.join}
                    </button>
                    <button onClick={() => handleReschedule(cons.id)} className="px-4 py-2 bg-white border border-slate-200 text-slate-700 rounded-lg text-sm font-medium hover:bg-slate-50 transition-colors">
                      {t.reschedule}
                    </button>
                  </div>
                </div>
              )) : (
                <div className="text-center py-12 text-slate-500">{t.noCons}</div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default UserConsultations;
