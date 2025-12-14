
import React, { useState, useEffect } from 'react';
import Sidebar from './Sidebar';
import TopBar from './TopBar';
import { View } from '../types';
import { Search, ChevronDown, CheckCircle2, X, Calendar, Clock, Loader2, ArrowUpDown } from 'lucide-react';
import { api } from '../services/api';

interface Props {
  onNavigate: (view: View) => void;
}

const AdminAppointments: React.FC<Props> = ({ onNavigate }) => {
  const [lang, setLang] = useState<'en' | 'ar'>(() => 
    (localStorage.getItem('medsync_lang') as 'en' | 'ar') || 'en'
  );

  const [appointments, setAppointments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('All Types');
  const [filterStatus, setFilterStatus] = useState('All Status');
  const [sortConfig, setSortConfig] = useState<{ key: string, direction: 'asc' | 'desc' }>({ key: 'date', direction: 'desc' });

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
      const data = await api.admin.getAllAppointments();
      setAppointments(data as any[]);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const t = {
    en: {
      title: 'Manage Appointments & Bookings',
      subtitle: 'Oversee and manage all appointments on the platform',
      searchPlaceholder: 'Search by patient or doctor...',
      type: 'Type',
      status: 'Status',
      patient: 'Patient',
      doctor: 'Doctor',
      confirm: 'Confirm',
      cancel: 'Cancel',
      totalAppts: 'Total Appointments',
      confirmed: 'Confirmed',
      pending: 'Pending',
      cancelled: 'Cancelled',
      rate: 'rate',
      awaiting: 'Awaiting confirmation',
      thisMonth: 'this month',
      onlineCons: 'Online Consultation',
      clinicVisit: 'Clinic Visit',
      homeVisit: 'Home Visit',
      allTypes: 'All Types',
      allStatus: 'All Status'
    },
    ar: {
      title: 'إدارة المواعيد والحجوزات',
      subtitle: 'الإشراف وإدارة جميع المواعيد على المنصة',
      searchPlaceholder: 'البحث عن طريق المريض أو الطبيب...',
      type: 'النوع',
      status: 'الحالة',
      patient: 'المريض',
      doctor: 'الطبيب',
      confirm: 'تأكيد',
      cancel: 'إلغاء',
      totalAppts: 'إجمالي المواعيد',
      confirmed: 'مؤكدة',
      pending: 'قيد الانتظار',
      cancelled: 'ملغاة',
      rate: 'معدل',
      awaiting: 'بانتظار التأكيد',
      thisMonth: 'هذا الشهر',
      onlineCons: 'استشارة عبر الإنترنت',
      clinicVisit: 'زيارة العيادة',
      homeVisit: 'زيارة منزلية',
      allTypes: 'كل الأنواع',
      allStatus: 'كل الحالات'
    }
  }[lang];

  const handleStatusChange = async (id: number | string, newStatus: string) => {
    try {
      setLoading(true);
      await api.admin.updateAppointmentStatus(id, newStatus);
      await fetchAppointments();
    } catch (error) {
      console.error(error);
      alert('Failed to update status');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'confirmed': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getTypeColor = (type: string) => {
    switch(type) {
      case 'Online Consultation': return 'bg-blue-100 text-blue-800';
      case 'Clinic Visit': return 'bg-green-100 text-green-800';
      case 'Home Visit': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const translateType = (type: string) => {
    if (type === 'Online Consultation') return t.onlineCons;
    if (type === 'Clinic Visit') return t.clinicVisit;
    if (type === 'Home Visit') return t.homeVisit;
    return type;
  };

  const translateStatus = (status: string) => {
    if (status === 'confirmed') return t.confirmed;
    if (status === 'pending') return t.pending;
    if (status === 'cancelled') return t.cancelled;
    return status;
  };

  const filteredAppointments = appointments.filter((apt: any) => {
    const matchesSearch = (apt.patient || '').toLowerCase().includes(searchTerm.toLowerCase()) || 
                          (apt.doctor || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filterType === 'All Types' || apt.type === filterType;
    const matchesStatus = filterStatus === 'All Status' || apt.status === filterStatus.toLowerCase();
    return matchesSearch && matchesType && matchesStatus;
  }).sort((a, b) => {
    if (a[sortConfig.key] < b[sortConfig.key]) return sortConfig.direction === 'asc' ? -1 : 1;
    if (a[sortConfig.key] > b[sortConfig.key]) return sortConfig.direction === 'asc' ? 1 : -1;
    return 0;
  });

  return (
    <div className="flex bg-gray-50 min-h-screen" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      <Sidebar userType="admin" onNavigate={onNavigate} currentView={View.ADMIN_APPOINTMENTS} />
      <div className="flex-1 md:ml-64 md:rtl:mr-64 md:rtl:ml-0 transition-all">
        <TopBar userType="admin" onNavigate={onNavigate} />
        
        <main className="p-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-slate-900">{t.title}</h1>
            <p className="text-slate-500 mt-2">{t.subtitle}</p>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm mb-6 flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="w-5 h-5 text-slate-400 absolute left-3 rtl:right-3 rtl:left-auto top-1/2 -translate-y-1/2" />
              <input 
                type="text" 
                placeholder={t.searchPlaceholder}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 rtl:pr-10 rtl:pl-4 pr-4 py-2 bg-gray-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
              />
            </div>
            <div className="relative">
              <select 
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="w-40 px-3 py-2 bg-gray-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 appearance-none"
              >
                <option value="All Types">{t.allTypes}</option>
                <option value="Online Consultation">{t.onlineCons}</option>
                <option value="Clinic Visit">{t.clinicVisit}</option>
                <option value="Home Visit">{t.homeVisit}</option>
              </select>
              <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 rtl:right-auto rtl:left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
            <div className="relative">
              <select 
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="w-40 px-3 py-2 bg-gray-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 appearance-none"
              >
                <option value="All Status">{t.allStatus}</option>
                <option value="Confirmed">{t.confirmed}</option>
                <option value="Pending">{t.pending}</option>
                <option value="Cancelled">{t.cancelled}</option>
              </select>
              <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 rtl:right-auto rtl:left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
            <div className="relative">
               <div className="flex items-center gap-2 border border-slate-200 rounded-xl px-3 py-2 bg-gray-50">
                  <ArrowUpDown className="w-4 h-4 text-slate-500" />
                  <select 
                    value={`${sortConfig.key}-${sortConfig.direction}`}
                    onChange={(e) => {
                       const [key, direction] = e.target.value.split('-');
                       setSortConfig({ key, direction: direction as 'asc' | 'desc' });
                    }}
                    className="bg-transparent text-sm font-medium text-slate-700 focus:outline-none appearance-none"
                  >
                     <option value="date-desc">Newest First</option>
                     <option value="date-asc">Oldest First</option>
                     <option value="doctor-asc">Doctor (A-Z)</option>
                     <option value="patient-asc">Patient (A-Z)</option>
                  </select>
               </div>
            </div>
          </div>

          {loading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="w-10 h-10 animate-spin text-blue-600" />
            </div>
          ) : (
            <div className="space-y-4">
              {filteredAppointments.map((apt: any) => (
                <div key={apt.id} className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex flex-col md:flex-row justify-between gap-6">
                    <div className="flex-1 space-y-4">
                      <div className="flex gap-2">
                         <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${getTypeColor(apt.type)}`}>
                            {translateType(apt.type)}
                         </span>
                         <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${getStatusColor(apt.status)}`}>
                            {translateStatus(apt.status)}
                         </span>
                      </div>
                      
                      <div className="flex flex-wrap gap-8">
                        <div>
                          <p className="text-xs font-medium text-slate-500 mb-1">{t.patient}</p>
                          <div className="flex items-center gap-2">
                             <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${apt.pSeed || 'patient'}`} alt={apt.patient} className="w-8 h-8 rounded-full bg-slate-100" />
                             <span className="font-medium text-slate-900">{apt.patient}</span>
                          </div>
                        </div>
                        <div>
                          <p className="text-xs font-medium text-slate-500 mb-1">{t.doctor}</p>
                          <div className="flex items-center gap-2">
                             <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${apt.dSeed || 'doctor'}`} alt={apt.doctor} className="w-8 h-8 rounded-full bg-slate-100" />
                             <span className="font-medium text-slate-900">{apt.doctor}</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-4 text-sm text-slate-500">
                         <div className="flex items-center gap-1">
                           <Calendar className="w-4 h-4" />
                           <span className="rtl:dir-ltr">{apt.date}</span>
                         </div>
                         <div className="flex items-center gap-1">
                           <Clock className="w-4 h-4" />
                           <span className="rtl:dir-ltr">{apt.time}</span>
                         </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      {apt.status === 'pending' ? (
                         <>
                           <button 
                             onClick={() => handleStatusChange(apt.id, 'confirmed')}
                             className="flex items-center gap-1 px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
                           >
                             <CheckCircle2 className="w-4 h-4" />
                             {t.confirm}
                           </button>
                           <button 
                             onClick={() => handleStatusChange(apt.id, 'cancelled')}
                             className="flex items-center gap-1 px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 transition-colors"
                           >
                             <X className="w-4 h-4" />
                             {t.cancel}
                           </button>
                         </>
                      ) : apt.status === 'cancelled' ? (
                           <button disabled className="flex items-center gap-1 px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors opacity-50 cursor-not-allowed">
                             <CheckCircle2 className="w-4 h-4" />
                             {t.confirm}
                           </button>
                      ) : (
                         <>
                           <button disabled className="flex items-center gap-1 px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors opacity-50 cursor-not-allowed">
                              <CheckCircle2 className="w-4 h-4" />
                              {t.confirm}
                           </button>
                           <button 
                             onClick={() => handleStatusChange(apt.id, 'cancelled')}
                             className="flex items-center gap-1 px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 transition-colors"
                           >
                             <X className="w-4 h-4" />
                             {t.cancel}
                           </button>
                         </>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mt-8">
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
              <div className="flex flex-col gap-1">
                <h3 className="text-sm font-medium text-slate-500">{t.totalAppts}</h3>
                <p className="text-3xl font-bold text-slate-900">{appointments.length}</p>
                <span className="text-xs font-medium text-slate-400 mt-1 rtl:dir-ltr">+892 {t.thisMonth}</span>
              </div>
            </div>
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
              <div className="flex flex-col gap-1">
                <h3 className="text-sm font-medium text-slate-500">{t.confirmed}</h3>
                <p className="text-3xl font-bold text-green-600">{appointments.filter((a: any) => a.status === 'confirmed').length}</p>
                <span className="text-xs font-medium text-slate-400 mt-1 rtl:dir-ltr">93% {t.rate}</span>
              </div>
            </div>
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
              <div className="flex flex-col gap-1">
                <h3 className="text-sm font-medium text-slate-500">{t.pending}</h3>
                <p className="text-3xl font-bold text-yellow-600">{appointments.filter((a: any) => a.status === 'pending').length}</p>
                <span className="text-xs font-medium text-slate-400 mt-1">{t.awaiting}</span>
              </div>
            </div>
             <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
              <div className="flex flex-col gap-1">
                <h3 className="text-sm font-medium text-slate-500">{t.cancelled}</h3>
                <p className="text-3xl font-bold text-red-600">{appointments.filter((a: any) => a.status === 'cancelled').length}</p>
                <span className="text-xs font-medium text-slate-400 mt-1 rtl:dir-ltr">2.8% {t.rate}</span>
              </div>
            </div>
          </div>

        </main>
      </div>
    </div>
  );
};

export default AdminAppointments;
