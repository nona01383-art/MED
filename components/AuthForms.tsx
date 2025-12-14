
import React, { useState, useEffect } from 'react';
import { View } from '../types';
import { Heart, Stethoscope, Shield, AlertCircle, Loader2, LayoutGrid } from 'lucide-react';
import { api } from '../services/api';

interface AuthFormsProps {
  view: View;
  onNavigate: (view: View, data?: any) => void;
  userType: 'user' | 'doctor' | 'admin';
}

const AuthForms: React.FC<AuthFormsProps> = ({ view, onNavigate, userType }) => {
  const isLogin = view === View.USER_LOGIN || view === View.DOCTOR_LOGIN || view === View.ADMIN_LOGIN;
  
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

  const t = {
    en: {
      back: 'Back to Role Selection',
      welcome: 'Welcome Back',
      signInDesc: 'Sign in to access your healthcare dashboard',
      docReg: 'Doctor Registration',
      docDesc: 'Register as a healthcare provider on MedSync',
      adminReg: 'Administrator Registration',
      adminDesc: 'Register as a system administrator on MedSync',
      createAcc: 'Create Account',
      joinDesc: 'Join MedSync to manage your healthcare',
      fullName: 'Full Name',
      email: 'Email Address',
      phone: 'Phone Number',
      specialization: 'Medical Specialization',
      license: 'License Number',
      org: 'Organization',
      adminCode: 'Administrator Code',
      password: 'Password',
      forgotPass: 'Forgot Password?',
      confirmPass: 'Confirm Password',
      signIn: 'Sign In',
      createDoc: 'Create Doctor Account',
      createAdmin: 'Create Admin Account',
      createAccBtn: 'Create Account',
      noAccount: "Don't have an account?",
      hasAccount: 'Already have an account?',
      errorMatch: 'Passwords do not match',
      loginError: 'Invalid email or password',
      regError: 'Registration failed. Please try again.',
      fillAll: 'Please fill in all required fields',
      invalidEmail: 'Invalid email address format',
      shortPass: 'Password must be at least 6 characters',
      invalidPhone: 'Please enter a valid phone number (at least 10 digits)'
    },
    ar: {
      back: 'العودة لاختيار الدور',
      welcome: 'مرحباً بعودتك',
      signInDesc: 'سجل الدخول للوصول إلى لوحة التحكم الصحية',
      docReg: 'تسجيل طبيب',
      docDesc: 'التسجيل كمقدم رعاية صحية في ميد سينك',
      adminReg: 'تسجيل مسؤول',
      adminDesc: 'التسجيل كمسؤول نظام في ميد سينك',
      createAcc: 'إنشاء حساب',
      joinDesc: 'انضم إلى ميد سينك لإدارة رعايتك الصحية',
      fullName: 'الاسم الكامل',
      email: 'البريد الإلكتروني',
      phone: 'رقم الهاتف',
      specialization: 'التخصص الطبي',
      license: 'رقم الترخيص',
      org: 'المؤسسة',
      adminCode: 'كود المسؤول',
      password: 'كلمة المرور',
      forgotPass: 'هل نسيت كلمة المرور؟',
      confirmPass: 'تأكيد كلمة المرور',
      signIn: 'تسجيل الدخول',
      createDoc: 'إنشاء حساب طبيب',
      createAdmin: 'إنشاء حساب مسؤول',
      createAccBtn: 'إنشاء حساب',
      noAccount: 'ليس لديك حساب؟',
      hasAccount: 'لديك حساب بالفعل؟',
      errorMatch: 'كلمات المرور غير متطابقة',
      loginError: 'البريد الإلكتروني أو كلمة المرور غير صحيحة',
      regError: 'فشل التسجيل. يرجى المحاولة مرة أخرى.',
      fillAll: 'يرجى ملء جميع الحقول المطلوبة',
      invalidEmail: 'تنسيق البريد الإلكتروني غير صحيح',
      shortPass: 'يجب أن تكون كلمة المرور 6 أحرف على الأقل',
      invalidPhone: 'يرجى إدخال رقم هاتف صحيح (10 أرقام على الأقل)'
    }
  }[lang];

  // Form State
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: '',
    phone: '',
    confirmPassword: '',
    specialization: '',
    license: '',
    organization: '',
    adminCode: ''
  });
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const getIcon = () => {
    switch (userType) {
      case 'doctor':
        return <Stethoscope className="w-8 h-8 text-white" />;
      case 'admin':
        return <Shield className="w-8 h-8 text-white" />;
      default:
        return <Heart className="w-8 h-8 text-white fill-current" />;
    }
  };

  const getIconBg = () => {
    switch (userType) {
      case 'doctor':
        return 'bg-green-500';
      case 'admin':
        return 'bg-purple-500';
      default:
        return 'bg-blue-500';
    }
  };

  const getThemeColors = () => {
    switch (userType) {
      case 'doctor':
        return {
          btn: 'bg-green-600 hover:bg-green-700 shadow-green-600/20',
          text: 'text-green-600 hover:text-green-700',
          focus: 'focus:ring-green-500/20 focus:border-green-500'
        };
      case 'admin':
        return {
          btn: 'bg-purple-600 hover:bg-purple-700 shadow-purple-600/20',
          text: 'text-purple-600 hover:text-purple-700',
          focus: 'focus:ring-purple-500/20 focus:border-purple-500'
        };
      default:
        return {
          btn: 'bg-blue-600 hover:bg-blue-700 shadow-blue-600/20',
          text: 'text-blue-600 hover:text-blue-700',
          focus: 'focus:ring-blue-500/20 focus:border-blue-500'
        };
    }
  };

  const theme = getThemeColors();

  const getDashboardView = () => {
    switch (userType) {
      case 'doctor': return View.DOCTOR_DASHBOARD;
      case 'admin': return View.ADMIN_DASHBOARD;
      default: return View.USER_DASHBOARD;
    }
  };

  const getLoginView = () => {
    switch (userType) {
      case 'doctor': return View.DOCTOR_LOGIN;
      case 'admin': return View.ADMIN_LOGIN;
      default: return View.USER_LOGIN;
    }
  };

  const getRegisterView = () => {
    switch (userType) {
      case 'doctor': return View.DOCTOR_REGISTER;
      case 'admin': return View.ADMIN_REGISTER;
      default: return View.USER_REGISTER;
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value;
    if (e.target.name === 'phone') {
      value = value.replace(/[^0-9]/g, '');
    }
    setFormData({ ...formData, [e.target.name]: value });
    setError(null);
  };

  const validateForm = () => {
    if (!formData.email.trim() || !formData.password) {
      return t.fillAll;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      return t.invalidEmail;
    }

    if (!isLogin) {
      if (formData.password.length < 6) {
        return t.shortPass;
      }
      if (formData.password !== formData.confirmPassword) {
        return t.errorMatch;
      }
      if (!formData.name.trim()) {
        return t.fillAll;
      }
      if (!formData.phone.trim()) {
        return t.fillAll;
      }
      if (formData.phone.length < 10) {
        return t.invalidPhone;
      }
      if (userType === 'doctor' && (!formData.specialization.trim() || !formData.license.trim())) {
        return t.fillAll;
      }
      if (userType === 'admin' && (!formData.organization.trim() || !formData.adminCode.trim())) {
        return t.fillAll;
      }
    }
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    setIsLoading(true);

    try {
      const apiRole = userType;

      if (isLogin) {
        const response: any = await api.auth.login(formData.email, formData.password, apiRole);
        const token = response?.token || response?.data?.token;
        
        if (token) {
          localStorage.setItem('medsync_token', token);
          onNavigate(getDashboardView(), userType);
        } else {
          setError(t.loginError);
        }
      } else {
        const { confirmPassword, ...regData } = formData;
        const response: any = await api.auth.register(regData, apiRole);
        const token = response?.token || response?.data?.token;

        if (token) {
          localStorage.setItem('medsync_token', token);
          onNavigate(getDashboardView(), userType);
        } else {
          onNavigate(getLoginView());
        }
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || (isLogin ? t.loginError : t.regError));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      {/* Back Button */}
      <div className="absolute top-6 left-6 rtl:right-6 rtl:left-auto">
        <button 
          onClick={() => onNavigate(View.ROLE_SELECTION)}
          disabled={isLoading}
          className="px-5 py-2.5 bg-white rounded-full border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors disabled:opacity-50 shadow-sm"
        >
          {t.back}
        </button>
      </div>

      {/* Language Button */}
      <div className="absolute top-6 right-6 rtl:left-6 rtl:right-auto">
        <button 
          onClick={toggleLanguage}
          disabled={isLoading}
          className="flex items-center gap-2 px-4 py-2 bg-white rounded-full border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors disabled:opacity-50 shadow-sm"
        >
          <span>{lang === 'en' ? 'العربية' : 'English'}</span>
          <LayoutGrid className="w-4 h-4 text-slate-400" />
        </button>
      </div>

      <div className="w-full max-w-[550px]">
        <div className="bg-white rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-100 p-10">
          <div className="flex flex-col items-center text-center mb-10">
            <div className={`w-20 h-20 ${getIconBg()} rounded-3xl flex items-center justify-center mb-6 shadow-xl shadow-opacity-20`}>
              {getIcon()}
            </div>
            <h2 className="text-3xl font-bold text-slate-900 tracking-tight mb-2">
              {isLogin ? t.welcome : (userType === 'doctor' ? t.docReg : userType === 'admin' ? t.adminReg : t.createAcc)}
            </h2>
            <p className="text-slate-500 text-lg">
              {isLogin 
                ? t.signInDesc 
                : (userType === 'doctor' ? t.docDesc : userType === 'admin' ? t.adminDesc : t.joinDesc)}
            </p>
          </div>

          {error && (
            <div className="mb-8 p-4 bg-red-50 border border-red-100 rounded-2xl flex items-center gap-3 text-red-700 text-sm animate-in slide-in-from-top-2">
              <AlertCircle className="w-5 h-5 shrink-0" />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {!isLogin && (
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">{t.fullName}</label>
                <input 
                  type="text" 
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder={t.fullName}
                  className={`w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 ${theme.focus} transition-all text-slate-900 placeholder:text-slate-400`} 
                  required
                  disabled={isLoading}
                />
              </div>
            )}

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">{t.email}</label>
              <input 
                type="email" 
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder={t.email} 
                className={`w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 ${theme.focus} transition-all text-slate-900 placeholder:text-slate-400`} 
                required
                disabled={isLoading}
              />
            </div>

            {!isLogin && (
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">{t.phone}</label>
                <input 
                  type="tel" 
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder={t.phone} 
                  inputMode="numeric"
                  className={`w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 ${theme.focus} transition-all text-slate-900 placeholder:text-slate-400`} 
                  disabled={isLoading}
                />
              </div>
            )}

            {!isLogin && userType === 'doctor' && (
              <>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">{t.specialization}</label>
                  <input 
                    type="text" 
                    name="specialization"
                    value={formData.specialization}
                    onChange={handleChange}
                    placeholder={t.specialization} 
                    className={`w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 ${theme.focus} transition-all text-slate-900 placeholder:text-slate-400`} 
                    disabled={isLoading}
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">{t.license}</label>
                  <input 
                    type="text" 
                    name="license"
                    value={formData.license}
                    onChange={handleChange}
                    placeholder={t.license} 
                    className={`w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 ${theme.focus} transition-all text-slate-900 placeholder:text-slate-400`} 
                    disabled={isLoading}
                  />
                </div>
              </>
            )}

            {!isLogin && userType === 'admin' && (
              <>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">{t.org}</label>
                  <input 
                    type="text" 
                    name="organization"
                    value={formData.organization}
                    onChange={handleChange}
                    placeholder={t.org} 
                    className={`w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 ${theme.focus} transition-all text-slate-900 placeholder:text-slate-400`} 
                    disabled={isLoading}
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">{t.adminCode}</label>
                  <input 
                    type="text" 
                    name="adminCode"
                    value={formData.adminCode}
                    onChange={handleChange}
                    placeholder={t.adminCode} 
                    className={`w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 ${theme.focus} transition-all text-slate-900 placeholder:text-slate-400`} 
                    disabled={isLoading}
                  />
                </div>
              </>
            )}

            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="block text-sm font-semibold text-slate-700">{t.password}</label>
                {isLogin && (
                  <button 
                    type="button" 
                    onClick={() => onNavigate(View.FORGOT_PASSWORD, userType)}
                    className={`text-sm font-medium ${theme.text}`} 
                    disabled={isLoading}
                  >
                    {t.forgotPass}
                  </button>
                )}
              </div>
              <input 
                type="password" 
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder={t.password} 
                className={`w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 ${theme.focus} transition-all text-slate-900 placeholder:text-slate-400`} 
                required
                disabled={isLoading}
              />
            </div>

            {!isLogin && (
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">{t.confirmPass}</label>
                <input 
                  type="password" 
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder={t.confirmPass} 
                  className={`w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 ${theme.focus} transition-all text-slate-900 placeholder:text-slate-400`} 
                  required
                  disabled={isLoading}
                />
              </div>
            )}

            <button 
              type="submit" 
              disabled={isLoading}
              className={`w-full py-4 ${theme.btn} text-white font-bold rounded-xl transition-colors mt-8 flex items-center justify-center gap-2 shadow-lg ${isLoading ? 'opacity-70 cursor-not-allowed' : ''}`}
            >
              {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : null}
              {isLogin ? t.signIn : (userType === 'doctor' ? t.createDoc : userType === 'admin' ? t.createAdmin : t.createAccBtn)}
            </button>
          </form>

          <div className="mt-8 text-center text-sm font-medium text-slate-500">
            {isLogin ? `${t.noAccount} ` : `${t.hasAccount} `}
            <button 
              onClick={() => {
                setError(null);
                setFormData({
                  email: '',
                  password: '',
                  name: '',
                  phone: '',
                  confirmPassword: '',
                  specialization: '',
                  license: '',
                  organization: '',
                  adminCode: ''
                });
                onNavigate(isLogin ? getRegisterView() : getLoginView());
              }}
              disabled={isLoading}
              className={`${theme.text} font-bold disabled:opacity-50`}
            >
              {isLogin ? t.createAcc : t.signIn}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthForms;
