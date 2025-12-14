
import React, { useState, useEffect } from 'react';
import { View } from '../types';
import { Home, AlertTriangle, LayoutGrid } from 'lucide-react';

interface NotFoundProps {
  onNavigate: (view: View) => void;
}

const NotFound: React.FC<NotFoundProps> = ({ onNavigate }) => {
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
      code: '404',
      title: 'Page Not Found',
      desc: "Oops! The page you are looking for doesn't exist or has been moved.",
      home: 'Go Back Home',
      help: 'Contact Support'
    },
    ar: {
      code: '404',
      title: 'الصفحة غير موجودة',
      desc: 'عفواً! الصفحة التي تبحث عنها غير موجودة أو تم نقلها.',
      home: 'العودة للرئيسية',
      help: 'اتصل بالدعم'
    }
  }[lang];

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4 relative" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      {/* Language Button */}
      <div className="absolute top-6 right-6 rtl:right-auto rtl:left-6">
        <button 
          onClick={toggleLanguage}
          className="flex items-center gap-2 px-4 py-2 bg-white rounded-full border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors shadow-sm"
        >
          <span>{lang === 'en' ? 'العربية' : 'English'}</span>
          <LayoutGrid className="w-4 h-4 text-slate-400" />
        </button>
      </div>

      <div className="text-center max-w-lg">
        <div className="mb-8 relative inline-block">
          <h1 className="text-9xl font-bold text-slate-200 select-none">
            {t.code}
          </h1>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white p-4 rounded-3xl shadow-lg border border-slate-100">
            <AlertTriangle className="w-12 h-12 text-orange-500" />
          </div>
        </div>

        <h2 className="text-3xl font-bold text-slate-900 mb-4">{t.title}</h2>
        <p className="text-slate-500 text-lg mb-10 leading-relaxed">
          {t.desc}
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button 
            onClick={() => onNavigate(View.ROLE_SELECTION)}
            className="px-8 py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition-colors shadow-lg shadow-blue-600/20 flex items-center justify-center gap-2"
          >
            <Home className="w-5 h-5" />
            {t.home}
          </button>
          
          <button className="px-8 py-3.5 bg-white border border-slate-200 text-slate-700 font-bold rounded-xl hover:bg-slate-50 transition-colors">
            {t.help}
          </button>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
