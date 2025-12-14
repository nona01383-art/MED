
import React, { useState, useEffect } from 'react';
import Sidebar from './Sidebar';
import TopBar from './TopBar';
import { View } from '../types';
import { 
  Calendar, MessageSquare, FileText, Pill, CreditCard, 
  Store, TestTube, User, Activity, Navigation, Award, 
  AlertCircle, Stethoscope, ChevronRight, Map, Loader2, X, Gift
} from 'lucide-react';
import { api } from '../services/api';

interface Props {
  onNavigate: (view: View) => void;
}

const UserDashboard: React.FC<Props> = ({ onNavigate }) => {
  const [lang, setLang] = useState<'en' | 'ar'>(() => 
    (localStorage.getItem('medsync_lang') as 'en' | 'ar') || 'en'
  );

  const [metrics, setMetrics] = useState({
    appointments: 0,
    consultations: 0,
    records: 0,
    doctors: 0
  });

  const [healthStats, setHealthStats] = useState({
    bp: '120/80 mmHg',
    hr: '72 bpm',
    bpStatus: 'Normal',
    hrStatus: 'Normal'
  });

  const [loyaltyPoints, setLoyaltyPoints] = useState(0);
  const [showRewardsModal, setShowRewardsModal] = useState(false);
  const [userName, setUserName] = useState('');
  const [greeting, setGreeting] = useState('');

  const [recentAppointments, setRecentAppointments] = useState<any[]>([]);
  const [rewardHistory, setRewardHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [redeemLoading, setRedeemLoading] = useState(false);

  useEffect(() => {
    const handleLangChange = () => {
      setLang((localStorage.getItem('medsync_lang') as 'en' | 'ar') || 'en');
    };
    window.addEventListener('languageChange', handleLangChange);
    
    // Set dynamic greeting based on time
    const hour = new Date().getHours();
    if (hour < 12) setGreeting(lang === 'en' ? 'Good Morning' : 'صباح الخير');
    else if (hour < 18) setGreeting(lang === 'en' ? 'Good Afternoon' : 'مساء الخير');
    else setGreeting(lang === 'en' ? 'Good Evening' : 'مساء الخير');

    loadDashboardData();

    return () => window.removeEventListener('languageChange', handleLangChange);
  }, [lang]);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      const [dashboardData, appointmentsData, rewardsData, userData] = await Promise.all([
        api.user.getDashboardMetrics(),
        api.user.getAppointments(),
        api.user.getRewardHistory(),
        api.user.getVitals()
      ]);
      
      const data: any = dashboardData;
      setMetrics({
        appointments: data.appointments,
        consultations: data.consultations,
        records: data.records,
        doctors: data.doctors
      });

      if (data.healthStats) {
        setHealthStats(data.healthStats);
      }

      if (data.points !== undefined) {
        setLoyaltyPoints(data.points);
      }

      setRecentAppointments((appointmentsData as any[]).slice(0, 2));
      setRewardHistory(rewardsData as any[]);
      setUserName((userData as any).name || '');

    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleRedeem = async () => {
    if (loyaltyPoints >= 500) {
      setRedeemLoading(true);
      try {
        const success = await api.user.redeemPoints(500);
        if (success) {
            setLoyaltyPoints(prev => prev - 500);
            alert(lang === 'en' ? 'Successfully redeemed 500 points! A discount coupon has been sent to your email.' : 'تم استبدال 500 نقطة بنجاح! تم إرسال قسيمة خصم إلى بريدك الإلكتروني.');
        } else {
            alert(lang === 'en' ? 'Redemption failed.' : 'فشل الاستبدال.');
        }
      } catch (error) {
        console.error(error);
        alert('Error');
      } finally {
        setRedeemLoading(false);
      }
    } else {
      alert(lang === 'en' ? 'Insufficient points. You need at least 500 points to redeem.' : 'نقاط غير كافية. تحتاج إلى 500 نقطة على الأقل للاستبدال.');
    }
  };

  const t = {
    en: {
      subtitle: 'Your comprehensive healthcare management platform',
      upcomingAppts: 'Upcoming Appointments',
      activeCons: 'Active Consultations',
      healthRecords: 'Health Records',
      myDoctors: 'My Doctors',
      quickAccess: 'Quick Access',
      bookAppt: 'Book Appointment',
      bookApptSub: 'Smart scheduling with online booking',
      findDoc: 'Find Doctor',
      findDocSub: 'Smart diagnosis to find right specialist',
      videoCons: 'Video Consultation',
      videoConsSub: 'Connect with doctors online instantly',
      myPresc: 'My Prescriptions',
      myPrescSub: 'Medications & follow-up reminders',
      medRecords: 'Medical Records',
      medRecordsSub: 'Complete health history & lab results',
      payTrack: 'Pay & Track',
      payTrackSub: 'E-payment, QR, money-back guarantee',
      pharmacy: 'Pharmacy Services',
      pharmacySub: 'Order medicines with fast delivery',
      bookTests: 'Book Tests',
      bookTestsSub: 'Lab tests & results integration',
      homeVisit: 'Home Visit',
      homeVisitSub: 'Book doctor visit at your home',
      trackDoc: 'Track Doctor',
      trackDocSub: 'Real-time tracking of doctor location',
      recentAppts: 'Recent Appointments',
      recentApptsSub: 'Your latest scheduled consultations',
      healthSum: 'Health Summary',
      healthSumSub: 'Your current health metrics',
      loyalty: 'Loyalty Rewards',
      yourPoints: 'Your Points',
      earnPoints: 'Earn points on every booking and review. Redeem for discounts!',
      viewRewards: 'View Rewards',
      emergency: 'Emergency Help',
      emergencyDesc: 'Need immediate medical assistance? Connect with nearby doctors or ambulance services.',
      sos: 'Emergency SOS',
      bp: 'Blood Pressure',
      hr: 'Heart Rate',
      normal: 'Normal',
      genCheckup: 'General Checkup',
      cardiology: 'Cardiology',
      tomorrow: 'Tomorrow',
      nov28: 'Nov 28',
      viewAll: 'View All',
      noAppts: 'No recent appointments',
      rewardsTitle: 'My Rewards',
      availablePoints: 'Available Points',
      history: 'History',
      redeem: 'Redeem (500 pts)',
      close: 'Close',
      pts: 'pts',
      bookingReward: 'Booking Reward',
      reviewReward: 'Review Reward'
    },
    ar: {
      subtitle: 'منصتك الشاملة لإدارة الرعاية الصحية',
      upcomingAppts: 'المواعيد القادمة',
      activeCons: 'الاستشارات النشطة',
      healthRecords: 'السجلات الصحية',
      myDoctors: 'أطبائي',
      quickAccess: 'الوصول السريع',
      bookAppt: 'حجز موعد',
      bookApptSub: 'جدولة ذكية مع حجز عبر الإنترنت',
      findDoc: 'ابحث عن طبيب',
      findDocSub: 'تشخيص ذكي للعثور على المختص المناسب',
      videoCons: 'استشارة فيديو',
      videoConsSub: 'تواصل مع الأطباء عبر الإنترنت فوراً',
      myPresc: 'وصفاتي الطبية',
      myPrescSub: 'الأدوية وتذكيرات المتابعة',
      medRecords: 'السجلات الطبية',
      medRecordsSub: 'تاريخ صحي كامل ونتائج المختبر',
      payTrack: 'ادفع وتابع',
      payTrackSub: 'دفع إلكتروني، QR، ضمان استعادة الأموال',
      pharmacy: 'خدمات الصيدلية',
      pharmacySub: 'اطلب الأدوية مع توصيل سريع',
      bookTests: 'حجز تحاليل',
      bookTestsSub: 'اختبارات المختبر وتكامل النتائج',
      homeVisit: 'زيارة منزلية',
      homeVisitSub: 'حجز زيارة طبيب لمنزلك',
      trackDoc: 'تتبع الطبيب',
      trackDocSub: 'تتبع فوري لموقع الطبيب',
      recentAppts: 'المواعيد الأخيرة',
      recentApptsSub: 'أحدث استشاراتك المجدولة',
      healthSum: 'الملخص الصحي',
      healthSumSub: 'مقاييس صحتك الحالية',
      loyalty: 'مكافآت الولاء',
      yourPoints: 'نقاطك',
      earnPoints: 'اكسب نقاطاً مع كل حجز ومراجعة. استبدلها بخصومات!',
      viewRewards: 'عرض المكافآت',
      emergency: 'مساعدة الطوارئ',
      emergencyDesc: 'هل تحتاج مساعدة طبية فورية؟ تواصل مع أقرب الأطباء أو خدمات الإسعاف.',
      sos: 'طوارئ SOS',
      bp: 'ضغط الدم',
      hr: 'معدل ضربات القلب',
      normal: 'طبيعي',
      genCheckup: 'فحص عام',
      cardiology: 'أمراض القلب',
      tomorrow: 'غداً',
      nov28: '28 نوفمبر',
      viewAll: 'عرض الكل',
      noAppts: 'لا توجد مواعيد حديثة',
      rewardsTitle: 'مكافآتي',
      availablePoints: 'النقاط المتاحة',
      history: 'السجل',
      redeem: 'استبدال (500 نقطة)',
      close: 'إغلاق',
      pts: 'نقطة',
      bookingReward: 'مكافأة حجز',
      reviewReward: 'مكافأة مراجعة'
    }
  }[lang];

  const quickAccessItems = [
    { view: View.USER_APPOINTMENTS, icon: Calendar, from: 'from-blue-500', to: 'to-blue-600', title: t.bookAppt, subtitle: t.bookApptSub },
    { view: View.USER_FIND_DOCTORS, icon: Stethoscope, from: 'from-green-500', to: 'to-green-600', title: t.findDoc, subtitle: t.findDocSub },
    { view: View.USER_CONSULTATIONS, icon: MessageSquare, from: 'from-purple-500', to: 'to-purple-600', title: t.videoCons, subtitle: t.videoConsSub },
    { view: View.USER_PRESCRIPTIONS, icon: Pill, from: 'from-red-500', to: 'to-red-600', title: t.myPresc, subtitle: t.myPrescSub },
    { view: View.USER_HEALTH_RECORDS, icon: FileText, from: 'from-indigo-500', to: 'to-indigo-600', title: t.medRecords, subtitle: t.medRecordsSub },
    { view: View.USER_PAYMENTS, icon: CreditCard, from: 'from-yellow-500', to: 'to-yellow-600', title: t.payTrack, subtitle: t.payTrackSub },
    { view: View.USER_PHARMACIES, icon: Store, from: 'from-pink-500', to: 'to-pink-600', title: t.pharmacy, subtitle: t.pharmacySub },
    { view: View.USER_LABS, icon: TestTube, from: 'from-teal-500', to: 'to-teal-600', title: t.bookTests, subtitle: t.bookTestsSub },
    { view: View.USER_HOME_VISIT, icon: Navigation, from: 'from-cyan-500', to: 'to-cyan-600', title: t.homeVisit, subtitle: t.homeVisitSub },
    { view: View.USER_TRACK_DOCTOR, icon: Map, from: 'from-lime-500', to: 'to-lime-600', title: t.trackDoc, subtitle: t.trackDocSub },
  ];

  const healthMetricsList = [
    {
      id: 'bp',
      title: t.bp,
      value: healthStats.bp,
      status: healthStats.bpStatus === 'Normal' ? t.normal : healthStats.bpStatus,
      icon: Activity,
      iconColor: 'text-red-600',
      bg: 'bg-red-50',
      statusColor: 'text-green-700 bg-green-100'
    },
    {
      id: 'hr',
      title: t.hr,
      value: healthStats.hr,
      status: healthStats.hrStatus === 'Normal' ? t.normal : healthStats.hrStatus,
      icon: Stethoscope,
      iconColor: 'text-blue-600',
      bg: 'bg-blue-50',
      statusColor: 'text-green-700 bg-green-100'
    }
  ];

  const getRewardTitle = (type: string) => {
      if (type === 'booking') return t.bookingReward;
      if (type === 'review') return t.reviewReward;
      return type;
  };

  // Calculate dynamic width for loyalty progress (Assuming 2000 is next goal)
  const loyaltyProgress = Math.min((loyaltyPoints / 2000) * 100, 100);

  return (
    <div className="flex bg-gray-50 min-h-screen" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      <Sidebar userType="user" onNavigate={onNavigate} currentView={View.USER_DASHBOARD} />
      <div className="flex-1 md:ms-64 transition-all">
        <TopBar userType="user" onNavigate={onNavigate} />
        
        <main className="p-8">
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-slate-900">{greeting}{userName ? `, ${userName}` : ' to MedSync'}</h1>
            <p className="text-lg text-slate-500 mt-2">{t.subtitle}</p>
          </div>

          {loading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="w-10 h-10 animate-spin text-blue-600" />
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                <MetricCard 
                  label={t.upcomingAppts} 
                  value={metrics.appointments.toString()} 
                  icon={Calendar} 
                  iconBg="bg-blue-500" 
                  onClick={() => onNavigate(View.USER_APPOINTMENTS)}
                />
                <MetricCard 
                  label={t.activeCons} 
                  value={metrics.consultations.toString()} 
                  icon={MessageSquare} 
                  iconBg="bg-green-500" 
                  onClick={() => onNavigate(View.USER_CONSULTATIONS)}
                />
                <MetricCard 
                  label={t.healthRecords} 
                  value={metrics.records.toString()} 
                  icon={FileText} 
                  iconBg="bg-purple-500" 
                  onClick={() => onNavigate(View.USER_HEALTH_RECORDS)}
                />
                <MetricCard 
                  label={t.myDoctors} 
                  value={metrics.doctors.toString()} 
                  icon={User} 
                  iconBg="bg-orange-500" 
                  onClick={() => onNavigate(View.USER_FIND_DOCTORS)}
                />
              </div>

              <div className="mb-8">
                <h2 className="text-2xl font-bold text-slate-900 mb-6">{t.quickAccess}</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {quickAccessItems.map((item, idx) => (
                    <QuickAccessCard 
                      key={idx}
                      onClick={() => onNavigate(item.view)} 
                      icon={item.icon} 
                      from={item.from} 
                      to={item.to} 
                      title={item.title} 
                      subtitle={item.subtitle} 
                    />
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 flex flex-col h-full">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-6 h-6 text-blue-500" />
                      <h3 className="text-2xl font-semibold text-slate-900 tracking-tight">{t.recentAppts}</h3>
                    </div>
                    <button 
                      onClick={() => onNavigate(View.USER_APPOINTMENTS)}
                      className="text-sm font-medium text-blue-600 hover:text-blue-700 flex items-center gap-1 transition-colors"
                    >
                      {t.viewAll} <ChevronRight className="w-4 h-4 rtl:rotate-180" />
                    </button>
                  </div>
                  <p className="text-sm text-slate-500 -mt-4 mb-6">{t.recentApptsSub}</p>
                  <div className="space-y-4 flex-grow">
                    {recentAppointments.length > 0 ? (
                      recentAppointments.map((apt, idx) => (
                        <AppointmentItem 
                          key={idx}
                          doctor={apt.doctor} 
                          type={apt.role} 
                          date={apt.date} 
                          time={apt.time} 
                          onClick={() => onNavigate(View.USER_APPOINTMENTS)}
                        />
                      ))
                    ) : (
                      <p className="text-slate-500 text-center py-4">{t.noAppts}</p>
                    )}
                  </div>
                </div>

                <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 flex flex-col h-full">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-2">
                      <Activity className="w-6 h-6 text-green-500" />
                      <h3 className="text-2xl font-semibold text-slate-900 tracking-tight">{t.healthSum}</h3>
                    </div>
                    <button 
                      onClick={() => onNavigate(View.USER_HEALTH_RECORDS)}
                      className="text-sm font-medium text-blue-600 hover:text-blue-700 flex items-center gap-1 transition-colors"
                    >
                      {t.viewAll} <ChevronRight className="w-4 h-4 rtl:rotate-180" />
                    </button>
                  </div>
                  <p className="text-sm text-slate-500 -mt-4 mb-6">{t.healthSumSub}</p>
                  <div className="space-y-4 flex-grow">
                    {healthMetricsList.map((metric) => (
                      <HealthMetric 
                        key={metric.id}
                        icon={metric.icon} 
                        iconColor={metric.iconColor} 
                        bg={metric.bg} 
                        title={metric.title} 
                        value={metric.value} 
                        status={metric.status} 
                        statusColor={metric.statusColor}
                        onClick={() => onNavigate(View.USER_HEALTH_RECORDS)}
                      />
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-orange-50 rounded-xl border border-orange-100 p-6 shadow-sm flex flex-col justify-between h-full">
                  <div>
                    <div className="flex items-center gap-2 mb-4">
                      <Award className="w-6 h-6 text-orange-700" />
                      <h3 className="text-2xl font-bold text-slate-900 tracking-tight">{t.loyalty}</h3>
                    </div>
                    <div className="flex justify-between items-end mb-2">
                      <p className="text-slate-500 font-medium">{t.yourPoints}</p>
                      <p className="text-3xl font-bold text-orange-700">{loyaltyPoints.toLocaleString()}</p>
                    </div>
                    <div className="w-full bg-orange-200/50 rounded-full h-2.5 mb-4">
                      <div className="bg-gradient-to-r from-orange-400 to-orange-500 h-2.5 rounded-full rtl:bg-gradient-to-l" style={{ width: `${loyaltyProgress}%` }}></div>
                    </div>
                    <p className="text-sm text-slate-600 mb-6 font-medium">
                      {t.earnPoints}
                    </p>
                  </div>
                  <button 
                    onClick={() => setShowRewardsModal(true)}
                    className="w-full py-3 bg-orange-700 hover:bg-orange-800 text-white rounded-xl font-bold transition-colors shadow-sm shadow-orange-700/20"
                  >
                    {t.viewRewards}
                  </button>
                </div>

                <div className="bg-green-50 rounded-xl border border-green-100 p-6 shadow-sm flex flex-col justify-between h-full">
                  <div>
                    <div className="flex items-center gap-2 mb-4">
                      <AlertCircle className="w-6 h-6 text-green-800" />
                      <h3 className="text-2xl font-bold text-slate-900 tracking-tight">{t.emergency}</h3>
                    </div>
                    <p className="text-slate-600 mb-6 font-medium">
                      {t.emergencyDesc}
                    </p>
                  </div>
                  <button onClick={() => onNavigate(View.USER_EMERGENCY)} className="w-full py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold transition-colors shadow-sm shadow-red-600/20">
                    {t.sos}
                  </button>
                </div>
              </div>
            </>
          )}

          {showRewardsModal && (
            <div className="fixed inset-0 bg-black/50 z-[100] flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in duration-200" onClick={() => setShowRewardsModal(false)}>
              <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300" onClick={(e) => e.stopPropagation()}>
                <div className="bg-gradient-to-r from-orange-500 to-amber-500 p-6 text-white relative overflow-hidden">
                   <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-10 -mt-10 pointer-events-none"></div>
                   <div className="flex justify-between items-start relative z-10">
                      <div>
                        <h3 className="text-2xl font-bold">{t.rewardsTitle}</h3>
                        <p className="text-orange-100 text-sm mt-1">{t.availablePoints}</p>
                      </div>
                      <button onClick={() => setShowRewardsModal(false)} className="bg-white/20 p-2 rounded-full hover:bg-white/30 transition-colors">
                        <X className="w-5 h-5" />
                      </button>
                   </div>
                   <div className="mt-4 flex items-baseline gap-2 relative z-10">
                      <span className="text-4xl font-bold">{loyaltyPoints}</span>
                      <span className="text-lg">{t.pts}</span>
                   </div>
                </div>
                
                <div className="p-6">
                   <h4 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
                      <Activity className="w-5 h-5 text-orange-500" /> {t.history}
                   </h4>
                   <div className="space-y-3 mb-6 max-h-60 overflow-y-auto">
                      {rewardHistory.length > 0 ? rewardHistory.map((item, idx) => (
                         <div key={idx} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
                            <div>
                               <p className="font-semibold text-slate-800">{getRewardTitle(item.type)}</p>
                               <p className="text-xs text-slate-500 rtl:dir-ltr">{item.date}</p>
                            </div>
                            <span className="font-bold text-green-600 rtl:dir-ltr">{item.points}</span>
                         </div>
                      )) : (
                        <p className="text-slate-500 text-center py-4">No history yet.</p>
                      )}
                   </div>
                   
                   <button 
                    onClick={handleRedeem}
                    disabled={redeemLoading}
                    className="w-full py-3 bg-slate-900 text-white rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-slate-800 transition-colors disabled:opacity-70 disabled:cursor-not-allowed"
                   >
                      {redeemLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Gift className="w-5 h-5" />}
                      {t.redeem}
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

const MetricCard = ({ label, value, icon: Icon, iconBg, onClick }: any) => (
  <div 
    onClick={onClick}
    className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition-all cursor-pointer flex flex-col justify-between h-full group"
  >
    <div className="flex justify-between items-center mb-4">
      <h3 className="text-sm font-medium text-slate-500 group-hover:text-blue-600 transition-colors">{label}</h3>
      <div className={`p-2 rounded-xl ${iconBg} shadow-sm group-hover:scale-110 transition-transform`}>
        <Icon className="w-4 h-4 text-white" />
      </div>
    </div>
    <div className="text-3xl font-bold text-slate-900">{value}</div>
  </div>
);

const QuickAccessCard = ({ icon: Icon, from, to, title, subtitle, onClick }: any) => (
  <div onClick={onClick} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-all cursor-pointer h-full flex flex-col group hover:border-blue-200">
    <div className={`w-12 h-12 bg-gradient-to-br ${from} ${to} rounded-xl flex items-center justify-center mb-4 shadow-sm group-hover:scale-110 transition-transform`}>
      <Icon className="w-6 h-6 text-white" />
    </div>
    <h3 className="font-semibold text-lg text-slate-900 mb-1.5 group-hover:text-blue-600 transition-colors">{title}</h3>
    <p className="text-sm text-slate-500 leading-snug">{subtitle}</p>
  </div>
);

const AppointmentItem = ({ doctor, type, date, time, onClick }: any) => (
  <div 
    onClick={onClick}
    className="flex items-center justify-between p-4 bg-slate-50 border border-slate-100 rounded-xl hover:bg-white hover:border-slate-200 transition-all hover:shadow-sm cursor-pointer"
  >
    <div>
      <p className="font-semibold text-slate-900">{doctor}</p>
      <p className="text-sm text-slate-500">{type}</p>
    </div>
    <div className="text-end rtl:text-start">
      <p className="text-sm font-medium text-slate-900 rtl:dir-ltr">{date}</p>
      <p className="text-xs text-slate-500 rtl:dir-ltr">{time}</p>
    </div>
  </div>
);

const HealthMetric = ({ icon: Icon, iconColor, bg, title, value, status, statusColor, onClick }: any) => (
  <div 
    onClick={onClick}
    className="flex items-center justify-between p-4 bg-slate-50 border border-slate-100 rounded-xl hover:bg-white hover:border-slate-200 transition-all hover:shadow-sm cursor-pointer"
  >
    <div className="flex items-center gap-3">
      <div className={`p-2 rounded-full ${bg}`}>
        <Icon className={`w-5 h-5 ${iconColor}`} />
      </div>
      <div>
        <p className="font-semibold text-slate-900">{title}</p>
        <p className="text-sm text-slate-500 rtl:dir-ltr">{value}</p>
      </div>
    </div>
    <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColor}`}>
      {status}
    </span>
  </div>
);

export default UserDashboard;
