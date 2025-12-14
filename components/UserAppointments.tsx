
import React, { useState, useEffect } from 'react';
import Sidebar from './Sidebar';
import TopBar from './TopBar';
import { View } from '../types';
import { 
  Calendar, 
  Clock, 
  MapPin, 
  Video, 
  Stethoscope, 
  ChevronDown,
  Info,
  CheckCircle2,
  RotateCcw,
  Loader2,
  Download,
  X
} from 'lucide-react';
import { api } from '../services/api';

interface Props {
  onNavigate: (view: View) => void;
}

const UserAppointments: React.FC<Props> = ({ onNavigate }) => {
  const [activeTab, setActiveTab] = useState<'upcoming' | 'book' | 'history'>('upcoming');
  const [selectedDoctor, setSelectedDoctor] = useState<number | null>(null);
  const [consultationType, setConsultationType] = useState<'video' | 'in-person'>('video');
  const todayStr = new Date().toISOString().split('T')[0];
  const [bookingDate, setBookingDate] = useState(todayStr);
  const [bookingTime, setBookingTime] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);
  const [appointments, setAppointments] = useState<any[]>([]);
  const [doctorsList, setDoctorsList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [downloadingId, setDownloadingId] = useState<number | null>(null);
  
  // Reschedule Modal State
  const [rescheduleData, setRescheduleData] = useState<{id: number | null, date: string, time: string} | null>(null);
  
  const [userInfo, setUserInfo] = useState({
    name: '',
    email: '',
    phone: '',
    notes: ''
  });

  const [lang, setLang] = useState<'en' | 'ar'>(() => 
    (localStorage.getItem('medsync_lang') as 'en' | 'ar') || 'en'
  );

  // Dynamic Date Calculation
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth();
  const daysInCurrentMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const firstDayOfMonth = new Date(currentYear, currentMonth, 1).getDay(); // 0 (Sun) - 6 (Sat)
  
  // Adjust offset for display (if week starts Sunday)
  const startDayOffset = firstDayOfMonth; 
  const daysInMonth = Array.from({ length: daysInCurrentMonth }, (_, i) => i + 1);
  
  const weekDays = lang === 'ar' 
    ? ['أحد', 'إثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت']
    : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  // Dynamic Time Slots
  const [timeSlots, setTimeSlots] = useState<string[]>([]);
  const [slotsLoading, setSlotsLoading] = useState(false);

  useEffect(() => {
    const handleLangChange = () => {
      setLang((localStorage.getItem('medsync_lang') as 'en' | 'ar') || 'en');
    };
    window.addEventListener('languageChange', handleLangChange);
    return () => window.removeEventListener('languageChange', handleLangChange);
  }, []);

  useEffect(() => {
    const loadUserProfile = () => {
      try {
        // Try getting from saved profile first
        const savedProfile = localStorage.getItem('medsync_user_profile');
        if (savedProfile) {
          const parsed = JSON.parse(savedProfile);
          setUserInfo(prev => ({
            ...prev,
            name: parsed.name || '',
            email: parsed.email || '',
            phone: parsed.phone || ''
          }));
        } else {
            // Fallback to fetching basic profile if no local saved form data
            api.user.getProfile().then(profile => {
                if (profile) {
                    setUserInfo(prev => ({
                        ...prev,
                        name: profile.name || '',
                        email: profile.email || '',
                        phone: profile.phone || ''
                    }));
                }
            });
        }
      } catch (e) {
        console.error("Error loading profile", e);
      }
    };
    loadUserProfile();
  }, []);

  // Save user info to local storage on change
  useEffect(() => {
    if (userInfo.name || userInfo.email || userInfo.phone) {
        localStorage.setItem('medsync_user_profile', JSON.stringify(userInfo));
    }
  }, [userInfo]);

  // Fetch Available Slots
  useEffect(() => {
    const fetchSlots = async () => {
        if (selectedDoctor && bookingDate) {
            setSlotsLoading(true);
            try {
                const slots = await api.user.getAvailableSlots(selectedDoctor, bookingDate);
                setTimeSlots(slots);
            } catch (e) {
                console.error(e);
                setTimeSlots([]);
            } finally {
                setSlotsLoading(false);
            }
        } else {
             setTimeSlots([]);
        }
    };
    fetchSlots();
  }, [selectedDoctor, bookingDate]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [appts, docs] = await Promise.all([
        api.user.getAppointments(),
        api.user.getDoctors()
      ]);
      setAppointments((appts as any[]) || []);
      setDoctorsList((docs as any[]) || []);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    const preSelectedDocId = sessionStorage.getItem('medsync_selected_doctor');
    if (preSelectedDocId) {
      setSelectedDoctor(Number(preSelectedDocId));
      setActiveTab('book');
      sessionStorage.removeItem('medsync_selected_doctor');
    }
  }, [doctorsList]); // Add dependency to ensure list is loaded

  const t = {
    en: {
      title: 'Your Appointments',
      subtitle: 'Manage your medical consultations with smart scheduling',
      upcoming: 'Upcoming',
      bookNew: 'Book New',
      history: 'History',
      upcomingTitle: 'Upcoming Appointments',
      confirmed: 'Confirmed',
      videoCall: 'Video Call',
      online: 'Online',
      inPerson: 'In-Person',
      joinVideo: 'Join Video Call',
      reschedule: 'Reschedule',
      cancel: 'Cancel',
      bookTitle: 'Book an Appointment',
      bookSubtitle: 'Schedule a consultation with a healthcare professional',
      selectDoc: 'Select Doctor',
      consType: 'Consultation Type',
      date: 'Date',
      timeSlot: 'Time Slot',
      selectTime: 'Select time',
      yourInfo: 'Your Information',
      fullName: 'Full Name',
      email: 'Email',
      phone: 'Phone Number',
      notes: 'Additional notes (optional)',
      guarantee: 'Money-back Guarantee',
      guaranteeText: 'Not satisfied? Get a full refund for canceled or unfulfilled services.',
      confirmAppt: 'Confirm Appointment',
      calendar: 'Calendar',
      availableSlots: 'Available Slots',
      historyTitle: 'Appointment History',
      status: 'Status',
      completed: 'Completed',
      cancelled: 'Cancelled',
      download: 'Download Report',
      downloading: 'Downloading...',
      bookFollowUp: 'Book Again',
      success: 'Appointment Booked!',
      successMsg: 'Your appointment has been successfully scheduled.',
      viewAppts: 'View My Appointments',
      noAppts: 'No upcoming appointments.',
      noHistory: 'No past appointments found.',
      medicalCenter: 'Medical Center',
      pending: 'Pending',
      processing: 'Processing...',
      loadingSlots: 'Loading slots...',
      noSlots: 'No available slots for this date.',
      priceLabel: 'Price:'
    },
    ar: {
      title: 'مواعيد',
      subtitle: 'أدر استشاراتك الطبية بجدولة ذكية',
      upcoming: 'القادمة',
      bookNew: 'حجز جديد',
      history: 'السجل',
      upcomingTitle: 'المواعيد القادمة',
      confirmed: 'مؤكد',
      videoCall: 'مكالمة فيديو',
      online: 'عبر الإنترنت',
      inPerson: 'شخصي',
      joinVideo: 'انضم لمكالمة الفيديو',
      reschedule: 'إعادة جدولة',
      cancel: 'إلغاء',
      bookTitle: 'حجز موعد',
      bookSubtitle: 'جدول استشارة مع أخصائي رعاية صحية',
      selectDoc: 'اختر الطبيب',
      consType: 'نوع الاستشارة',
      date: 'التاريخ',
      timeSlot: 'الفترة الزمنية',
      selectTime: 'اختر الوقت',
      yourInfo: 'معلوماتك',
      fullName: 'الاسم الكامل',
      email: 'البريد الإلكتروني',
      phone: 'رقم الهاتف',
      notes: 'ملاحظات إضافية (اختياري)',
      guarantee: 'ضمان استعادة الأموال',
      guaranteeText: 'غير راضٍ؟ احصل على استرداد كامل للخدمات الملغاة أو غير المنفذة.',
      confirmAppt: 'تأكيد الموعد',
      calendar: 'التقويم',
      availableSlots: 'الفترات المتاحة',
      historyTitle: 'سجل المواعيد',
      status: 'الحالة',
      completed: 'مكتمل',
      cancelled: 'ملغى',
      download: 'تنزيل التقرير',
      downloading: 'جاري التنزيل...',
      bookFollowUp: 'حجز مرة أخرى',
      success: 'تم حجز الموعد!',
      successMsg: 'تم جدولة موعدك بنجاح.',
      viewAppts: 'عرض مواعيدي',
      noAppts: 'لا توجد مواعيد قادمة.',
      noHistory: 'لم يتم العثور على مواعيد سابقة.',
      medicalCenter: 'مركز طبي',
      pending: 'معلق',
      processing: 'جاري المعالجة...',
      loadingSlots: 'جاري تحميل الفترات...',
      noSlots: 'لا توجد فترات متاحة لهذا التاريخ.',
      priceLabel: 'السعر:'
    }
  }[lang];

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setUserInfo({ ...userInfo, [e.target.name]: e.target.value });
  };

  const handleBooking = async () => {
    if (!selectedDoctor) {
        alert(lang === 'en' ? 'Please select a doctor' : 'يرجى اختيار طبيب');
        return;
    }
    if (!userInfo.name.trim() || !userInfo.email.trim() || !userInfo.phone.trim()) {
        alert(lang === 'en' ? 'Please fill in your contact information' : 'يرجى ملء معلومات الاتصال الخاصة بك');
        return;
    }
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(userInfo.email)) {
        alert(lang === 'en' ? 'Invalid email address' : 'عنوان البريد الإلكتروني غير صحيح');
        return;
    }

    if (!bookingDate || !bookingTime) {
        alert(lang === 'en' ? 'Please select a date and time' : 'يرجى اختيار التاريخ والوقت');
        return;
    }

    setProcessing(true);
    const doc = doctorsList.find(d => d.id === selectedDoctor);
    const newAppointment = {
      id: Date.now(),
      doctor: doc?.name || "Dr. Assigned",
      role: doc?.specialization,
      date: bookingDate,
      time: bookingTime,
      type: consultationType,
      status: "confirmed",
      seed: doc?.seed || "doctor",
      patientName: userInfo.name, // Pass the dynamic user name
      pSeed: userInfo.name.toLowerCase().replace(/\s/g, '') // Generate seed based on name
    };
    
    try {
      await api.user.bookAppointment(newAppointment);
      await fetchData(); // Refresh data immediately
      setShowSuccess(true);
    } catch (e) {
      console.error(e);
      alert('Booking failed');
    } finally {
      setProcessing(false);
    }
  };

  const handleCancel = async (id: number) => {
    if (confirm(lang === 'en' ? 'Are you sure you want to cancel this appointment?' : 'هل أنت متأكد أنك تريد إلغاء هذا الموعد؟')) {
      setLoading(true);
      try {
        await api.user.cancelAppointment(id);
        await fetchData(); // Force refresh to update UI
        alert(lang === 'en' ? 'Appointment cancelled successfully' : 'تم إلغاء الموعد بنجاح');
      } catch (error) {
        console.error("Cancel error", error);
        alert(lang === 'en' ? 'Failed to cancel appointment' : 'فشل إلغاء الموعد');
      } finally {
        setLoading(false);
      }
    }
  };

  const handleReschedule = (id: number) => {
    const currentApt = appointments.find(a => a.id === id);
    if (!currentApt) return;
    setRescheduleData({
        id: currentApt.id,
        date: currentApt.date || todayStr,
        time: currentApt.time || '09:00 AM'
    });
  };

  const submitReschedule = async () => {
      if (!rescheduleData || !rescheduleData.id) return;
      setLoading(true);
      try {
        await api.user.updateAppointment(rescheduleData.id, { date: rescheduleData.date, time: rescheduleData.time, status: 'confirmed' });
        await fetchData(); // Force refresh
        alert(lang === 'en' ? 'Appointment rescheduled successfully' : 'تم إعادة جدولة الموعد بنجاح');
        setRescheduleData(null);
      } catch (error) {
        console.error("Reschedule error", error);
        alert(lang === 'en' ? 'Failed to reschedule' : 'فشل إعادة الجدولة');
      } finally {
        setLoading(false);
      }
  };

  const handleBookAgain = (apt: any) => {
    const doc = doctorsList.find(d => d.name === apt.doctor);
    if (doc) {
      setSelectedDoctor(doc.id);
      setActiveTab('book');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      alert(lang === 'en' ? 'Doctor information not found.' : 'معلومات الطبيب غير متوفرة.');
    }
  };

  const handleJoinCall = (apt: any) => {
    sessionStorage.setItem('medsync_active_call', JSON.stringify({
      id: apt.id,
      name: apt.doctor,
      duration: '00:00',
      startTime: Date.now(),
      image: apt.dSeed || apt.seed || 'doctor' 
    }));
    onNavigate(View.USER_CONSULTATIONS);
  };

  const handleDownloadReport = async (id: number) => {
    setDownloadingId(id);
    try {
        const content = await api.user.generateReport(id);
        const element = document.createElement('a');
        const file = new Blob([content], {type: 'text/plain'});
        element.href = URL.createObjectURL(file);
        element.download = `Report-${id}.txt`;
        document.body.appendChild(element);
        element.click();
        document.body.removeChild(element);
        alert(lang === 'en' ? 'Report downloaded successfully' : 'تم تنزيل التقرير بنجاح');
    } catch (e) {
        console.error(e);
        alert('Failed to generate report');
    } finally {
        setDownloadingId(null);
    }
  };

  const resetBooking = () => {
    setShowSuccess(false);
    setActiveTab('upcoming');
    setSelectedDoctor(null);
    setBookingDate(todayStr);
    setBookingTime('');
  };

  const handleDayClick = (day: number) => {
    // Format YYYY-MM-DD
    const formattedDate = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    setBookingDate(formattedDate);
  };

  const upcomingList = appointments.filter(a => a.status === 'confirmed' || a.status === 'pending');
  const historyList = appointments.filter(a => a.status === 'completed' || a.status === 'cancelled');

  return (
    <div className="flex bg-gray-50 min-h-screen" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      <Sidebar userType="user" onNavigate={onNavigate} currentView={View.USER_APPOINTMENTS} />
      <div className="flex-1 md:ml-64 md:rtl:mr-64 md:rtl:ml-0 transition-all">
        <TopBar userType="user" onNavigate={onNavigate} />
        
        <main className="p-8">
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-slate-900">{t.title}</h1>
            <p className="text-lg text-slate-500 mt-2">{t.subtitle}</p>
          </div>

          <div className="flex gap-2 border-b border-slate-200 mb-8">
            <button 
              onClick={() => setActiveTab('upcoming')}
              className={`px-6 py-3 font-medium text-sm transition-colors rounded-t-lg ${activeTab === 'upcoming' ? 'bg-blue-600 text-white' : 'text-slate-600 hover:bg-slate-100'}`}
            >
              {t.upcoming}
            </button>
            <button 
              onClick={() => setActiveTab('book')}
              className={`px-6 py-3 font-medium text-sm transition-colors rounded-t-lg ${activeTab === 'book' ? 'bg-blue-600 text-white' : 'text-slate-600 hover:bg-slate-100'}`}
            >
              {t.bookNew}
            </button>
            <button 
              onClick={() => setActiveTab('history')}
              className={`px-6 py-3 font-medium text-sm transition-colors rounded-t-lg ${activeTab === 'history' ? 'bg-blue-600 text-white' : 'text-slate-600 hover:bg-slate-100'}`}
            >
              {t.history}
            </button>
          </div>

          {activeTab === 'upcoming' && (
            <div>
              <h2 className="text-2xl font-bold text-slate-900 mb-6">{t.upcomingTitle}</h2>
              {loading ? (
                <div className="flex justify-center py-12"><Loader2 className="w-10 h-10 animate-spin text-blue-600" /></div>
              ) : upcomingList.length === 0 ? (
                <div className="bg-white rounded-xl border border-slate-200 p-12 text-center text-slate-500">
                  <p>{t.noAppts}</p>
                  <button onClick={() => setActiveTab('book')} className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                    {t.bookNew}
                  </button>
                </div>
              ) : (
                <div className="space-y-6">
                  {upcomingList.map((apt) => (
                    <div key={apt.id} className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-500">
                      <div className="p-6">
                        <div className="flex justify-between items-start mb-6">
                          <div>
                            <h3 className="text-lg font-bold text-slate-900">{apt.doctor}</h3>
                            <p className="text-sm font-semibold text-blue-600">{apt.role}</p>
                          </div>
                          <span className={`px-3 py-1 text-xs font-bold rounded-full ${apt.status === 'confirmed' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-800'}`}>
                            {apt.status === 'confirmed' ? t.confirmed : t.pending}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-y-6 gap-x-8 text-sm text-slate-500 border-y border-slate-100 py-6 mb-6">
                          <div className="flex items-center gap-3">
                            <Calendar className="w-5 h-5 text-slate-400" />
                            <span className="text-slate-700">{apt.date}</span>
                          </div>
                          <div className="flex items-center gap-3">
                            <Clock className="w-5 h-5 text-slate-400" />
                            <span className="text-slate-700 rtl:dir-ltr">{apt.time}</span>
                          </div>
                          <div className="flex items-center gap-3">
                            {apt.type === 'video' || apt.type === 'Online Consultation' ? <Video className="w-5 h-5 text-slate-400" /> : <Stethoscope className="w-5 h-5 text-slate-400" />}
                            <span className="text-slate-700">{apt.type === 'video' || apt.type === 'Online Consultation' ? t.videoCall : t.inPerson}</span>
                          </div>
                          <div className="flex items-center gap-3">
                            <MapPin className="w-5 h-5 text-slate-400" />
                            <span className="text-slate-700">{apt.type === 'video' || apt.type === 'Online Consultation' ? t.online : t.medicalCenter}</span>
                          </div>
                        </div>

                        <div className="flex flex-col sm:flex-row gap-3">
                          {(apt.type === 'video' || apt.type === 'Online Consultation') && (
                            <button 
                              onClick={() => handleJoinCall(apt)}
                              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2.5 rounded-lg font-medium text-sm transition-colors flex items-center justify-center gap-2"
                            >
                              <Video className="w-4 h-4" /> {t.joinVideo}
                            </button>
                          )}
                          <button 
                            onClick={() => handleReschedule(apt.id)}
                            className="flex-1 bg-gray-50 border border-slate-200 text-slate-700 hover:bg-slate-100 py-2.5 rounded-lg font-medium text-sm transition-colors"
                          >
                            {t.reschedule}
                          </button>
                          <button 
                            onClick={() => handleCancel(apt.id)}
                            className="flex-1 bg-white border border-slate-200 text-red-600 hover:bg-red-50 py-2.5 rounded-lg font-medium text-sm transition-colors"
                          >
                            {t.cancel}
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'book' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {showSuccess ? (
                <div className="lg:col-span-3 bg-white rounded-xl border border-green-100 shadow-sm p-12 text-center animate-in fade-in zoom-in duration-300">
                  <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                    <CheckCircle2 className="w-10 h-10 text-green-600" />
                  </div>
                  <h3 className="text-3xl font-bold text-slate-900 mb-4">{t.success}</h3>
                  <p className="text-slate-500 mb-8">{t.successMsg}</p>
                  <button 
                    onClick={resetBooking}
                    className="px-8 py-3 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 transition-colors"
                  >
                    {t.viewAppts}
                  </button>
                </div>
              ) : (
                <>
                  <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 shadow-sm">
                    <div className="p-8 border-b border-slate-100">
                      <h3 className="text-2xl font-bold text-slate-900 mb-1">{t.bookTitle}</h3>
                      <p className="text-slate-500 text-sm">{t.bookSubtitle}</p>
                    </div>

                    <div className="p-8 space-y-8">
                      <div>
                        <label className="block text-sm font-semibold text-slate-900 mb-3">{t.selectDoc}</label>
                        <div className="space-y-2">
                          {doctorsList.map((doc) => (
                            <button
                              key={doc.id}
                              onClick={() => setSelectedDoctor(doc.id)}
                              className={`w-full text-left p-4 border rounded-xl transition-colors flex flex-col gap-1 ${
                                selectedDoctor === doc.id 
                                  ? 'border-blue-500 bg-blue-50/50 ring-1 ring-blue-500' 
                                  : 'border-slate-200 hover:bg-slate-50'
                              }`}
                            >
                              <div className="flex justify-between items-center w-full">
                                <span className="font-semibold text-slate-900">{doc.name}</span>
                                <span className="text-xs text-blue-600 bg-blue-50 px-2 py-1 rounded border border-blue-100">
                                    {/* Display base price as hint */}
                                    {doc.price} EGP
                                </span>
                              </div>
                              <span className="text-sm text-slate-500">{doc.specialization}</span>
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-semibold text-slate-900 mb-3">{t.consType}</label>
                        <div className="grid grid-cols-2 gap-4">
                          <button 
                            onClick={() => setConsultationType('video')}
                            className={`py-4 px-4 border rounded-xl font-semibold text-center transition-all ${
                              consultationType === 'video'
                                ? 'bg-blue-50 border-blue-500 text-blue-700 ring-1 ring-blue-500'
                                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                            }`}
                          >
                            {t.videoCall}
                          </button>
                          <button 
                            onClick={() => setConsultationType('in-person')}
                            className={`py-4 px-4 border rounded-xl font-semibold text-center transition-all ${
                              consultationType === 'in-person'
                                ? 'bg-blue-50 border-blue-500 text-blue-700 ring-1 ring-blue-500'
                                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                            }`}
                          >
                            {t.inPerson}
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                          <label className="block text-sm font-semibold text-slate-900 mb-3">{t.date}</label>
                          <input 
                            type="date" 
                            min={todayStr}
                            value={bookingDate}
                            onChange={(e) => setBookingDate(e.target.value)}
                            className="w-full px-4 py-3 bg-gray-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-slate-700" 
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-semibold text-slate-900 mb-3">{t.timeSlot}</label>
                          <div className="relative">
                            <select 
                              value={bookingTime}
                              onChange={(e) => setBookingTime(e.target.value)}
                              disabled={slotsLoading}
                              className="w-full px-4 py-3 bg-gray-50 border border-slate-200 rounded-xl appearance-none focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-slate-700 pr-10 rtl:pl-10 rtl:pr-4"
                            >
                              <option value="">{slotsLoading ? t.loadingSlots : t.selectTime}</option>
                              {timeSlots.map(t => <option key={t} value={t}>{t}</option>)}
                            </select>
                            <ChevronDown className="absolute right-4 rtl:right-auto rtl:left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                          </div>
                        </div>
                      </div>

                      <div className="pt-6 border-t border-slate-200">
                        <label className="block text-sm font-semibold text-slate-900 mb-4">{t.yourInfo}</label>
                        <div className="space-y-4">
                          <input 
                            type="text" 
                            name="name"
                            value={userInfo.name}
                            onChange={handleInputChange}
                            placeholder={t.fullName} 
                            className="w-full px-4 py-3 bg-gray-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500" 
                          />
                          <input 
                            type="email" 
                            name="email"
                            value={userInfo.email}
                            onChange={handleInputChange}
                            placeholder={t.email} 
                            className="w-full px-4 py-3 bg-gray-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500" 
                          />
                          <input 
                            type="tel" 
                            name="phone"
                            value={userInfo.phone}
                            onChange={handleInputChange}
                            placeholder={t.phone} 
                            className="w-full px-4 py-3 bg-gray-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500" 
                          />
                          <textarea 
                            name="notes"
                            value={userInfo.notes}
                            onChange={handleInputChange}
                            placeholder={t.notes} 
                            className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 h-24 resize-none"
                          ></textarea>
                        </div>
                      </div>

                      <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 flex gap-3">
                        <Info className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                        <div>
                          <h4 className="text-sm font-bold text-blue-900">{t.guarantee}</h4>
                          <p className="text-xs text-blue-700 mt-1">{t.guaranteeText}</p>
                        </div>
                      </div>

                      <button 
                        onClick={handleBooking}
                        disabled={!selectedDoctor || processing}
                        className={`w-full py-4 text-white font-bold rounded-xl transition-colors shadow-sm text-sm flex items-center justify-center gap-2 ${
                          !selectedDoctor || processing ? 'bg-blue-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'
                        }`}
                      >
                        {processing ? <Loader2 className="w-5 h-5 animate-spin" /> : null}
                        {processing ? t.processing : t.confirmAppt}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 sticky top-24">
                      <h3 className="text-lg font-bold text-slate-900 mb-6">{t.calendar}</h3>
                      <p className="text-xs text-slate-500 mb-2">{new Date().toLocaleString(lang === 'ar' ? 'ar-EG' : 'en-US', { month: 'long', year: 'numeric' })}</p>
                      
                      <div className="mb-6">
                        <div className="grid grid-cols-7 gap-1 mb-2">
                          {weekDays.map(day => (
                            <div key={day} className="text-center text-xs font-semibold text-slate-400 py-1">{day}</div>
                          ))}
                        </div>
                        <div className="grid grid-cols-7 gap-1">
                          {Array.from({ length: startDayOffset }).map((_, i) => (
                            <div key={`empty-${i}`} className="aspect-square"></div>
                          ))}
                          
                          {daysInMonth.map(day => {
                            // Format date YYYY-MM-DD
                            const dateStr = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                            const isSelected = bookingDate === dateStr;
                            const isToday = todayStr === dateStr;
                            return (
                              <button 
                                key={day}
                                onClick={() => handleDayClick(day)}
                                className={`aspect-square rounded-lg flex items-center justify-center text-sm font-medium transition-colors
                                  ${isSelected ? 'bg-blue-600 text-white shadow-sm' : 
                                    isToday ? 'bg-slate-100 text-slate-900 border border-slate-200 font-bold' : 
                                    'text-slate-600 hover:bg-slate-50'}`}
                              >
                                {day}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div>
                        <h4 className="text-sm font-bold text-slate-900 mb-3">{t.availableSlots}</h4>
                        <div className="grid grid-cols-2 gap-2">
                          {slotsLoading ? (
                             <div className="col-span-2 py-4 flex justify-center"><Loader2 className="w-6 h-6 animate-spin text-blue-600" /></div>
                          ) : timeSlots.length > 0 ? (
                              timeSlots.map(time => (
                                <button
                                  key={time}
                                  onClick={() => setBookingTime(time)}
                                  className={`py-2 px-3 text-xs font-medium rounded-lg border transition-colors ${
                                    bookingTime === time 
                                      ? 'bg-blue-600 text-white border-blue-600' 
                                      : 'bg-white border-slate-200 text-slate-600 hover:border-blue-300'
                                  }`}
                                >
                                  {time}
                                </button>
                              ))
                          ) : (
                              <div className="col-span-2 text-center text-xs text-slate-500 py-2">{t.noSlots}</div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {activeTab === 'history' && (
            <div>
              <h2 className="text-2xl font-bold text-slate-900 mb-6">{t.historyTitle}</h2>
              {historyList.length === 0 ? (
                <div className="bg-white rounded-xl border border-slate-200 p-12 text-center text-slate-500">
                  {t.noHistory}
                </div>
              ) : (
                <div className="space-y-6">
                  {historyList.map((apt) => (
                    <div key={apt.id} className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden opacity-75 hover:opacity-100 transition-opacity">
                      <div className="p-6">
                        <div className="flex justify-between items-start mb-6">
                          <div>
                            <h3 className="text-lg font-bold text-slate-900">{apt.doctor}</h3>
                            <p className="text-sm font-semibold text-blue-600">{apt.role}</p>
                          </div>
                          <span className={`px-3 py-1 text-xs font-bold rounded-full ${apt.status === 'completed' ? 'bg-gray-100 text-gray-700' : 'bg-red-100 text-red-700'}`}>
                            {apt.status === 'completed' ? t.completed : t.cancelled}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-y-6 gap-x-8 text-sm text-slate-500 border-y border-slate-100 py-6 mb-6">
                          <div className="flex items-center gap-3">
                            <Calendar className="w-5 h-5 text-slate-400" />
                            <span className="text-slate-700">{apt.date}</span>
                          </div>
                          <div className="flex items-center gap-3">
                            <Clock className="w-5 h-5 text-slate-400" />
                            <span className="text-slate-700 rtl:dir-ltr">{apt.time}</span>
                          </div>
                          <div className="flex items-center gap-3">
                            {apt.type === 'video' || apt.type === 'Online Consultation' ? <Video className="w-5 h-5 text-slate-400" /> : <Stethoscope className="w-5 h-5 text-slate-400" />}
                            <span className="text-slate-700">{apt.type === 'video' || apt.type === 'Online Consultation' ? t.videoCall : t.inPerson}</span>
                          </div>
                          <div className="flex items-center gap-3">
                            <MapPin className="w-5 h-5 text-slate-400" />
                            <span className="text-slate-700">{apt.type === 'video' || apt.type === 'Online Consultation' ? t.online : t.medicalCenter}</span>
                          </div>
                        </div>

                        <div className="flex flex-col sm:flex-row gap-3">
                          <button 
                            onClick={() => handleBookAgain(apt)}
                            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2.5 rounded-lg font-medium text-sm transition-colors flex items-center justify-center gap-2"
                          >
                            <RotateCcw className="w-4 h-4" /> {t.bookFollowUp}
                          </button>
                          <button 
                            onClick={() => handleDownloadReport(apt.id)}
                            disabled={downloadingId === apt.id}
                            className="flex-1 bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 py-2.5 rounded-lg font-medium text-sm transition-colors flex items-center justify-center gap-2"
                          >
                            {downloadingId === apt.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
                            {downloadingId === apt.id ? t.downloading : t.download}
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Reschedule Modal */}
          {rescheduleData && (
            <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in duration-200">
                <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl p-6 animate-in zoom-in-95 duration-200">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="text-xl font-bold text-slate-900">{t.reschedule}</h3>
                        <button onClick={() => setRescheduleData(null)} className="p-1 hover:bg-slate-100 rounded-full transition-colors">
                            <X className="w-5 h-5 text-slate-500" />
                        </button>
                    </div>
                    
                    <div className="space-y-4 mb-6">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">{t.date}</label>
                            <input 
                                type="date" 
                                value={rescheduleData.date}
                                onChange={(e) => setRescheduleData({...rescheduleData, date: e.target.value})}
                                className="w-full px-4 py-2 bg-gray-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">{t.timeSlot}</label>
                            <div className="relative">
                                <select 
                                    value={rescheduleData.time}
                                    onChange={(e) => setRescheduleData({...rescheduleData, time: e.target.value})}
                                    className="w-full px-4 py-2 bg-gray-50 border border-slate-200 rounded-lg appearance-none focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                                >
                                    {timeSlots.length > 0 ? timeSlots.map(ts => <option key={ts} value={ts}>{ts}</option>) : <option value={rescheduleData.time}>{rescheduleData.time}</option>}
                                </select>
                                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                            </div>
                        </div>
                    </div>

                    <div className="flex gap-3">
                        <button 
                            onClick={() => setRescheduleData(null)}
                            className="flex-1 py-2.5 border border-slate-200 text-slate-700 rounded-xl font-medium hover:bg-slate-50 transition-colors"
                        >
                            {t.cancel}
                        </button>
                        <button 
                            onClick={submitReschedule}
                            className="flex-1 py-2.5 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 transition-colors shadow-sm"
                        >
                            {t.confirmAppt}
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

export default UserAppointments;
