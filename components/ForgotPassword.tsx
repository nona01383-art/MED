
import React, { useState, useEffect } from 'react';
import { View } from '../types';
import { KeyRound, ArrowLeft, CheckCircle2, Loader2, LayoutGrid } from 'lucide-react';
import { api } from '../services/api';

interface ForgotPasswordProps {
  onNavigate: (view: View) => void;
  userType?: 'user' | 'doctor' | 'admin';
}

const ForgotPassword: React.FC<ForgotPasswordProps> = ({ onNavigate, userType = 'user' }) => {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  
  // Localization State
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

  const getLoginView = () => {
    switch(userType) {
        case 'doctor': return View.DOCTOR_LOGIN;
        case 'admin': return View.ADMIN_LOGIN;
        default: return View.USER_LOGIN;
    }
  };

  const getThemeColors = () => {
    switch(userType) {
        case 'doctor': return {
            bg: 'bg-green-600',
            hover: 'hover:bg-green-700',
            text: 'text-green-600',
            iconBg: 'bg-green-100',
            focusRing: 'focus:ring-green-500/20',
            focusBorder: 'focus:border-green-500',
            shadow: 'shadow-green-600/20'
        };
        case 'admin': return {
            bg: 'bg-purple-600',
            hover: 'hover:bg-purple-700',
            text: 'text-purple-600',
            iconBg: 'bg-purple-100',
            focusRing: 'focus:ring-purple-500/20',
            focusBorder: 'focus:border-purple-500',
            shadow: 'shadow-purple-600/20'
        };
        default: return {
            bg: 'bg-blue-600',
            hover: 'hover:bg-blue-700',
            text: 'text-blue-600',
            iconBg: 'bg-blue-100',
            focusRing: 'focus:ring-blue-500/20',
            focusBorder: 'focus:border-blue-500',
            shadow: 'shadow-blue-600/20'
        };
    }
  };

  const theme = getThemeColors();

  const t = {
    en: {
      back: 'Back to Login',
      title: 'Forgot Password?',
      subtitle: 'No worries! Enter your email and we will send you reset instructions.',
      email: 'Email Address',
      sendBtn: 'Send Reset Link',
      successTitle: 'Email Sent!',
      successDesc: 'Check your inbox for instructions to reset your password.',
      resend: 'Resend Email',
      backToLogin: 'Back to Login'
    },
    ar: {
      back: 'العودة لتسجيل الدخول',
      title: 'نسيت كلمة المرور؟',
      subtitle: 'لا تقلق! أدخل بريدك الإلكتروني وسنرسل لك تعليمات إعادة التعيين.',
      email: 'البريد الإلكتروني',
      sendBtn: 'إرسال رابط إعادة التعيين',
      successTitle: 'تم إرسال البريد!',
      successDesc: 'تحقق من بريدك الوارد للحصول على تعليمات لإعادة تعيين كلمة المرور.',
      resend: 'إعادة إرسال البريد',
      backToLogin: 'العودة لتسجيل الدخول'
    }
  }[lang];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    
    setIsLoading(true);
    try {
        await api.auth.forgotPassword(email);
        setIsSubmitted(true);
    } catch (e) {
        console.error(e);
    } finally {
        setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      {/* Back Button */}
      <div className="absolute top-6 left-6 rtl:right-6 rtl:left-auto">
        <button 
          onClick={() => onNavigate(getLoginView())}
          className="flex items-center gap-2 px-5 py-2.5 bg-white rounded-full border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors shadow-sm"
        >
          <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
          {t.back}
        </button>
      </div>

      {/* Language Button */}
      <div className="absolute top-6 right-6 rtl:left-6 rtl:right-auto">
        <button 
          onClick={toggleLanguage}
          className="flex items-center gap-2 px-4 py-2 bg-white rounded-full border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors shadow-sm"
        >
          <span>{lang === 'en' ? 'العربية' : 'English'}</span>
          <LayoutGrid className="w-4 h-4 text-slate-400" />
        </button>
      </div>

      <div className="w-full max-w-[550px]">
        <div className="bg-white rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-100 p-10">
          {!isSubmitted ? (
            <>
              <div className="flex flex-col items-center text-center mb-10">
                <div className={`w-20 h-20 ${theme.iconBg} rounded-3xl flex items-center justify-center mb-6 shadow-sm`}>
                  <KeyRound className={`w-10 h-10 ${theme.text}`} />
                </div>
                <h2 className="text-3xl font-bold text-slate-900 tracking-tight mb-3">
                  {t.title}
                </h2>
                <p className="text-slate-500 text-lg leading-relaxed">
                  {t.subtitle}
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">{t.email}</label>
                  <input 
                    type="email" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com" 
                    className={`w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 ${theme.focusRing} ${theme.focusBorder} transition-all text-slate-900 placeholder:text-slate-400`} 
                    required
                  />
                </div>

                <button 
                  type="submit" 
                  disabled={isLoading}
                  className={`w-full py-4 ${theme.bg} ${theme.hover} text-white font-bold rounded-xl transition-colors flex items-center justify-center gap-2 shadow-lg ${theme.shadow} disabled:opacity-70 disabled:cursor-not-allowed`}
                >
                  {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : null}
                  {t.sendBtn}
                </button>
              </form>
            </>
          ) : (
            <div className="flex flex-col items-center text-center py-4">
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-6 animate-in zoom-in duration-300">
                <CheckCircle2 className="w-10 h-10 text-green-600" />
              </div>
              <h2 className="text-3xl font-bold text-slate-900 tracking-tight mb-3">
                {t.successTitle}
              </h2>
              <p className="text-slate-500 text-lg leading-relaxed mb-8">
                {t.successDesc}
              </p>
              
              <button 
                onClick={() => onNavigate(getLoginView())}
                className={`w-full py-4 ${theme.bg} ${theme.hover} text-white font-bold rounded-xl transition-colors shadow-lg ${theme.shadow} mb-4`}
              >
                {t.backToLogin}
              </button>
              
              <button 
                onClick={() => setIsSubmitted(false)}
                className="text-sm font-medium text-slate-500 hover:text-slate-700 transition-colors"
              >
                {t.resend}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
