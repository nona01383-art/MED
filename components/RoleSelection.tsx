
import React, { useState, useEffect } from 'react';
import { Heart, Stethoscope, Shield, LayoutGrid } from 'lucide-react';
import { View } from '../types';

interface RoleSelectionProps {
  onNavigate: (view: View, data?: any) => void;
}

const RoleSelection: React.FC<RoleSelectionProps> = ({ onNavigate }) => {
  const [lang, setLang] = useState<'en' | 'ar'>(() => 
    (localStorage.getItem('medsync_lang') as 'en' | 'ar') || 'en'
  );

  useEffect(() => {
    const handleLangChange = () => {
      setLang((localStorage.getItem('medsync_lang') as 'en' | 'ar') || 'en');
    };
    window.addEventListener('languageChange', handleLangChange);
    return () => window.removeEventListener('languageChange', handleLangChange);
  }, []);

  const toggleLanguage = () => {
    const newLang = lang === 'en' ? 'ar' : 'en';
    setLang(newLang);
    localStorage.setItem('medsync_lang', newLang);
    window.dispatchEvent(new Event('languageChange'));
  };

  const t = {
    en: {
      welcome: 'Welcome to MedSync',
      choose: 'Choose your dashboard type to continue',
      user: 'Regular User',
      userDesc: 'Access your medical records, appointments, and healthcare services',
      userBtn: 'Continue as Regular User',
      doctor: 'Doctor',
      doctorDesc: 'Manage your patients, appointments, and medical records',
      doctorBtn: 'Continue as Doctor',
      admin: 'Administrator',
      adminDesc: 'Manage the system, users, and healthcare providers',
      adminBtn: 'Continue as Administrator'
    },
    ar: {
      welcome: 'مرحباً بك في ميد سينك',
      choose: 'اختر نوع لوحة التحكم للمتابعة',
      user: 'مستخدم عادي',
      userDesc: 'الوصول إلى سجلاتك الطبية والمواعيد وخدمات الرعاية الصحية',
      userBtn: 'المتابعة كمستخدم عادي',
      doctor: 'طبيب',
      doctorDesc: 'إدارة مرضاك ومواعيدك والسجلات الطبية',
      doctorBtn: 'المتابعة كطبيب',
      admin: 'مسؤول',
      adminDesc: 'إدارة النظام والمستخدمين ومقدمي الرعاية الصحية',
      adminBtn: 'المتابعة كمسؤول'
    }
  }[lang];

  const roleCards = [
    {
      id: 'user',
      title: t.user,
      description: t.userDesc,
      buttonText: t.userBtn,
      icon: Heart,
      view: View.USER_LOGIN,
      styles: {
        iconBg: 'bg-blue-500',
        iconShadow: 'shadow-blue-500/20',
        btnBg: 'bg-blue-600 hover:bg-blue-700',
        btnShadow: 'shadow-blue-600/10'
      }
    },
    {
      id: 'doctor',
      title: t.doctor,
      description: t.doctorDesc,
      buttonText: t.doctorBtn,
      icon: Stethoscope,
      view: View.DOCTOR_LOGIN,
      styles: {
        iconBg: 'bg-green-500',
        iconShadow: 'shadow-green-500/20',
        btnBg: 'bg-green-600 hover:bg-green-700',
        btnShadow: 'shadow-green-600/10'
      }
    },
    {
      id: 'admin',
      title: t.admin,
      description: t.adminDesc,
      buttonText: t.adminBtn,
      icon: Shield,
      view: View.ADMIN_LOGIN,
      styles: {
        iconBg: 'bg-purple-500',
        iconShadow: 'shadow-purple-500/20',
        btnBg: 'bg-purple-600 hover:bg-purple-700',
        btnShadow: 'shadow-purple-600/10'
      }
    }
  ];

  return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-center p-4 relative" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      {/* Language Button - Top Right */}
      <div className="absolute top-6 right-6 rtl:right-auto rtl:left-6">
        <button 
          onClick={toggleLanguage}
          className="flex items-center gap-2 px-4 py-2 bg-white rounded-full border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors shadow-sm"
        >
          <span>{lang === 'en' ? 'العربية' : 'English'}</span>
          <LayoutGrid className="w-4 h-4 text-slate-400" />
        </button>
      </div>

      <div className="max-w-7xl w-full">
        {/* Header */}
        <div className="text-center mb-16">
          <div className="flex justify-center mb-6">
            <div className="w-20 h-20 bg-blue-500 rounded-3xl flex items-center justify-center shadow-xl shadow-blue-500/20">
              <Heart className="w-10 h-10 text-white fill-current" />
            </div>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-4 tracking-tight">{t.welcome}</h1>
          <p className="text-xl text-slate-500 font-medium">{t.choose}</p>
        </div>

        {/* Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 px-4 max-w-6xl mx-auto">
          {roleCards.map((role) => (
            <div key={role.id} className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col items-start text-start group h-full">
              <div className={`w-16 h-16 ${role.styles.iconBg} rounded-2xl flex items-center justify-center mb-6 shadow-lg ${role.styles.iconShadow} group-hover:scale-110 transition-transform duration-300`}>
                <role.icon className={`w-8 h-8 text-white ${role.id === 'user' ? 'fill-current' : ''}`} />
              </div>
              <h2 className="text-2xl font-bold text-slate-900 mb-3">{role.title}</h2>
              <p className="text-slate-500 mb-8 flex-grow leading-relaxed">
                {role.description}
              </p>
              <button 
                onClick={() => onNavigate(role.view, role.id)}
                className={`w-full py-3.5 px-6 ${role.styles.btnBg} text-white font-bold rounded-xl transition-colors shadow-md ${role.styles.btnShadow}`}
              >
                {role.buttonText}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default RoleSelection;
