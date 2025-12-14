
import React, { useState, useEffect } from 'react';
import Sidebar from './Sidebar';
import TopBar from './TopBar';
import { View } from '../types';
import { 
  Users, DollarSign, Calendar, Clock, ClipboardCheck, Video, Loader2
} from 'lucide-react';
import { api } from '../services/api';

interface Props {
  onNavigate: (view: View) => void;
}

const DoctorDashboard: React.FC<Props> = ({ onNavigate }) => {
  const [lang, setLang] = useState<'en' | 'ar'>(() => 
    (localStorage.getItem('medsync_lang') as 'en' | 'ar') || 'en'
  );

  const [metrics, setMetrics] = useState({
    totalPatients: 0,
    revenue: 0,
    appointmentsToday: 0,
    consultationHours: 0,
    pendingAppointments: 0
  });

  const [revenueData, setRevenueData] = useState({
    clinic: { amount: 0, percent: 0 },
    online: { amount: 0, percent: 0 },
    home: { amount: 0, percent: 0 }
  });

  const [activities, setActivities] = useState<any[]>([]);
  const [upcomingAppointments, setUpcomingAppointments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activityFilter, setActivityFilter] = useState('all');
  const [docName, setDocName] = useState('');

  useEffect(() => {
    const handleLangChange = () => {
      setLang((localStorage.getItem('medsync_lang') as 'en' | 'ar') || 'en');
    };
    window.addEventListener('languageChange', handleLangChange);
    
    loadDashboardData();

    return () => window.removeEventListener('languageChange', handleLangChange);
  }, []);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      const data: any = await api.doctor.getDashboardMetrics();
      const appointments: any = await api.doctor.getAppointments();
      const activityData: any = await api.doctor.getRecentActivity();
      const profileData: any = await api.doctor.getProfile();
      
      setMetrics(data);
      setUpcomingAppointments(appointments.slice(0, 3));
      setActivities(activityData);
      setDocName(profileData.profile.name || '');

      // Dynamic calculation for revenue breakdown based on API data
      if (data.revenueBreakdown) {
          const totalRev = data.revenue || 1;
          const { clinic, online, home } = data.revenueBreakdown;
          
          setRevenueData({
            clinic: { amount: clinic, percent: Math.round((clinic / totalRev) * 100) },
            online: { amount: online, percent: Math.round((online / totalRev) * 100) },
            home: { amount: home, percent: Math.round((home / totalRev) * 100) }
          });
      } else {
          // Fallback if not available
          const totalRev = data.revenue;
          setRevenueData({
            clinic: { amount: 0, percent: 0 },
            online: { amount: 0, percent: 0 },
            home: { amount: 0, percent: 0 }
          });
      }

    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAction = (type: string) => {
    if (type.includes('Online') || type.includes('عبر الإنترنت') || type === 'video' || type === 'Online Consultation') {
      onNavigate(View.DOCTOR_CONSULTATION);
    } else if (type.includes('Home') || type.includes('منزلية') || type === 'Home Visit') {
      onNavigate(View.DOCTOR_HOME_VISITS);
    } else {
      onNavigate(View.DOCTOR_APPOINTMENTS);
    }
  };

  const handleActivityClick = (type: string) => {
      if (type === 'booking') onNavigate(View.DOCTOR_APPOINTMENTS);
      else if (type === 'online_start') onNavigate(View.DOCTOR_CONSULTATION);
      else if (type === 'visit_complete') onNavigate(View.DOCTOR_HOME_VISITS);
      else if (type === 'payment') onNavigate(View.DOCTOR_SUBSCRIPTION); 
  };

  const handleRevenueClick = (type: string) => {
      // Map revenue types to activity types for filtering
      const map: any = { 'Clinic': 'booking', 'Online': 'online_start', 'Home': 'visit_complete' };
      
      if (type === 'Total') {
          setActivityFilter('all');
      } else {
          setActivityFilter(map[type] || 'all');
      }
  }

  const t = {
    en: {
      title: 'Doctor Dashboard',
      subtitle: `Welcome back${docName ? ', ' + docName : ''}! Here's your performance overview.`,
      totalPatients: 'Total Patients',
      revenue: 'Revenue (This Month)',
      appointmentsToday: 'Appointments Today',
      consHours: 'Consultation Hours',
      upcomingTitle: 'Upcoming Appointments Today',
      upcomingSubtitle: `You have ${metrics.appointmentsToday} appointments scheduled`,
      revenueOverview: 'Revenue Overview',
      revenueSubtitle: 'This month performance',
      totalEarnings: 'Total Earnings',
      clinicVisits: 'Clinic Visits',
      onlineCons: 'Online Consultations',
      homeVisits: 'Home Visits',
      recentActivity: 'Recent Activity',
      recentSubtitle: 'Latest updates from your clinic',
      bookedAppt: 'Booked appointment',
      startedCons: 'Started online consultation',
      visitCompleted: 'Home visit completed',
      paymentReceived: 'Payment received',
      start: 'Start',
      pending: 'pending',
      thisMonth: 'This month',
      ago: 'ago',
      hours: 'hours',
      day: 'day'
    },
    ar: {
      title: 'لوحة تحكم الطبيب',
      subtitle: `أهلاً بك${docName ? '، ' + docName : ''}! إليك نظرة عامة على أدائك.`,
      totalPatients: 'إجمالي المرضى',
      revenue: 'الإيرادات (هذا الشهر)',
      appointmentsToday: 'مواعيد اليوم',
      consHours: 'ساعات الاستشارة',
      upcomingTitle: 'المواعيد القادمة اليوم',
      upcomingSubtitle: `لديك ${metrics.appointmentsToday} مواعيد مجدولة`,
      revenueOverview: 'نظرة عامة على الإيرادات',
      revenueSubtitle: 'أداء هذا الشهر',
      totalEarnings: 'إجمالي الأرباح',
      clinicVisits: 'زيارات العيادة',
      onlineCons: 'استشارات عبر الإنترنت',
      homeVisits: 'زيارات منزلية',
      recentActivity: 'النشاط الأخير',
      recentSubtitle: 'آخر التحديثات من عيادتك',
      bookedAppt: 'حجز موعد',
      startedCons: 'بدأ استشارة عبر الإنترنت',
      visitCompleted: 'تمت الزيارة المنزلية',
      paymentReceived: 'تم استلام الدفعة',
      start: 'ابدأ',
      pending: 'قيد الانتظار',
      thisMonth: 'هذا الشهر',
      ago: 'منذ',
      hours: 'ساعات',
      day: 'يوم'
    }
  }[lang];

  const getActivityConfig = (type: string) => {
    switch (type) {
      case 'booking':
        return { icon: Calendar, desc: t.bookedAppt, color: 'text-blue-500', bg: 'bg-blue-50' };
      case 'online_start':
        return { icon: Video, desc: t.startedCons, color: 'text-purple-500', bg: 'bg-purple-50' };
      case 'visit_complete':
        return { icon: ClipboardCheck, desc: t.visitCompleted, color: 'text-green-500', bg: 'bg-green-50' };
      case 'payment':
        return { icon: DollarSign, desc: t.paymentReceived, color: 'text-orange-500', bg: 'bg-orange-50' };
      default:
        return { icon: Calendar, desc: '', color: 'text-slate-500', bg: 'bg-slate-100' };
    }
  };

  const filteredActivities = activities.filter(a => activityFilter === 'all' || a.type === activityFilter);

  return (
    <div className="flex bg-gray-50 min-h-screen" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      <Sidebar userType="doctor" onNavigate={onNavigate} currentView={View.DOCTOR_DASHBOARD} />
      <div className="flex-1 md:ms-64 transition-all">
        <TopBar userType="doctor" onNavigate={onNavigate} />
        
        <main className="p-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-slate-900">{t.title}</h1>
            <p className="text-lg text-slate-500 mt-2">{t.subtitle}</p>
          </div>

          {loading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="w-10 h-10 animate-spin text-blue-600" />
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <MetricCard 
                  title={t.totalPatients} 
                  value={metrics.totalPatients} 
                  trend="+12%" 
                  icon={Users} 
                  iconBg="bg-blue-500" 
                  trendColor="text-green-600"
                  onClick={() => onNavigate(View.DOCTOR_PATIENT_HISTORY)}
                />
                <MetricCard 
                  title={t.revenue} 
                  value={`$${metrics.revenue.toLocaleString()}`} 
                  trend="+8%" 
                  icon={DollarSign} 
                  iconBg="bg-green-500" 
                  trendColor="text-green-600"
                  onClick={() => onNavigate(View.DOCTOR_SUBSCRIPTION)} 
                />
                <MetricCard 
                  title={t.appointmentsToday} 
                  value={metrics.appointmentsToday} 
                  trend={`${metrics.pendingAppointments} ${t.pending}`} 
                  icon={Calendar} 
                  iconBg="bg-purple-500" 
                  trendColor="text-orange-600"
                  onClick={() => onNavigate(View.DOCTOR_APPOINTMENTS)}
                />
                <MetricCard 
                  title={t.consHours} 
                  value={metrics.consultationHours} 
                  trend={t.thisMonth} 
                  icon={Clock} 
                  iconBg="bg-orange-500" 
                  trendColor="text-green-600"
                  onClick={() => onNavigate(View.DOCTOR_CONSULTATION)}
                />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 shadow-sm p-6">
                  <div className="flex flex-col gap-1 mb-6">
                    <h3 className="text-xl font-semibold text-slate-900">{t.upcomingTitle}</h3>
                    <p className="text-sm text-slate-500">{t.upcomingSubtitle}</p>
                  </div>
                  
                  <div className="space-y-4">
                    {upcomingAppointments.map((appt, idx) => (
                      <AppointmentRow 
                        key={idx}
                        name={appt.name} 
                        time={appt.time} 
                        type={appt.type} 
                        action={t.start} 
                        onAction={() => handleAction(appt.type)}
                      />
                    ))}
                  </div>
                </div>

                <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 flex flex-col">
                  <h3 className="text-lg font-semibold text-slate-900">{t.revenueOverview}</h3>
                  <p className="text-sm text-slate-500 mb-6">{t.revenueSubtitle}</p>
                  
                  <div className="space-y-6">
                    <RevenueBar 
                      label={t.totalEarnings} 
                      value={`$${metrics.revenue.toLocaleString()}`} 
                      percentage="100%" 
                      color="bg-green-500" 
                      onClick={() => handleRevenueClick('Total')}
                    />
                    <RevenueBar 
                      label={t.clinicVisits} 
                      value={`$${revenueData.clinic.amount.toLocaleString()}`} 
                      percentage={`${revenueData.clinic.percent}%`} 
                      color="bg-blue-500" 
                      onClick={() => handleRevenueClick('Clinic')}
                    />
                    <RevenueBar 
                      label={t.onlineCons} 
                      value={`$${revenueData.online.amount.toLocaleString()}`} 
                      percentage={`${revenueData.online.percent}%`} 
                      color="bg-purple-500" 
                      onClick={() => handleRevenueClick('Online')}
                    />
                    <RevenueBar 
                      label={t.homeVisits} 
                      value={`$${revenueData.home.amount.toLocaleString()}`} 
                      percentage={`${revenueData.home.percent}%`} 
                      color="bg-orange-500" 
                      onClick={() => handleRevenueClick('Home')}
                    />
                  </div>
                </div>
              </div>

              <div className="mt-8 bg-white rounded-xl border border-slate-200 shadow-sm p-6">
                <div className="flex flex-col gap-1 mb-6">
                  <h3 className="text-xl font-semibold text-slate-900">{t.recentActivity}</h3>
                  <p className="text-sm text-slate-500">{t.recentSubtitle}</p>
                </div>
                
                <div className="space-y-4">
                  {filteredActivities.length > 0 ? filteredActivities.map((activity) => {
                    const config = getActivityConfig(activity.type);
                    const timeUnit = activity.unit === 'hours' ? t.hours : t.day;
                    return (
                      <ActivityItem 
                        key={activity.id}
                        icon={config.icon} 
                        iconColor={config.color} 
                        bg={config.bg}
                        title={activity.user} 
                        desc={config.desc} 
                        time={`${activity.time} ${timeUnit} ${t.ago}`} 
                        onClick={() => handleActivityClick(activity.type)}
                      />
                    );
                  }) : (
                    <div className="text-center py-4 text-slate-500">No recent activity for this filter.</div>
                  )}
                </div>
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
};

const MetricCard = ({ title, value, trend, icon: Icon, iconBg, trendColor, onClick }: any) => (
  <div 
    onClick={onClick}
    className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm cursor-pointer hover:shadow-md transition-all group"
  >
    <div className="flex justify-between items-center mb-2">
      <h3 className="text-sm font-medium text-slate-500 group-hover:text-blue-600 transition-colors">{title}</h3>
      <div className={`p-2 rounded-xl ${iconBg} group-hover:scale-110 transition-transform`}>
        <Icon className="w-4 h-4 text-white" />
      </div>
    </div>
    <div className="text-2xl font-bold text-slate-900">{value}</div>
    <p className={`text-xs font-medium ${trendColor} rtl:dir-ltr`}>{trend}</p>
  </div>
);

const AppointmentRow = ({ name, time, type, action, onAction }: any) => (
  <div className="flex items-center justify-between p-4 border border-slate-200 rounded-xl hover:border-slate-300 transition-colors hover:shadow-sm">
    <div>
      <p className="font-semibold text-slate-900">{name}</p>
      <div className="flex items-center gap-4 text-sm text-slate-500 mt-1">
        <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> <span className="rtl:dir-ltr">{time}</span></span>
        <span>{type}</span>
      </div>
    </div>
    <button 
      onClick={onAction}
      className="px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
    >
      {action}
    </button>
  </div>
);

const RevenueBar = ({ label, value, percentage, color, onClick }: any) => (
  <div onClick={onClick} className="cursor-pointer group">
    <div className="flex justify-between text-sm mb-2 group-hover:text-blue-600 transition-colors">
      <span className="text-slate-500 group-hover:text-blue-600">{label}</span>
      <span className="font-semibold text-slate-900 rtl:dir-ltr">{value}</span>
    </div>
    <div className="w-full bg-slate-100 rounded-full h-2">
      <div className={`${color} h-2 rounded-full`} style={{ width: percentage }}></div>
    </div>
  </div>
);

const ActivityItem = ({ icon: Icon, iconColor, bg, title, desc, time, onClick }: any) => (
  <div 
    onClick={onClick}
    className="flex items-center gap-4 py-2 cursor-pointer hover:bg-slate-50 rounded-lg px-2 transition-colors"
  >
    <div className={`p-2 rounded-xl ${bg}`}>
      <Icon className={`w-5 h-5 ${iconColor}`} />
    </div>
    <div className="flex-1">
      <p className="font-semibold text-slate-900">{title}</p>
      <p className="text-sm text-slate-500">{desc}</p>
    </div>
    <span className="text-xs text-slate-500 whitespace-nowrap rtl:dir-ltr">{time}</span>
  </div>
);

export default DoctorDashboard;
