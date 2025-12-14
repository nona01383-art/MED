import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  Search, 
  Calendar, 
  MessageSquare, 
  FileText, 
  Pill, 
  CreditCard, 
  Store, 
  TestTube, 
  User, 
  Bell,
  Shield,
  Activity,
  MapPin,
  Clock,
  Users,
  Navigation,
  Heart,
  Stethoscope,
  ClipboardCheck,
  UserCog,
  Receipt,
  X,
  Map,
  Video,
  Inbox,
  CheckSquare
} from 'lucide-react';
import { View, NavItem } from '../types';

interface SidebarProps {
  userType: 'user' | 'doctor' | 'admin';
  onNavigate: (view: View) => void;
  currentView?: View;
}

const Sidebar: React.FC<SidebarProps> = ({ userType, onNavigate, currentView }) => {
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [lang, setLang] = useState<'en' | 'ar'>(() => 
    (localStorage.getItem('medsync_lang') as 'en' | 'ar') || 'en'
  );

  useEffect(() => {
    const handleLangChange = () => {
      setLang((localStorage.getItem('medsync_lang') as 'en' | 'ar') || 'en');
    };
    
    const handleToggleSidebar = () => {
      setIsMobileOpen(prev => !prev);
    };

    window.addEventListener('languageChange', handleLangChange);
    window.addEventListener('toggle-sidebar', handleToggleSidebar);
    
    return () => {
      window.removeEventListener('languageChange', handleLangChange);
      window.removeEventListener('toggle-sidebar', handleToggleSidebar);
    };
  }, []);

  const handleNavClick = (view: View) => {
    onNavigate(view);
    setIsMobileOpen(false);
  };

  const translations = {
    en: {
      dashboard: 'Dashboard',
      findDoctors: 'Find Doctors',
      appointments: 'Appointments',
      consultations: 'Consultations',
      healthRecords: 'Health Records',
      prescriptions: 'Prescriptions',
      payments: 'Payments',
      pharmacies: 'Pharmacies',
      labs: 'Labs',
      reviews: 'Reviews',
      emergency: 'Emergency',
      wearables: 'Wearables',
      homeVisit: 'Home Visit',
      trackDoctor: 'Track Doctor',
      profile: 'Profile',
      manageProfile: 'Manage Profile',
      bookingRequests: 'Booking Requests',
      onlineConsultation: 'Online Consultation',
      homeVisitsMap: 'Home Visits Map',
      confirmVisits: 'Confirm/Reject Visits',
      patientHistory: 'Patient History',
      followUps: 'Follow-up Appointments',
      subscription: 'Subscription',
      manageDoctors: 'Manage Doctors',
      manageUsers: 'Manage Users',
      appointmentsBookings: 'Appointments & Bookings',
      subscriptions: 'Subscriptions',
      managePrices: 'Manage Prices',
      reviewsComplaints: 'Reviews & Complaints',
      groupNotifications: 'Group Notifications',
      securityData: 'Security & Data',
      titleUser: 'MedSync',
      titleDoctor: 'MedSync Doctor',
      titleAdmin: 'MedSync Admin'
    },
    ar: {
      dashboard: 'لوحة التحكم',
      findDoctors: 'البحث عن أطباء',
      appointments: 'المواعيد',
      consultations: 'الاستشارات',
      healthRecords: 'السجلات الصحية',
      prescriptions: 'الروشيتات',
      payments: 'المدفوعات',
      pharmacies: 'الصيدليات',
      labs: 'المختبرات',
      reviews: 'التقييمات',
      emergency: 'الطوارئ',
      wearables: 'الأجهزة القابلة للارتداء',
      homeVisit: 'زيارة منزلية',
      trackDoctor: 'تتبع الطبيب',
      profile: 'الملف الشخصي',
      manageProfile: 'إدارة الملف الشخصي',
      bookingRequests: 'طلبات الحجز',
      onlineConsultation: 'استشارة عبر الإنترنت',
      homeVisitsMap: 'خريطة الزيارات المنزلية',
      confirmVisits: 'تأكيد/رفض الزيارات',
      patientHistory: 'سجل المريض',
      followUps: 'مواعيد المتابعة',
      subscription: 'الاشتراك',
      manageDoctors: 'إدارة الأطباء',
      manageUsers: 'إدارة المستخدمين',
      appointmentsBookings: 'المواعيد والحجوزات',
      subscriptions: 'الاشتراكات',
      managePrices: 'إدارة الأسعار',
      reviewsComplaints: 'المراجعات والشكاوى',
      groupNotifications: 'الإشعارات الجماعية',
      securityData: 'الأمان والبيانات',
      titleUser: 'ميد سينك',
      titleDoctor: 'طبيب ميد سينك',
      titleAdmin: 'مسؤول ميد سينك'
    }
  };

  const t = translations[lang];

  const getNavItems = (): NavItem[] => {
    switch (userType) {
      case 'user':
        return [
          { icon: LayoutDashboard, label: t.dashboard, view: View.USER_DASHBOARD },
          { icon: Search, label: t.findDoctors, view: View.USER_FIND_DOCTORS },
          { icon: Calendar, label: t.appointments, view: View.USER_APPOINTMENTS },
          { icon: MessageSquare, label: t.consultations, view: View.USER_CONSULTATIONS },
          { icon: FileText, label: t.healthRecords, view: View.USER_HEALTH_RECORDS },
          { icon: Pill, label: t.prescriptions, view: View.USER_PRESCRIPTIONS },
          { icon: CreditCard, label: t.payments, view: View.USER_PAYMENTS },
          { icon: Store, label: t.pharmacies, view: View.USER_PHARMACIES },
          { icon: TestTube, label: t.labs, view: View.USER_LABS },
          { icon: User, label: t.reviews, view: View.USER_REVIEWS },
          { icon: Bell, label: t.emergency, view: View.USER_EMERGENCY },
          { icon: Activity, label: t.wearables, view: View.USER_WEARABLES },
          { icon: Navigation, label: t.homeVisit, view: View.USER_HOME_VISIT },
          { icon: Map, label: t.trackDoctor, view: View.USER_TRACK_DOCTOR },
          { icon: User, label: t.profile, view: View.USER_PROFILE },
        ];
      case 'doctor':
        return [
          { icon: LayoutDashboard, label: t.dashboard, view: View.DOCTOR_DASHBOARD },
          { icon: UserCog, label: t.manageProfile, view: View.DOCTOR_PROFILE },
          { icon: Calendar, label: t.appointments, view: View.DOCTOR_APPOINTMENTS },
          { icon: Inbox, label: t.bookingRequests, view: View.DOCTOR_BOOKING_REQUESTS },
          { icon: Video, label: t.onlineConsultation, view: View.DOCTOR_CONSULTATION },
          { icon: Map, label: t.homeVisitsMap, view: View.DOCTOR_HOME_VISITS },
          { icon: CheckSquare, label: t.confirmVisits, view: View.DOCTOR_CONFIRM_VISITS },
          { icon: FileText, label: t.patientHistory, view: View.DOCTOR_PATIENT_HISTORY },
          { icon: Clock, label: t.followUps, view: View.DOCTOR_FOLLOW_UPS },
          { icon: CreditCard, label: t.subscription, view: View.DOCTOR_SUBSCRIPTION },
        ];
      case 'admin':
        return [
          { icon: LayoutDashboard, label: t.dashboard, view: View.ADMIN_DASHBOARD },
          { icon: Users, label: t.manageDoctors, view: View.ADMIN_DOCTORS },
          { icon: UserCog, label: t.manageUsers, view: View.ADMIN_USERS },
          { icon: Calendar, label: t.appointmentsBookings, view: View.ADMIN_APPOINTMENTS },
          { icon: CreditCard, label: t.subscriptions, view: View.ADMIN_SUBSCRIPTIONS },
          { icon: Receipt, label: t.managePrices, view: View.ADMIN_PRICES },
          { icon: MessageSquare, label: t.reviewsComplaints, view: View.ADMIN_REVIEWS },
          { icon: Bell, label: t.groupNotifications, view: View.ADMIN_NOTIFICATIONS },
          { icon: Shield, label: t.securityData, view: View.ADMIN_SECURITY },
        ];
      default:
        return [];
    }
  };

  const getLogoIcon = () => {
    switch (userType) {
      case 'user':
        return (
          <div className="w-9 h-9 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20">
            <Heart className="w-5 h-5 text-white fill-current" />
          </div>
        );
      case 'doctor':
        return (
          <div className="w-9 h-9 bg-green-500 rounded-xl flex items-center justify-center shadow-lg shadow-green-500/20">
            <Stethoscope className="w-5 h-5 text-white" />
          </div>
        );
      case 'admin':
        return (
          <div className="w-9 h-9 bg-purple-600 rounded-xl flex items-center justify-center shadow-lg shadow-purple-600/20">
            <Shield className="w-5 h-5 text-white" />
          </div>
        );
    }
  };

  const getActiveColor = () => {
    switch (userType) {
      case 'doctor': return 'bg-green-500 shadow-green-500/30';
      case 'admin': return 'bg-purple-600 shadow-purple-600/30';
      default: return 'bg-blue-600 shadow-blue-600/30';
    }
  };

  const getTitle = () => {
    switch (userType) {
      case 'doctor': return t.titleDoctor;
      case 'admin': return t.titleAdmin;
      default: return t.titleUser;
    }
  };

  const activeColorClass = getActiveColor();

  return (
    <>
      {isMobileOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-40 md:hidden transition-opacity duration-300"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      <aside 
        className={`fixed top-0 start-0 z-50 h-screen w-64 bg-white border-e border-slate-200 transition-transform duration-300 ease-in-out overflow-y-auto ${
          isMobileOpen 
            ? 'translate-x-0' 
            : lang === 'ar' ? 'translate-x-full' : '-translate-x-full'
        } md:translate-x-0 shadow-xl md:shadow-none`}
      >
        <div className="p-6 border-b border-slate-100 flex items-center justify-between sticky top-0 bg-white/95 backdrop-blur z-10">
          <div className="flex items-center gap-3">
            {getLogoIcon()}
            <span className="font-bold text-lg text-slate-900 tracking-tight">{getTitle()}</span>
          </div>
          <button 
            onClick={() => setIsMobileOpen(false)}
            className="md:hidden p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <nav className="p-4 space-y-1.5">
          {getNavItems().map((item, idx) => {
             const isActive = currentView ? currentView === item.view : item.active;
             return (
              <button
                key={idx}
                onClick={() => item.view && handleNavClick(item.view)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 group ${
                  isActive 
                    ? `${activeColorClass} text-white shadow-md transform scale-[1.02]` 
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <item.icon className={`w-5 h-5 ${isActive ? 'text-white' : 'text-slate-400 group-hover:text-slate-600'}`} />
                <span className="text-start flex-1">{item.label}</span>
                {isActive && <div className="w-1.5 h-1.5 bg-white rounded-full opacity-50"></div>}
              </button>
            );
          })}
        </nav>
      </aside>
    </>
  );
};

export default Sidebar;