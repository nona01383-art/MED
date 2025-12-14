
import React, { useState, useEffect, useRef } from 'react';
import { View } from '../types';
import { Bell, LogOut, Menu } from 'lucide-react';
import { api } from '../services/api';

interface TopBarProps {
  userType: 'user' | 'doctor' | 'admin';
  onNavigate: (view: View) => void;
}

const TopBar: React.FC<TopBarProps> = ({ userType, onNavigate }) => {
  const [lang, setLang] = useState<'en' | 'ar'>(() => 
    (localStorage.getItem('medsync_lang') as 'en' | 'ar') || 'en'
  );
  
  const [showNotifs, setShowNotifs] = useState(false);
  const [notifications, setNotifications] = useState<any[]>([]);
  const notifRef = useRef<HTMLDivElement>(null);
  
  const [userProfile, setUserProfile] = useState<any>(null);

  useEffect(() => {
    // Sync document direction on mount and change
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setShowNotifs(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    fetchNotifications();
    fetchUserProfile();

    // Polling for real-time notifications
    const interval = setInterval(fetchNotifications, 15000); // Poll every 15 seconds

    const handleProfileUpdate = () => {
        fetchUserProfile();
    };
    
    window.addEventListener('profileUpdate', handleProfileUpdate);
    return () => {
        clearInterval(interval);
        window.removeEventListener('profileUpdate', handleProfileUpdate);
    };
  }, [userType]);

  const fetchUserProfile = async () => {
    try {
        let data;
        if (userType === 'user') {
            const vitals = await api.user.getVitals();
            // Check for locally saved profile image if available (fallback logic)
            const savedProfile = localStorage.getItem('medsync_user_profile');
            let savedImage = null;
            if (savedProfile) {
                const parsed = JSON.parse(savedProfile);
                if (parsed.image) savedImage = parsed.image;
            }
            
            // Try to get fresh profile data
            const profile = await api.user.getProfile();
            
            data = { 
                name: profile.name || vitals.name, 
                image: profile.image || savedImage || `https://api.dicebear.com/7.x/avataaars/svg?seed=${vitals.name.replace(/\s/g, '')}`, 
                role: 'Patient' 
            };
        } else if (userType === 'doctor') {
            const profile = await api.doctor.getProfile();
            data = { name: profile.profile.name, image: profile.profile.image, role: 'Doctor' };
        } else if (userType === 'admin') {
            const admin = await api.admin.getProfile();
            data = { name: admin.name, image: admin.image, role: 'Administrator' };
        }
        setUserProfile(data);
    } catch (e) {
        console.error("Failed to fetch user profile", e);
    }
  };

  const fetchNotifications = async () => {
    try {
      let data = [];
      if (userType === 'user') {
        data = await api.user.getNotifications();
      } else if (userType === 'doctor') {
        data = await api.doctor.getNotifications();
      } else if (userType === 'admin') {
        data = await api.admin.getAlerts();
      }
      setNotifications(data || []);
    } catch (e) {
      console.error(e);
    }
  };

  const toggleLanguage = () => {
    const newLang = lang === 'en' ? 'ar' : 'en';
    setLang(newLang);
    localStorage.setItem('medsync_lang', newLang);
    
    // Dispatch event for other components to update
    window.dispatchEvent(new Event('languageChange'));
  };

  const toggleSidebar = () => {
    window.dispatchEvent(new Event('toggle-sidebar'));
  };

  const handleMarkAllRead = async () => {
    let updated = [];
    if (userType === 'user') {
      updated = await api.user.markAllNotificationsRead();
    } else if (userType === 'doctor') {
      updated = await api.doctor.markAllNotificationsRead();
    } else if (userType === 'admin') {
      updated = await api.admin.markAllAlertsRead();
    }
    setNotifications(updated);
  };

  const handleNotificationClick = async (notif: any) => {
    setShowNotifs(false);
    
    // Mark as read locally and remotely
    if (notif.unread) {
      try {
        let updated = [];
        if (userType === 'user') {
          updated = await api.user.markNotificationRead(notif.id);
        } else if (userType === 'doctor') {
          updated = await api.doctor.markNotificationRead(notif.id);
        } else if (userType === 'admin') {
          updated = await api.admin.markAlertRead(notif.id);
        }
        setNotifications(updated);
      } catch (e) {
        console.error("Failed to mark read");
      }
    }

    // Navigate based on type
    if (notif.type) {
      switch (notif.type) {
        case 'appointment':
          onNavigate(userType === 'doctor' ? View.DOCTOR_APPOINTMENTS : View.USER_APPOINTMENTS);
          break;
        case 'prescription':
          if (userType === 'user') onNavigate(View.USER_PRESCRIPTIONS);
          break;
        case 'lab':
          if (userType === 'user') onNavigate(View.USER_LABS);
          else if (userType === 'doctor') onNavigate(View.DOCTOR_PATIENT_HISTORY);
          break;
        case 'profile':
          onNavigate(userType === 'doctor' ? View.DOCTOR_PROFILE : View.USER_PROFILE);
          break;
        case 'doctor':
          if (userType === 'admin') onNavigate(View.ADMIN_DOCTORS);
          break;
        case 'user':
          if (userType === 'admin') onNavigate(View.ADMIN_USERS);
          break;
        case 'security':
          if (userType === 'admin') onNavigate(View.ADMIN_SECURITY);
          break;
        default:
          break;
      }
    } else {
      // Fallback inference if type is missing
      const text = (notif.text || '').toLowerCase();
      if (text.includes('appointment') || text.includes('موعد')) {
         onNavigate(userType === 'doctor' ? View.DOCTOR_APPOINTMENTS : View.USER_APPOINTMENTS);
      }
      else if (text.includes('prescription') || text.includes('وصفة') || text.includes('دواء')) onNavigate(View.USER_PRESCRIPTIONS);
      else if (text.includes('lab') || text.includes('results') || text.includes('تحليل')) onNavigate(View.USER_LABS);
    }
  };

  const getLocalizedNotification = (n: any) => {
    if (lang === 'en') return n;
    
    let text = n.text;
    // Map standard types to Arabic text if matched loosely
    if (n.type === 'appointment') text = text.replace('New appointment', 'موعد جديد').replace('request', 'طلب');
    else if (n.type === 'prescription') text = 'وصفتك الطبية جاهزة للتجديد';
    else if (n.type === 'lab') text = 'نتائج التحاليل متاحة';
    
    let time = n.time
        .replace('ago', 'منذ')
        .replace('m', ' دقيقة')
        .replace('h', ' ساعة')
        .replace('d', ' يوم')
        .replace('Just now', 'الآن');
        
    return { ...n, text, time };
  };

  const handleLogout = () => {
    localStorage.removeItem('medsync_token');
    localStorage.removeItem('medsync_current_view');
    localStorage.removeItem('medsync_role_context');
    onNavigate(View.ROLE_SELECTION);
  };

  const unreadCount = notifications.filter(n => n.unread).length;

  const t = {
    en: {
      notifications: 'Notifications',
      markAllRead: 'Mark all read',
      noNotifs: 'No notifications',
      signOut: 'Sign Out'
    },
    ar: {
      notifications: 'الإشعارات',
      markAllRead: 'تحديد الكل كمقروء',
      noNotifs: 'لا توجد إشعارات',
      signOut: 'تسجيل الخروج'
    }
  }[lang];

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-20 px-4 md:px-8 py-4 flex justify-between items-center">
      <div className="md:hidden">
        <button 
          onClick={toggleSidebar}
          className="p-2 text-slate-600 hover:bg-slate-50 rounded-lg transition-colors"
        >
          <Menu className="w-6 h-6" />
        </button>
      </div> 

      <div className="flex-1 flex justify-end items-center px-4">
        {userProfile && (
            <div className="flex items-center gap-3 mr-4 rtl:mr-0 rtl:ml-4">
                <div className="text-right rtl:text-left hidden md:block">
                    <p className="text-sm font-bold text-slate-700 leading-none">{userProfile.name}</p>
                    <p className="text-xs text-slate-500 mt-1">{userProfile.role}</p>
                </div>
                <img src={userProfile.image} alt="Profile" className="w-10 h-10 rounded-full bg-slate-100 border border-slate-200 object-cover" />
            </div>
        )}
      </div>

      <div className="flex items-center gap-2 md:gap-4">
        <div className="relative" ref={notifRef}>
          <button 
            onClick={() => setShowNotifs(!showNotifs)}
            className="relative p-2 rounded-xl hover:bg-slate-50 transition-colors"
          >
            <Bell className={`w-5 h-5 ${showNotifs ? 'text-blue-600' : 'text-slate-600'}`} />
            {unreadCount > 0 && (
              <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white animate-pulse" />
            )}
          </button>

          {showNotifs && (
            <div className="absolute top-12 right-0 rtl:right-auto rtl:left-0 w-80 bg-white border border-slate-200 rounded-2xl shadow-xl z-50 overflow-hidden animate-in fade-in slide-in-from-top-2">
               <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                  <h3 className="font-semibold text-slate-900">{t.notifications}</h3>
                  {unreadCount > 0 && (
                    <button 
                      onClick={handleMarkAllRead}
                      className="text-xs text-blue-600 font-medium hover:text-blue-700 transition-colors"
                    >
                      {t.markAllRead}
                    </button>
                  )}
               </div>
               <div className="max-h-[350px] overflow-y-auto">
                  {notifications.length > 0 ? notifications.map((n: any) => {
                     const localizedNotif = getLocalizedNotification(n);
                     return (
                     <div 
                        key={n.id} 
                        onClick={() => handleNotificationClick(n)}
                        className={`p-4 border-b border-slate-50 last:border-0 hover:bg-slate-50 transition-colors flex gap-3 cursor-pointer ${n.unread ? 'bg-blue-50/30' : ''}`}
                     >
                        <div className={`mt-1 w-2 h-2 rounded-full shrink-0 ${n.unread ? 'bg-blue-500' : 'bg-slate-300'}`}></div>
                        <div>
                          <p className={`text-sm ${n.unread ? 'text-slate-900 font-medium' : 'text-slate-600'}`}>{localizedNotif.text}</p>
                          <p className="text-xs text-slate-400 mt-1">{localizedNotif.time}</p>
                        </div>
                     </div>
                  )}) : (
                    <div className="p-8 text-center text-slate-500 text-sm flex flex-col items-center">
                      <Bell className="w-8 h-8 text-slate-200 mb-2" />
                      {t.noNotifs}
                    </div>
                  )}
               </div>
            </div>
          )}
        </div>
        
        <button 
          onClick={toggleLanguage}
          className="flex items-center justify-center w-9 h-9 rounded-full bg-gray-50 border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-100 transition-colors"
        >
          {lang === 'en' ? 'ع' : 'En'}
        </button>

        <button 
          onClick={handleLogout}
          className="p-2 rounded-xl hover:bg-slate-50 transition-colors text-slate-600"
          title={t.signOut}
        >
          <LogOut className="w-5 h-5 transform rtl:rotate-180" />
        </button>
      </div>
    </header>
  );
};

export default TopBar;
