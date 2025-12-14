
import React, { useState, useEffect } from 'react';
import Sidebar from './Sidebar';
import TopBar from './TopBar';
import { View } from '../types';
import { 
  Users, Stethoscope, Calendar, DollarSign, Bell, UserPlus, 
  AlertCircle, CheckCircle2, Loader2
} from 'lucide-react';
import { api } from '../services/api';

interface Props {
  onNavigate: (view: View) => void;
}

const AdminDashboard: React.FC<Props> = ({ onNavigate }) => {
  const [lang, setLang] = useState<'en' | 'ar'>(() => 
    (localStorage.getItem('medsync_lang') as 'en' | 'ar') || 'en'
  );

  const [metrics, setMetrics] = useState<any>({
    users: 0,
    doctors: 0,
    appointments: 0,
    revenue: 0,
    activeUsers: { count: 0, trend: 0 },
    bookingsToday: { count: 0, trend: 0 },
    pendingReviews: { count: 0, trend: 0 },
    doctorSignups: { count: 0, trend: 0 }
  });
  
  const [services, setServices] = useState<any[]>([]);
  const [activities, setActivities] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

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
      const [metricsData, servicesData, activitiesData] = await Promise.all([
          api.admin.getDashboardMetrics(),
          api.admin.getServicesPerformance(),
          api.admin.getRecentActivity()
      ]);
      setMetrics(metricsData);
      setServices(servicesData as any[]);
      setActivities(activitiesData as any[]);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleActivityClick = (title: string) => {
    alert(lang === 'en' ? `Viewing details for: ${title}` : `عرض التفاصيل لـ: ${title}`);
  };

  const handleServiceClick = (serviceType: string) => {
      onNavigate(View.ADMIN_APPOINTMENTS);
  };

  const t = {
    en: {
      title: 'Admin Dashboard',
      subtitle: 'System overview and key metrics',
      totalUsers: 'Total Users',
      totalDoctors: 'Total Doctors',
      totalAppointments: 'Total Appointments',
      totalRevenue: 'Total Revenue',
      trendUser: '+145 this month',
      trendDoctor: '+28 this month',
      trendAppt: '+892 this month',
      trendRev: '+$5,200 this month',
      systemMetrics: 'System Metrics Today',
      realTimeActivity: 'Real-time platform activity',
      activeUsers: 'Active Users Today',
      bookingsToday: 'Bookings Today',
      pendingReviews: 'Pending Reviews',
      doctorSignups: 'Doctor Signups',
      mostUsed: 'Most Used Services',
      servicePerf: 'Service performance this month',
      onlineCons: 'Online Consultation',
      clinicVisit: 'Clinic Visit',
      homeVisit: 'Home Visit',
      bookings: 'bookings',
      quickActions: 'Quick Actions',
      addNewUser: 'Add New User',
      addNewDoctor: 'Add New Doctor',
      updatePrices: 'Update Prices',
      sendNotif: 'Send Notification',
      recentActivity: 'Recent Activity',
      latestEvents: 'Latest platform events',
      userSignup: 'User Signup',
      newRegister: 'New user registered',
      doctorSignup: 'Doctor Signup',
      newDocRegister: 'New doctor registered',
      booking: 'Booking',
      apptBooked: 'Appointment booked',
      complaint: 'Complaint',
      newComplaint: 'New complaint from user',
      subRenewed: 'Subscription',
      docSubRenew: 'Doctor subscription renewed',
      ago: 'ago'
    },
    ar: {
      title: 'لوحة تحكم المسؤول',
      subtitle: 'نظرة عامة على النظام والمؤشرات الرئيسية',
      totalUsers: 'إجمالي المستخدمين',
      totalDoctors: 'إجمالي الأطباء',
      totalAppointments: 'إجمالي المواعيد',
      totalRevenue: 'إجمالي الإيرادات',
      trendUser: '+145 هذا الشهر',
      trendDoctor: '+28 هذا الشهر',
      trendAppt: '+892 هذا الشهر',
      trendRev: '+$5,200 هذا الشهر',
      systemMetrics: 'مؤشرات النظام اليوم',
      realTimeActivity: 'نشاط المنصة في الوقت الفعلي',
      activeUsers: 'المستخدمين النشطين اليوم',
      bookingsToday: 'حجوزات اليوم',
      pendingReviews: 'مراجعات معلقة',
      doctorSignups: 'تسجيلات الأطباء',
      mostUsed: 'الخدمات الأكثر استخداماً',
      servicePerf: 'أداء الخدمات هذا الشهر',
      onlineCons: 'استشارة عبر الإنترنت',
      clinicVisit: 'زيارة العيادة',
      homeVisit: 'زيارة منزلية',
      bookings: 'حجز',
      quickActions: 'إجراءات سريعة',
      addNewUser: 'إضافة مستخدم جديد',
      addNewDoctor: 'إضافة طبيب جديد',
      updatePrices: 'تحديث الأسعار',
      sendNotif: 'إرسال إشعار',
      recentActivity: 'النشاط الأخير',
      latestEvents: 'أحدث أحداث المنصة',
      userSignup: 'تسجيل مستخدم',
      newRegister: 'تم تسجيل مستخدم جديد',
      doctorSignup: 'تسجيل طبيب',
      newDocRegister: 'تم تسجيل طبيب جديد',
      booking: 'حجز',
      apptBooked: 'تم حجز موعد',
      complaint: 'شكوى',
      newComplaint: 'شكوى جديدة من مستخدم',
      subRenewed: 'اشتراك',
      docSubRenew: 'تم تجديد اشتراك طبيب',
      ago: 'منذ'
    }
  }[lang];

  const getServiceTitle = (type: string) => {
      if (type === 'Online') return t.onlineCons;
      if (type === 'Clinic') return t.clinicVisit;
      if (type === 'Home') return t.homeVisit;
      return type;
  };

  const getActivityConfig = (type: string) => {
      switch(type) {
          case 'userSignup': return { icon: Users, title: t.userSignup };
          case 'doctorSignup': return { icon: Stethoscope, title: t.doctorSignup };
          case 'booking': return { icon: Calendar, title: t.booking };
          case 'complaint': return { icon: AlertCircle, title: t.complaint };
          case 'subscription': return { icon: CheckCircle2, title: t.subRenewed };
          default: return { icon: Bell, title: 'Activity' };
      }
  };

  return (
    <div className="flex bg-gray-50 min-h-screen">
      <Sidebar userType="admin" onNavigate={onNavigate} currentView={View.ADMIN_DASHBOARD} />
      <div className="flex-1 md:ms-64 transition-all">
        <TopBar userType="admin" onNavigate={onNavigate} />
        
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
                  title={t.totalUsers} 
                  value={metrics.users.toString()} 
                  trend={t.trendUser} 
                  icon={Users} 
                  iconBg="bg-blue-500" 
                  trendColor="text-green-600"
                  onClick={() => onNavigate(View.ADMIN_USERS)} 
                />
                <MetricCard 
                  title={t.totalDoctors} 
                  value={metrics.doctors.toString()} 
                  trend={t.trendDoctor} 
                  icon={Stethoscope} 
                  iconBg="bg-green-500" 
                  trendColor="text-green-600"
                  onClick={() => onNavigate(View.ADMIN_DOCTORS)}
                />
                <MetricCard 
                  title={t.totalAppointments} 
                  value={metrics.appointments.toString()} 
                  trend={t.trendAppt} 
                  icon={Calendar} 
                  iconBg="bg-purple-500" 
                  trendColor="text-green-600"
                  onClick={() => onNavigate(View.ADMIN_APPOINTMENTS)}
                />
                <MetricCard 
                  title={t.totalRevenue} 
                  value={`$${metrics.revenue.toLocaleString()}`} 
                  trend={t.trendRev} 
                  icon={DollarSign} 
                  iconBg="bg-orange-500" 
                  trendColor="text-green-600"
                  onClick={() => onNavigate(View.ADMIN_SUBSCRIPTIONS)}
                />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
                <div className="lg:col-span-2 space-y-6">
                  <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
                    <div className="flex flex-col mb-4">
                      <h3 className="text-xl font-semibold text-slate-900">{t.systemMetrics}</h3>
                      <p className="text-sm text-slate-500">{t.realTimeActivity}</p>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div className="p-4 border border-slate-200 rounded-xl cursor-pointer hover:bg-slate-50 transition-colors" onClick={() => onNavigate(View.ADMIN_USERS)}>
                        <div className="flex justify-between items-center mb-2">
                          <Users className="w-5 h-5 text-slate-400" />
                          <span className={`text-xs font-medium rtl:dir-ltr ${metrics.activeUsers?.trend < 0 ? 'text-red-600' : 'text-green-600'}`}>
                            {metrics.activeUsers?.trend > 0 ? '+' : ''}{metrics.activeUsers?.trend}%
                          </span>
                        </div>
                        <p className="text-sm text-slate-500">{t.activeUsers}</p>
                        <p className="text-2xl font-bold text-slate-900">{metrics.activeUsers?.count || 0}</p>
                      </div>
                      <div className="p-4 border border-slate-200 rounded-xl cursor-pointer hover:bg-slate-50 transition-colors" onClick={() => onNavigate(View.ADMIN_APPOINTMENTS)}>
                        <div className="flex justify-between items-center mb-2">
                          <Calendar className="w-5 h-5 text-slate-400" />
                          <span className={`text-xs font-medium rtl:dir-ltr ${metrics.bookingsToday?.trend < 0 ? 'text-red-600' : 'text-green-600'}`}>
                            {metrics.bookingsToday?.trend > 0 ? '+' : ''}{metrics.bookingsToday?.trend}%
                          </span>
                        </div>
                        <p className="text-sm text-slate-500">{t.bookingsToday}</p>
                        <p className="text-2xl font-bold text-slate-900">{metrics.bookingsToday?.count || 0}</p>
                      </div>
                      <div className="p-4 border border-slate-200 rounded-xl cursor-pointer hover:bg-slate-50 transition-colors" onClick={() => onNavigate(View.ADMIN_REVIEWS)}>
                        <div className="flex justify-between items-center mb-2">
                          <AlertCircle className="w-5 h-5 text-slate-400" />
                          <span className={`text-xs font-medium rtl:dir-ltr ${metrics.pendingReviews?.trend < 0 ? 'text-green-600' : 'text-orange-600'}`}>
                            +{metrics.pendingReviews?.trend}
                          </span>
                        </div>
                        <p className="text-sm text-slate-500">{t.pendingReviews}</p>
                        <p className="text-2xl font-bold text-slate-900">{metrics.pendingReviews?.count || 0}</p>
                      </div>
                      <div className="p-4 border border-slate-200 rounded-xl cursor-pointer hover:bg-slate-50 transition-colors" onClick={() => onNavigate(View.ADMIN_DOCTORS)}>
                        <div className="flex justify-between items-center mb-2">
                          <Stethoscope className="w-5 h-5 text-slate-400" />
                          <span className={`text-xs font-medium rtl:dir-ltr ${metrics.doctorSignups?.trend < 0 ? 'text-red-600' : 'text-green-600'}`}>
                            +{metrics.doctorSignups?.trend}
                          </span>
                        </div>
                        <p className="text-sm text-slate-500">{t.doctorSignups}</p>
                        <p className="text-2xl font-bold text-slate-900">{metrics.doctorSignups?.count || 0}</p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
                    <h3 className="text-lg font-semibold text-slate-900 mb-2">{t.mostUsed}</h3>
                    <p className="text-sm text-slate-500 mb-6">{t.servicePerf}</p>
                    
                    <div className="space-y-4">
                      {services.map((service, idx) => (
                          <ServiceBar 
                            key={idx}
                            title={getServiceTitle(service.type)} 
                            percentage={service.percentage} 
                            bookings={`${service.bookings} ${t.bookings}`} 
                            revenue={service.revenue} 
                            color={service.color} 
                            onClick={() => handleServiceClick(service.type)} 
                          />
                      ))}
                    </div>
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
                    <h3 className="text-lg font-semibold text-slate-900 mb-4">{t.quickActions}</h3>
                    <div className="space-y-3">
                      <ActionButton icon={UserPlus} label={t.addNewUser} onClick={() => onNavigate(View.ADMIN_USERS)} />
                      <ActionButton icon={Stethoscope} label={t.addNewDoctor} onClick={() => onNavigate(View.ADMIN_DOCTORS)} />
                      <ActionButton icon={DollarSign} label={t.updatePrices} onClick={() => onNavigate(View.ADMIN_PRICES)} />
                      <ActionButton icon={Bell} label={t.sendNotif} onClick={() => onNavigate(View.ADMIN_NOTIFICATIONS)} />
                    </div>
                  </div>

                  <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
                    <h3 className="text-lg font-semibold text-slate-900 mb-2">{t.recentActivity}</h3>
                    <p className="text-sm text-slate-500 mb-6">{t.latestEvents}</p>
                    <div className="space-y-4">
                      {activities.map((activity, idx) => {
                          const config = getActivityConfig(activity.type);
                          return (
                              <ActivityItem 
                                key={idx}
                                icon={config.icon} 
                                bg={activity.bg}
                                title={config.title} 
                                desc={activity.desc} 
                                time={`${activity.time}${activity.unit} ${t.ago}`}
                                onClick={() => handleActivityClick(config.title)}
                              />
                          );
                      })}
                    </div>
                  </div>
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

const ServiceBar = ({ title, percentage, bookings, revenue, color, onClick }: any) => (
  <div onClick={onClick} className="cursor-pointer group">
    <div className="flex justify-between items-center mb-2 group-hover:text-blue-600 transition-colors">
      <span className="font-medium text-slate-900 group-hover:text-blue-600">{title}</span>
      <span className="text-sm font-semibold text-slate-900 rtl:dir-ltr">{percentage}</span>
    </div>
    <div className="w-full bg-slate-100 rounded-full h-2 mb-2 overflow-hidden">
      <div className={`${color} h-2 rounded-full`} style={{ width: percentage }}></div>
    </div>
    <div className="flex justify-between text-xs text-slate-500">
      <span>{bookings}</span>
      <span className="rtl:dir-ltr">{revenue}</span>
    </div>
  </div>
);

const ActionButton = ({ icon: Icon, label, onClick }: any) => (
  <button 
    onClick={onClick}
    className="w-full flex items-center p-3 border border-slate-100 rounded-xl hover:bg-slate-50 transition-colors"
  >
    <Icon className="w-4 h-4 text-slate-500 me-3 rtl:me-0 rtl:ms-3" />
    <span className="text-sm font-medium text-slate-700">{label}</span>
  </button>
);

const ActivityItem = ({ icon: Icon, bg, title, desc, time, onClick }: any) => (
  <div 
    onClick={onClick}
    className="flex items-start gap-4 p-3 hover:bg-slate-50 rounded-xl transition-colors cursor-pointer"
  >
    <div className={`p-2 rounded-xl ${bg} shrink-0`}>
      <Icon className="w-5 h-5 text-slate-500" />
    </div>
    <div className="flex-1">
      <p className="text-sm font-semibold text-slate-900">{title}</p>
      <p className="text-xs text-slate-500 mt-0.5">{desc}</p>
    </div>
    <span className="text-xs text-slate-400 whitespace-nowrap rtl:dir-ltr">{time}</span>
  </div>
);

export default AdminDashboard;
