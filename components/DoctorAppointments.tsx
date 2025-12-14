
import React, { useState, useEffect } from 'react';
import Sidebar from './Sidebar';
import TopBar from './TopBar';
import { View } from '../types';
import { Search, ChevronDown, Clock, MapPin, Pen, X, Video, Plus, Calendar, Filter, Loader2 } from 'lucide-react';
import { api } from '../services/api';

interface Props {
  onNavigate: (view: View) => void;
}

const DoctorAppointments: React.FC<Props> = ({ onNavigate }) => {
  const [lang, setLang] = useState<'en' | 'ar'>(() => 
    (localStorage.getItem('medsync_lang') as 'en' | 'ar') || 'en'
  );

  const [appointments, setAppointments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [filterType, setFilterType] = useState('All Types');
  const [filterStatus, setFilterStatus] = useState('All Status');
  const [filterDate, setFilterDate] = useState('');
  
  // New Appointment Form State
  const [showAddForm, setShowAddForm] = useState(false);
  const [newAppt, setNewAppt] = useState({
    name: '',
    date: '',
    time: '',
    type: 'Clinic Visit'
  });

  // Reschedule Modal State
  const [rescheduleData, setRescheduleData] = useState<{id: number | null, date: string, time: string} | null>(null);

  useEffect(() => {
    const handleLangChange = () => {
      setLang((localStorage.getItem('medsync_lang') as 'en' | 'ar') || 'en');
    };
    window.addEventListener('languageChange', handleLangChange);
    
    fetchAppointments();

    return () => window.removeEventListener('languageChange', handleLangChange);
  }, []);

  const fetchAppointments = async () => {
    setLoading(true);
    try {
      const data: any = await api.doctor.getAppointments();
      // Enrich data with icons if missing from API
      const enrichedData = data.map((apt: any) => ({
        ...apt,
        icon: apt.type === 'Online Consultation' ? '💻' : apt.type === 'Home Visit' ? '🏠' : '🏥',
        location: apt.location || (apt.type === 'Online Consultation' ? 'Online' : 'Main Clinic'),
        duration: apt.duration || '30 mins'
      }));
      setAppointments(enrichedData);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddAppointment = async () => {
    if (!newAppt.name || !newAppt.date || !newAppt.time) {
      alert(lang === 'en' ? 'Please fill in all fields' : 'يرجى ملء جميع الحقول');
      return;
    }
    
    let iconChar = '🏥';
    let locationText = 'Main Clinic';
    
    if (newAppt.type === 'Online Consultation') {
      iconChar = '💻';
      locationText = 'Online';
    } else if (newAppt.type === 'Home Visit') {
      iconChar = '🏠';
      locationText = 'Patient Home';
    }

    const newId = Date.now();
    const appointment = {
      id: newId,
      name: newAppt.name,
      type: newAppt.type,
      date: newAppt.date,
      time: newAppt.time, // Assuming HTML time input format (HH:MM)
      duration: '30 mins',
      location: locationText,
      status: 'confirmed', // New appointments default to confirmed for this flow
      icon: iconChar,
      seed: newAppt.name.toLowerCase().replace(/\s/g, '') // Generate seed from name
    };
    
    try {
        await api.doctor.addAppointment(appointment);
        setAppointments([appointment, ...appointments]);
        setShowAddForm(false);
        setNewAppt({ name: '', date: '', time: '', type: 'Clinic Visit' });
        alert(lang === 'en' ? 'Appointment created successfully!' : 'تم إنشاء الموعد بنجاح!');
    } catch (error) {
        console.error("Failed to add appointment", error);
        alert("Failed to create appointment.");
    }
  };

  const handleCancel = async (id: number) => {
    if(confirm(lang === 'en' ? 'Are you sure you want to cancel this appointment?' : 'هل أنت متأكد من إلغاء هذا الموعد؟')) {
      try {
        await api.doctor.cancelAppointment(id);
        fetchAppointments();
      } catch(e) {
        console.error(e);
        alert('Failed to cancel appointment');
      }
    }
  };

  const handleReschedule = (id: number) => {
    const currentAppt = appointments.find(a => a.id === id);
    if (!currentAppt) return;
    setRescheduleData({
        id: currentAppt.id,
        date: currentAppt.date,
        time: currentAppt.time
    });
  };

  const submitReschedule = async () => {
      if (!rescheduleData || !rescheduleData.id) return;
      try {
          await api.doctor.updateAppointment(rescheduleData.id, { date: rescheduleData.date, time: rescheduleData.time, status: 'confirmed' });
          await fetchAppointments();
          alert(lang === 'en' ? 'Appointment rescheduled successfully.' : 'تم إعادة جدولة الموعد بنجاح.');
          setRescheduleData(null);
      } catch (e) {
          alert('Failed to reschedule');
      }
  };

  const handleJoinCall = (appt: any) => {
    // Logic: Only allow joining if status is confirmed and type is online
    if (appt.status === 'pending') {
      alert(lang === 'en' ? 'Appointment is pending confirmation.' : 'الموعد بانتظار التأكيد.');
      return;
    }

    // Set active call data for consultation page
    sessionStorage.setItem('medsync_active_call', JSON.stringify({
      id: appt.id,
      name: appt.name,
      duration: '00:00',
      image: appt.seed || 'doctor' 
    }));
    onNavigate(View.DOCTOR_CONSULTATION);
  };

  const t = {
    en: {
      title: 'Manage Appointments',
      subtitle: 'View and manage all your scheduled appointments',
      filter: 'Filter Appointments',
      date: 'Date',
      type: 'Type',
      status: 'Status',
      allTypes: 'All Types',
      allStatus: 'All Status',
      search: 'Search',
      today: 'Today',
      clinicVisit: 'Clinic Visit',
      onlineCons: 'Online Consultation',
      homeVisit: 'Home Visit',
      confirmed: 'Confirmed',
      pending: 'Pending',
      cancelled: 'Cancelled',
      videoCall: 'Video Call',
      addTitle: 'Add New Appointment',
      addSubtitle: 'Create a new appointment slot',
      patientName: 'Patient Name',
      enterName: 'Enter patient name',
      apptDate: 'Appointment Date',
      apptTime: 'Appointment Time',
      apptType: 'Appointment Type',
      selectType: 'Select type',
      create: 'Create Appointment',
      cancel: 'Cancel',
      reset: 'Reset Filters',
      noAppts: 'No appointments found matching your filters.',
      join: 'Join Call',
      reschedule: 'Reschedule'
    },
    ar: {
      title: 'إدارة المواعيد',
      subtitle: 'عرض وإدارة جميع المواعيد المجدولة',
      filter: 'تصفية المواعيد',
      date: 'التاريخ',
      type: 'النوع',
      status: 'الحالة',
      allTypes: 'كل الأنواع',
      allStatus: 'كل الحالات',
      search: 'بحث',
      today: 'اليوم',
      clinicVisit: 'زيارة العيادة',
      onlineCons: 'استشارة عبر الإنترنت',
      homeVisit: 'زيارة منزلية',
      confirmed: 'مؤكد',
      pending: 'قيد الانتظار',
      cancelled: 'ملغى',
      videoCall: 'مكالمة فيديو',
      addTitle: 'إضافة موعد جديد',
      addSubtitle: 'إنشاء فترة موعد جديدة',
      patientName: 'اسم المريض',
      enterName: 'أدخل اسم المريض',
      apptDate: 'تاريخ الموعد',
      apptTime: 'وقت الموعد',
      apptType: 'نوع الموعد',
      selectType: 'اختر النوع',
      create: 'إنشاء الموعد',
      cancel: 'إلغاء',
      reset: 'إعادة تعيين',
      noAppts: 'لم يتم العثور على مواعيد تطابق عوامل التصفية.',
      join: 'انضم للمكالمة',
      reschedule: 'إعادة جدولة'
    }
  }[lang];

  const filteredAppointments = appointments.filter(apt => {
    // Type Filter
    const matchesType = filterType === 'All Types' || apt.type === filterType;
    
    // Status Filter (Logic adjusted to handle lowercase/uppercase discrepancies if any)
    const status = (apt.status || '').toLowerCase();
    const matchesStatus = filterStatus === 'All Status' || 
      (filterStatus === 'Confirmed' && status === 'confirmed') ||
      (filterStatus === 'Pending' && status === 'pending');
    
    // Date Filter (Direct string match for simplicity in this demo structure)
    const matchesDate = !filterDate || apt.date === filterDate;
    
    return matchesType && matchesStatus && matchesDate;
  });

  return (
    <div className="flex bg-gray-50 min-h-screen" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      <Sidebar userType="doctor" onNavigate={onNavigate} currentView={View.DOCTOR_APPOINTMENTS} />
      <div className="flex-1 md:ml-64 md:rtl:mr-64 md:rtl:ml-0 transition-all">
        <TopBar userType="doctor" onNavigate={onNavigate} />
        
        <main className="p-8">
          <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-slate-900">{t.title}</h1>
              <p className="text-slate-500 mt-2">{t.subtitle}</p>
            </div>
            <button 
              onClick={() => setShowAddForm(!showAddForm)}
              className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2.5 rounded-xl font-medium hover:bg-blue-700 transition-colors shadow-sm shadow-blue-600/20"
            >
              <Plus className="w-5 h-5" /> {t.addTitle}
            </button>
          </div>

          {/* Add New Appointment Form */}
          {showAddForm && (
            <div className="bg-white p-8 rounded-xl border border-blue-200 shadow-lg mb-8 animate-in fade-in slide-in-from-top-4 duration-300 relative">
               <button onClick={() => setShowAddForm(false)} className="absolute top-4 right-4 rtl:right-auto rtl:left-4 text-slate-400 hover:text-slate-600">
                 <X className="w-5 h-5" />
               </button>
               <h3 className="text-xl font-bold text-slate-900 mb-2">{t.addTitle}</h3>
               <p className="text-slate-500 mb-6">{t.addSubtitle}</p>
               
               <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                  <div>
                     <label className="block text-sm font-medium text-slate-700 mb-2">{t.patientName}</label>
                     <input 
                        type="text" 
                        value={newAppt.name}
                        onChange={(e) => setNewAppt({...newAppt, name: e.target.value})}
                        placeholder={t.enterName} 
                        className="w-full px-4 py-2.5 bg-gray-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500" 
                     />
                  </div>
                  <div>
                     <label className="block text-sm font-medium text-slate-700 mb-2">{t.apptDate}</label>
                     <input 
                        type="date" 
                        value={newAppt.date}
                        onChange={(e) => setNewAppt({...newAppt, date: e.target.value})}
                        className="w-full px-4 py-2.5 bg-gray-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500" 
                     />
                  </div>
                  <div>
                     <label className="block text-sm font-medium text-slate-700 mb-2">{t.apptTime}</label>
                     <input 
                        type="time" 
                        value={newAppt.time}
                        onChange={(e) => setNewAppt({...newAppt, time: e.target.value})}
                        className="w-full px-4 py-2.5 bg-gray-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500" 
                     />
                  </div>
                  <div>
                     <label className="block text-sm font-medium text-slate-700 mb-2">{t.apptType}</label>
                     <select 
                        value={newAppt.type}
                        onChange={(e) => setNewAppt({...newAppt, type: e.target.value})}
                        className="w-full px-4 py-2.5 bg-gray-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 appearance-none"
                     >
                        <option value="Clinic Visit">{t.clinicVisit}</option>
                        <option value="Online Consultation">{t.onlineCons}</option>
                        <option value="Home Visit">{t.homeVisit}</option>
                     </select>
                  </div>
               </div>
               
               <div className="flex justify-end gap-3">
                  <button onClick={() => setShowAddForm(false)} className="px-6 py-2.5 bg-white border border-slate-200 text-slate-700 rounded-xl font-medium hover:bg-slate-50 transition-colors">
                     {t.cancel}
                  </button>
                  <button onClick={handleAddAppointment} className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-xl transition-colors shadow-sm">
                     {t.create}
                  </button>
               </div>
            </div>
          )}

          {/* Filters */}
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm mb-8">
             <div className="flex items-center justify-between mb-4">
               <h3 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
                 <Filter className="w-5 h-5 text-slate-500" /> {t.filter}
               </h3>
               <button 
                 onClick={() => { setFilterType('All Types'); setFilterStatus('All Status'); setFilterDate(''); }}
                 className="text-sm text-blue-600 hover:text-blue-700 font-medium"
               >
                 {t.reset}
               </button>
             </div>
             <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                   <label className="block text-xs font-medium text-slate-500 mb-1">{t.date}</label>
                   <input 
                      type="date" 
                      value={filterDate}
                      onChange={(e) => setFilterDate(e.target.value)}
                      className="w-full px-3 py-2 bg-gray-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500" 
                   />
                </div>
                <div>
                   <label className="block text-xs font-medium text-slate-500 mb-1">{t.type}</label>
                   <div className="relative">
                     <select 
                        value={filterType}
                        onChange={(e) => setFilterType(e.target.value)}
                        className="w-full px-3 py-2 bg-gray-50 border border-slate-200 rounded-lg text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 appearance-none"
                     >
                        <option value="All Types">{t.allTypes}</option>
                        <option value="Clinic Visit">{t.clinicVisit}</option>
                        <option value="Online Consultation">{t.onlineCons}</option>
                        <option value="Home Visit">{t.homeVisit}</option>
                     </select>
                     <ChevronDown className="w-4 h-4 text-slate-400 absolute top-1/2 right-3 rtl:right-auto rtl:left-3 -translate-y-1/2 pointer-events-none" />
                   </div>
                </div>
                <div>
                   <label className="block text-xs font-medium text-slate-500 mb-1">{t.status}</label>
                   <div className="relative">
                     <select 
                        value={filterStatus}
                        onChange={(e) => setFilterStatus(e.target.value)}
                        className="w-full px-3 py-2 bg-gray-50 border border-slate-200 rounded-lg text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 appearance-none"
                     >
                        <option value="All Status">{t.allStatus}</option>
                        <option value="Confirmed">{t.confirmed}</option>
                        <option value="Pending">{t.pending}</option>
                     </select>
                     <ChevronDown className="w-4 h-4 text-slate-400 absolute top-1/2 right-3 rtl:right-auto rtl:left-3 -translate-y-1/2 pointer-events-none" />
                   </div>
                </div>
             </div>
          </div>

          {loading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="w-10 h-10 animate-spin text-blue-600" />
            </div>
          ) : (
            <div className="space-y-4">
               {filteredAppointments.length > 0 ? filteredAppointments.map((apt) => (
                  <div key={apt.id} className={`bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-all animate-in fade-in slide-in-from-bottom-2 duration-300 ${apt.status === 'cancelled' ? 'opacity-70' : ''}`}>
                     <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                        <div className="flex items-center gap-4 w-full md:w-auto">
                           <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center text-xl">
                              {apt.icon}
                           </div>
                           <div>
                              <div className="flex items-center gap-2">
                                 <h4 className="font-semibold text-slate-900 text-lg">{apt.name}</h4>
                              </div>
                              <p className="text-sm text-slate-500 font-medium">{apt.type}</p>
                           </div>
                        </div>
                        
                        <div className="flex flex-wrap items-center gap-6 text-sm text-slate-500 w-full md:w-auto">
                           <div className="flex items-center gap-2 bg-slate-50 px-3 py-1.5 rounded-lg">
                              <Calendar className="w-4 h-4 text-slate-400" />
                              <span className="rtl:dir-ltr">{apt.date}</span>
                           </div>
                           <div className="flex items-center gap-2">
                              <Clock className="w-4 h-4 text-slate-400" />
                              <span className="rtl:dir-ltr">{apt.time} ({apt.duration})</span>
                           </div>
                           <div className="flex items-center gap-2">
                              <MapPin className="w-4 h-4 text-slate-400" />
                              <span className="truncate max-w-[150px]">{apt.location}</span>
                           </div>
                        </div>

                        <div className="flex items-center gap-3 w-full md:w-auto justify-end">
                           <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide ${apt.status === 'confirmed' ? 'bg-green-100 text-green-700' : apt.status === 'cancelled' ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'}`}>
                              {apt.status === 'confirmed' ? t.confirmed : apt.status === 'cancelled' ? t.cancelled : t.pending}
                           </span>
                           {apt.type === 'Online Consultation' && apt.status === 'confirmed' && (
                             <button onClick={() => handleJoinCall(apt)} className="p-2 text-blue-500 hover:text-blue-700 hover:bg-blue-50 rounded-lg border border-slate-200 transition-colors" title={t.join}>
                               <Video className="w-4 h-4" />
                             </button>
                           )}
                           {apt.status !== 'cancelled' && (
                             <>
                               <button 
                                  onClick={() => handleReschedule(apt.id)}
                                  className="p-2 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg border border-slate-200 transition-colors"
                                  title={t.reschedule}
                               >
                                  <Pen className="w-4 h-4" />
                               </button>
                               <button 
                                  onClick={() => handleCancel(apt.id)}
                                  className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg border border-slate-200 transition-colors"
                                  title={t.cancel}
                               >
                                  <X className="w-4 h-4" />
                               </button>
                             </>
                           )}
                        </div>
                     </div>
                  </div>
               )) : (
                  <div className="text-center py-12 bg-white rounded-xl border border-slate-200">
                     <p className="text-slate-500">{t.noAppts}</p>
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
                            <label className="block text-sm font-medium text-slate-700 mb-1">{t.apptTime}</label>
                            <input 
                                type="time" 
                                value={rescheduleData.time}
                                onChange={(e) => setRescheduleData({...rescheduleData, time: e.target.value})}
                                className="w-full px-4 py-2 bg-gray-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                            />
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
                            {t.create}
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

export default DoctorAppointments;
