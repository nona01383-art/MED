
import React, { useState, useEffect, useRef } from 'react';
import Sidebar from './Sidebar';
import TopBar from './TopBar';
import { View } from '../types';
import { Video, Mic, MessageSquare, PhoneOff, Calendar, Phone, Clock, MicOff, VideoOff, X, Share2, Loader2, StopCircle, Send } from 'lucide-react';
import { api } from '../services/api';

interface Props {
  onNavigate: (view: View) => void;
}

const DoctorConsultation: React.FC<Props> = ({ onNavigate }) => {
  const [lang, setLang] = useState<'en' | 'ar'>(() => 
    (localStorage.getItem('medsync_lang') as 'en' | 'ar') || 'en'
  );

  const [activeCall, setActiveCall] = useState<any | null>(null);
  const [isMicOn, setIsMicOn] = useState(true);
  const [isVideoOn, setIsVideoOn] = useState(true);
  const [isSharing, setIsSharing] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const [currentNotes, setCurrentNotes] = useState('');
  const [showNotesModal, setShowNotesModal] = useState<string | null>(null);
  const [callActive, setCallActive] = useState(true);
  const [loading, setLoading] = useState(true);
  
  // Chat state
  const [chatMessage, setChatMessage] = useState('');
  const [chatHistory, setChatHistory] = useState<{sender: 'me' | 'patient', text: string, time: string}[]>([]);
  const chatEndRef = useRef<HTMLDivElement>(null);
  
  const [upcoming, setUpcoming] = useState<any[]>([]);
  const [history, setHistory] = useState<any[]>([]);

  useEffect(() => {
    const handleLangChange = () => {
      setLang((localStorage.getItem('medsync_lang') as 'en' | 'ar') || 'en');
    };
    window.addEventListener('languageChange', handleLangChange);
    return () => window.removeEventListener('languageChange', handleLangChange);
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

  // Initialize call from session or local storage
  useEffect(() => {
    const sessionCall = sessionStorage.getItem('medsync_active_call');
    const persistentCall = localStorage.getItem('medsync_ongoing_call');
    
    if (sessionCall) {
      const parsed = JSON.parse(sessionCall);
      const callData = {
        name: parsed.name,
        duration: '00:00',
        startTime: parsed.startTime || Date.now(),
        id: parsed.id,
        image: parsed.image || 'patient'
      };
      setActiveCall(callData);
      // Persist immediately to handle refreshes
      localStorage.setItem('medsync_ongoing_call', JSON.stringify(callData));
      sessionStorage.removeItem('medsync_active_call');
    } else if (persistentCall) {
      setActiveCall(JSON.parse(persistentCall));
    }
  }, []);

  // Fetch initial data and chat history if active call exists
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const appts: any = await api.doctor.getAppointments();
        const hist: any = await api.doctor.getConsultationHistory();
        setUpcoming(appts ? appts.filter((a: any) => a.type === 'Online Consultation' || a.type === 'video') : []);
        setHistory(hist || []);
        
        if (activeCall && activeCall.id) {
            const chats: any = await api.doctor.getChatHistory(activeCall.id);
            if (chats && chats.length > 0) {
                setChatHistory(chats);
            } else {
                // Initialize default chat
                const initialChat = [{ sender: 'patient' as const, text: 'Hello Doctor!', time: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) }];
                setChatHistory(initialChat);
                // Save initial state to backend
                await api.doctor.saveChatMessage(activeCall.id, initialChat[0]);
            }
        }
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [activeCall?.id]);

  // Timer logic
  useEffect(() => {
    let interval: any;
    if (activeCall && callActive) {
      interval = setInterval(() => {
        setActiveCall((prev: any) => {
          if (!prev || !prev.startTime) return prev;
          
          const elapsed = Math.floor((Date.now() - prev.startTime) / 1000);
          const mins = Math.floor(elapsed / 60);
          const secs = elapsed % 60;
          
          const newData = {
            ...prev,
            duration: `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
          };
          // Update storage to keep startTime and updated duration visual
          localStorage.setItem('medsync_ongoing_call', JSON.stringify(newData));
          return newData;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [activeCall?.id, callActive]);

  const handleEndCall = async () => {
    if (confirm(lang === 'en' ? 'End current consultation?' : 'إنهاء الاستشارة الحالية؟')) {
      if (activeCall) {
          const newHistoryItem = {
              id: Date.now(),
              name: activeCall.name,
              time: new Date().toLocaleString(),
              duration: activeCall.duration,
              notes: currentNotes,
              type: 'video',
              seed: activeCall.image
          };
          
          await api.doctor.saveConsultation(newHistoryItem);
          const updatedHistory: any = await api.doctor.getConsultationHistory();
          setHistory(updatedHistory);
      }
      
      setActiveCall(null);
      localStorage.removeItem('medsync_ongoing_call'); // Clear persistence
      setCurrentNotes('');
      setCallActive(true);
      setIsSharing(false);
      setShowChat(false);
      setChatHistory([]);
    }
  };

  const handleJoinCall = (appt: any) => {
    if (activeCall) {
      alert(lang === 'en' ? 'Please end the current call first.' : 'يرجى إنهاء المكالمة الحالية أولاً.');
      return;
    }
    const newCall = {
      name: appt.name,
      duration: '00:00',
      startTime: Date.now(),
      id: appt.id,
      image: appt.seed
    };
    setActiveCall(newCall);
    localStorage.setItem('medsync_ongoing_call', JSON.stringify(newCall));
    setUpcoming(upcoming.filter(u => u.id !== appt.id));
    setCallActive(true);
    // Initial msg will be set by fetch in useEffect or default
    const initialMsg = { sender: 'patient' as const, text: 'Hello Doctor!', time: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) };
    setChatHistory([initialMsg]);
    api.doctor.saveChatMessage(appt.id, initialMsg);
  };

  const handleReschedule = async (id: number) => {
    const appt = upcoming.find(a => a.id === id);
    if (!appt) return;
    
    const newDate = prompt(lang === 'en' ? "Enter new date (YYYY-MM-DD):" : "أدخل التاريخ الجديد:", appt.date);
    if (newDate) {
        const newTime = prompt(lang === 'en' ? "Enter new time:" : "أدخل الوقت الجديد:", appt.time);
        if (newTime) {
            try {
                await api.doctor.updateAppointment(id, { date: newDate, time: newTime });
                // Refresh data
                const appts: any = await api.doctor.getAppointments();
                setUpcoming(appts ? appts.filter((a: any) => a.type === 'Online Consultation' || a.type === 'video') : []);
                alert(lang === 'en' ? 'Appointment rescheduled.' : 'تم إعادة جدولة الموعد.');
            } catch (e) {
                alert('Failed to reschedule');
            }
        }
    }
  };

  const handleSaveNotes = async () => {
    if (!currentNotes.trim()) {
      alert(lang === 'en' ? 'Please enter some notes.' : 'الرجاء إدخال بعض الملاحظات.');
      return;
    }
    if (activeCall) {
        alert(lang === 'en' ? 'Notes saved for this session.' : 'تم حفظ الملاحظات لهذه الجلسة.');
    }
  };

  const handleShareScreen = () => {
    setIsSharing(!isSharing);
  };

  const handleChat = () => {
    setShowChat(!showChat);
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
      
      await api.doctor.saveChatMessage(activeCall.id, newMessage);
    }
  };

  const t = {
    en: {
      title: 'Online Consultation',
      subtitle: 'Manage video and audio consultations with patients',
      active: 'Active Consultation',
      ongoing: 'Ongoing',
      mins: 'mins',
      upcoming: 'Upcoming Consultations',
      today: 'Today',
      tomorrow: 'Tomorrow',
      joinVideo: 'Join Video',
      joinCall: 'Join Call',
      reschedule: 'Reschedule',
      past: 'Past Consultations',
      viewNotes: 'View Notes',
      noActive: 'No active consultation',
      startNext: 'Start next appointment',
      consNotes: 'Consultation Notes',
      saveNotes: 'Save Notes',
      notesPlaceholder: 'Enter consultation notes here...',
      close: 'Close',
      modalTitle: 'Consultation Notes',
      shareScreen: 'Share Screen',
      stopSharing: 'Stop Sharing',
      chat: 'Chat',
      callEnded: 'Call Ended',
      rejoin: 'Rejoin',
      screenSharing: 'You are sharing your screen',
      typeMessage: 'Type a message...'
    },
    ar: {
      title: 'استشارة عبر الإنترنت',
      subtitle: 'إدارة استشارات الفيديو والصوت مع المرضى',
      active: 'استشارة نشطة',
      ongoing: 'جاري',
      mins: 'دقيقة',
      upcoming: 'الاستشارات القادمة',
      today: 'اليوم',
      tomorrow: 'غداً',
      joinVideo: 'انضم للفيديو',
      joinCall: 'انضم للمكالمة',
      reschedule: 'إعادة جدولة',
      past: 'الاستشارات السابقة',
      viewNotes: 'عرض الملاحظات',
      noActive: 'لا توجد استشارة نشطة',
      startNext: 'ابدأ الموعد التالي',
      consNotes: 'ملاحظات الاستشارة',
      saveNotes: 'حفظ الملاحظات',
      notesPlaceholder: 'أدخل ملاحظات الاستشارة هنا...',
      close: 'إغلاق',
      modalTitle: 'ملاحظات الاستشارة',
      shareScreen: 'مشاركة الشاشة',
      stopSharing: 'إيقاف المشاركة',
      chat: 'دردشة',
      callEnded: 'انتهت المكالمة',
      rejoin: 'إعادة الانضمام',
      screenSharing: 'أنت تشارك شاشتك',
      typeMessage: 'اكتب رسالة...'
    }
  }[lang];

  return (
    <div className="flex bg-gray-50 min-h-screen" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      <Sidebar userType="doctor" onNavigate={onNavigate} currentView={View.DOCTOR_CONSULTATION} />
      <div className="flex-1 md:ml-64 md:rtl:mr-64 md:rtl:ml-0 transition-all">
        <TopBar userType="doctor" onNavigate={onNavigate} />
        
        <main className="p-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-slate-900">{t.title}</h1>
            <p className="text-slate-500 mt-2">{t.subtitle}</p>
          </div>

          <div className="mb-8">
             <h2 className="text-xl font-bold text-slate-900 mb-4">{t.active}</h2>
             {activeCall ? (
               <div className="bg-blue-50 rounded-xl border border-blue-100 shadow-sm overflow-hidden grid grid-cols-1 lg:grid-cols-3">
                  <div className="lg:col-span-2">
                    <div className="p-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 h-[300px]">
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
                            <div className="bg-blue-700 rounded-xl flex items-center justify-center relative overflow-hidden">
                              <div className="absolute inset-0 bg-gradient-to-br from-blue-600 to-blue-800"></div>
                              <div className="relative text-center">
                                  <div className="w-24 h-24 rounded-full mx-auto mb-4 overflow-hidden border-4 border-white/20">
                                    <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${activeCall.image}`} alt="Patient" className="w-full h-full object-cover" />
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
                              onClick={handleShareScreen}
                              className={`p-3 rounded-full transition-colors shadow-sm ${isSharing ? 'bg-green-100 text-green-700 border border-green-200' : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'}`}
                              title={isSharing ? t.stopSharing : t.shareScreen}
                            >
                              {isSharing ? <StopCircle className="w-5 h-5" /> : <Share2 className="w-5 h-5" />}
                            </button>
                            <button 
                              onClick={handleChat}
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
                  
                  <div className="bg-white p-6 border-l border-blue-100 flex flex-col h-full relative">
                    {showChat ? (
                        <div className="flex flex-col h-full">
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="text-lg font-bold text-slate-900">{t.chat}</h3>
                                <button onClick={() => setShowChat(false)} className="text-slate-400 hover:text-slate-600"><X className="w-4 h-4"/></button>
                            </div>
                            <div className="flex-1 bg-slate-50 rounded-xl p-4 mb-4 overflow-y-auto space-y-3">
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
                    ) : (
                        <>
                            <h3 className="text-lg font-bold text-slate-900 mb-4">{t.consNotes}</h3>
                            <textarea 
                            className="flex-1 w-full p-4 bg-gray-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 resize-none text-slate-700 placeholder-slate-400 text-sm mb-4"
                            placeholder={t.notesPlaceholder}
                            value={currentNotes}
                            onChange={(e) => setCurrentNotes(e.target.value)}
                            ></textarea>
                            <button 
                            onClick={handleSaveNotes}
                            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 rounded-lg transition-colors shadow-sm text-sm"
                            >
                            {t.saveNotes}
                            </button>
                        </>
                    )}
                  </div>
               </div>
             ) : (
               <div className="bg-slate-50 rounded-xl border border-slate-200 p-12 text-center">
                 <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-4 border border-slate-200 text-slate-400">
                   <Video className="w-8 h-8" />
                 </div>
                 <h3 className="text-lg font-semibold text-slate-900">{t.noActive}</h3>
                 <p className="text-slate-500 mt-1">{t.startNext}</p>
               </div>
             )}
          </div>

          <div className="mb-8">
             <h2 className="text-xl font-bold text-slate-900 mb-4">{t.upcoming} ({upcoming.length})</h2>
             {loading ? (
                <div className="flex justify-center py-8">
                  <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
                </div>
             ) : (
                <div className="space-y-4">
                    {upcoming.map((appt: any) => (
                      <div key={appt.id} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4 transition-all hover:shadow-md">
                        <div className="flex items-center gap-4 w-full md:w-auto">
                            <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${appt.seed}`} alt={appt.name} className="w-12 h-12 rounded-full bg-slate-100" />
                            <div>
                              <p className="font-semibold text-slate-900">{appt.name}</p>
                              <div className="flex items-center gap-4 text-sm text-slate-500 mt-1">
                                  <span className="flex items-center gap-1"><Calendar className="w-4 h-4" /> {appt.date}</span>
                                  <span className="flex items-center gap-1"><Clock className="w-4 h-4" /> <span className="rtl:dir-ltr">{appt.time}</span></span>
                                  {appt.type === 'Online Consultation' ? <Video className="w-4 h-4" /> : <Phone className="w-4 h-4" />}
                              </div>
                            </div>
                        </div>
                        <div className="flex gap-2 w-full md:w-auto">
                            <button 
                              onClick={() => handleJoinCall(appt)}
                              className={`flex items-center justify-center gap-2 px-4 py-2 text-white rounded-lg font-medium text-sm transition-colors ${activeCall ? 'bg-slate-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'}`}
                              disabled={!!activeCall}
                            >
                              {appt.type === 'Online Consultation' ? <Video className="w-4 h-4" /> : <Phone className="w-4 h-4" />}
                              {appt.type === 'Online Consultation' ? t.joinVideo : t.joinCall}
                            </button>
                            <button 
                                onClick={() => handleReschedule(appt.id)}
                                className="px-4 py-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 rounded-lg font-medium text-sm transition-colors"
                            >
                              {t.reschedule}
                            </button>
                        </div>
                      </div>
                    ))}
                </div>
             )}
          </div>

          <div>
             <h2 className="text-xl font-bold text-slate-900 mb-4">{t.past}</h2>
             <div className="space-y-4">
                {history.map((hist: any) => (
                    <div key={hist.id} className="bg-slate-50 p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4 opacity-75 hover:opacity-100 transition-opacity">
                        <div className="flex items-center gap-4 w-full md:w-auto">
                            <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${hist.seed}`} alt={hist.name} className="w-12 h-12 rounded-full bg-slate-200" />
                            <div>
                                <p className="font-semibold text-slate-900">{hist.name}</p>
                                <p className="text-sm text-slate-600">{hist.type === 'video' ? 'Video' : 'Audio'} Consultation completed</p>
                                <div className="flex gap-4 text-xs text-slate-500 mt-1">
                                    <span>{hist.time}</span>
                                    <span>{hist.duration} {t.mins}</span>
                                </div>
                            </div>
                        </div>
                        <button 
                            onClick={() => setShowNotesModal(hist.notes || 'No notes recorded.')}
                            className="px-4 py-2 bg-white border border-slate-200 text-slate-700 rounded-lg text-sm font-medium hover:bg-slate-100 transition-colors"
                        >
                            {t.viewNotes}
                        </button>
                    </div>
                ))}
             </div>
          </div>

          {showNotesModal && (
            <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in duration-200">
              <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl p-6">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-xl font-bold text-slate-900">{t.modalTitle}</h3>
                  <button onClick={() => setShowNotesModal(null)} className="p-1 hover:bg-slate-100 rounded-full transition-colors">
                    <X className="w-5 h-5 text-slate-500" />
                  </button>
                </div>
                <div className="bg-slate-50 p-4 rounded-xl text-slate-700 text-sm leading-relaxed mb-6">
                  {showNotesModal}
                </div>
                <div className="flex justify-end">
                  <button 
                    onClick={() => setShowNotesModal(null)}
                    className="px-6 py-2 bg-slate-100 text-slate-700 font-medium rounded-xl hover:bg-slate-200 transition-colors"
                  >
                    {t.close}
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

export default DoctorConsultation;
