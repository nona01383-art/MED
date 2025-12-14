
import React, { useState, useEffect } from 'react';
import Sidebar from './Sidebar';
import TopBar from './TopBar';
import { View } from '../types';
import { Calendar, Download, Share2, TrendingDown, TrendingUp, CheckCircle2, FlaskConical, Clock, Search, Loader2, Check } from 'lucide-react';
import { api } from '../services/api';

interface Props {
  onNavigate: (view: View) => void;
}

const UserLabs: React.FC<Props> = ({ onNavigate }) => {
  const [activeTab, setActiveTab] = useState<'book' | 'results' | 'history'>('book');
  const [bookedTests, setBookedTests] = useState<any[]>([]);
  const [availableTests, setAvailableTests] = useState<any[]>([]);
  const [labResults, setLabResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [testSearch, setTestSearch] = useState('');
  const [historySearch, setHistorySearch] = useState('');
  const [actionStatus, setActionStatus] = useState<{[key: string]: 'loading' | 'success' | null}>({});
  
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

  const fetchData = async () => {
    setLoading(true);
    try {
      const [data, bookings, results] = await Promise.all([
          api.user.getLabTests(),
          api.user.getBookedLabs(),
          api.user.getLabResults()
      ]);
      setAvailableTests((data as any[]) || []);
      setBookedTests((bookings as any[]) || []);
      setLabResults((results as any[]) || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAction = (id: string | number, type: string) => {
    const key = `${id}-${type}`;
    setActionStatus(prev => ({ ...prev, [key]: 'loading' }));
    setTimeout(() => {
      setActionStatus(prev => ({ ...prev, [key]: 'success' }));
      setTimeout(() => {
        setActionStatus(prev => ({ ...prev, [key]: null }));
      }, 2000);
    }, 1500);
  };

  const t = {
    en: {
      title: 'Lab Tests & Diagnostics',
      subtitle: 'Book tests, view results, and link to your medical records',
      bookTab: 'Book Tests',
      resultsTab: 'My Results',
      historyTab: 'History',
      testInfo: 'Thyroid Function Test on Nov 25, 2024 at 10:00 AM',
      cbc: 'Complete Blood Count (CBC)',
      genHealth: 'General Health',
      cbcDesc: 'Complete blood cell analysis',
      price: 'Price',
      resultsIn: 'Results in',
      bookNow: 'Book Now',
      lft: 'Liver Function Test (LFT)',
      organFunc: 'Organ Function',
      lftDesc: 'Assess liver health',
      kft: 'Kidney Function Test (KFT)',
      kftDesc: 'Assess kidney health',
      fbs: 'Fasting Blood Sugar (FBS)',
      endocrine: 'Endocrine',
      fbsDesc: 'Check diabetes status',
      tft: 'Thyroid Function Test (TFT)',
      tftDesc: 'Thyroid hormone analysis',
      lipid: 'Lipid Profile',
      cardio: 'Cardiovascular',
      lipidDesc: 'Cholesterol and triglycerides',
      testResults: 'Test Results',
      normal: 'Normal',
      high: 'High',
      hemoglobin: 'Hemoglobin',
      normalRange: 'Normal Range',
      wbc: 'WBC Count',
      platelets: 'Platelets',
      download: 'Download',
      downloading: 'Downloading...',
      downloaded: 'Downloaded',
      share: 'Share with Doctor',
      sharing: 'Sharing...',
      shared: 'Shared',
      testHistory: 'Test History',
      viewResults: 'View Results',
      hour1: '1 hour',
      hour2: '2 hours',
      booked: 'Booked',
      pending: 'Pending Result',
      labName: 'MedSync Lab',
      searchTests: 'Search for tests...',
      searchHistory: 'Search history...',
      noTests: 'No tests found',
      booking: 'Booking...'
    },
    ar: {
      title: 'تحاليل وتشخيصات المختبر',
      subtitle: 'حجز تحاليل، عرض النتائج، والربط بسجلاتك الطبية',
      bookTab: 'حجز تحاليل',
      resultsTab: 'نتائجي',
      historyTab: 'السجل',
      testInfo: 'اختبار وظائف الغدة الدرقية في 25 نوفمبر 2024 الساعة 10:00 صباحاً',
      cbc: 'صورة دم كاملة (CBC)',
      genHealth: 'صحة عامة',
      cbcDesc: 'تحليل خلايا الدم الكامل',
      price: 'السعر',
      resultsIn: 'النتائج خلال',
      bookNow: 'حجز الآن',
      lft: 'وظائف كبد (LFT)',
      organFunc: 'وظائف الأعضاء',
      lftDesc: 'تقييم صحة الكبد',
      kft: 'وظائف كلى (KFT)',
      kftDesc: 'تقييم صحة الكلى',
      fbs: 'سكر صائم (FBS)',
      endocrine: 'الغدد الصماء',
      fbsDesc: 'فحص حالة السكري',
      tft: 'وظائف الغدة الدرقية (TFT)',
      tftDesc: 'تحليل هرمونات الغدة الدرقية',
      lipid: 'ملف الدهون',
      cardio: 'القلب والأوعية الدموية',
      lipidDesc: 'الكوليسترول والدهون الثلاثية',
      testResults: 'نتائج التحاليل',
      normal: 'طبيعي',
      high: 'مرتفع',
      hemoglobin: 'هيموجلوبين',
      normalRange: 'المعدل الطبيعي',
      wbc: 'كريات الدم البيضاء',
      platelets: 'الصفائح الدموية',
      download: 'تنزيل',
      downloading: 'جاري التنزيل...',
      downloaded: 'تم التنزيل',
      share: 'مشاركة مع الطبيب',
      sharing: 'جاري المشاركة...',
      shared: 'تمت المشاركة',
      testHistory: 'سجل التحاليل',
      viewResults: 'عرض النتائج',
      hour1: '1 ساعة',
      hour2: '2 ساعة',
      booked: 'تم الحجز',
      pending: 'نتيجة معلقة',
      labName: 'مختبر ميد سينك',
      searchTests: 'البحث عن التحاليل...',
      searchHistory: 'البحث في السجل...',
      noTests: 'لم يتم العثور على تحاليل',
      booking: 'جاري الحجز...'
    }
  }[lang];

  const getUpcomingText = () => {
      const count = bookedTests.filter(b => b.status !== 'Completed').length;
      return lang === 'en' ? `You have ${count} upcoming test(s)` : `لديك ${count} تحليل قادم`;
  };

  const filteredTests = availableTests.filter(test => 
    (test.name || '').toLowerCase().includes(testSearch.toLowerCase()) || 
    (test.type || '').toLowerCase().includes(testSearch.toLowerCase())
  );

  const filteredHistory = bookedTests.filter(test => 
    (test.name || '').toLowerCase().includes(historySearch.toLowerCase()) ||
    (test.lab || '').toLowerCase().includes(historySearch.toLowerCase())
  );

  const handleBook = async (id: number) => {
    const test = availableTests.find(t => t.id === id);
    if (test) {
      setActionStatus(prev => ({ ...prev, [`book-${id}`]: 'loading' }));
      const newBooking = {
        id: Date.now(),
        name: test.name,
        date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        lab: test.labName,
        status: 'pending'
      };
      
      try {
        await api.user.bookLabTest(newBooking);
        
        // Generate pending payment
        await api.user.createPayment({
            title: `Lab Test: ${test.name}`,
            amount: test.price,
            date: newBooking.date
        });

        alert(lang === 'en' ? 'Test booked successfully! Please check your payments.' : 'تم حجز التحليل بنجاح! يرجى مراجعة المدفوعات.');
        fetchData(); // Reload bookings
      } catch (e) {
        console.error("Booking failed", e);
      } finally {
        setActionStatus(prev => ({ ...prev, [`book-${id}`]: null }));
      }
    }
  };

  return (
    <div className="flex bg-gray-50 min-h-screen" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      <Sidebar userType="user" onNavigate={onNavigate} currentView={View.USER_LABS} />
      <div className="flex-1 md:ml-64 md:rtl:mr-64 md:rtl:ml-0 transition-all">
        <TopBar userType="user" onNavigate={onNavigate} />
        
        <main className="p-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-slate-900">{t.title}</h1>
            <p className="text-lg text-slate-500 mt-2">{t.subtitle}</p>
          </div>

          {/* Dynamic Banner for upcoming tests */}
          {bookedTests.filter(b => b.status !== 'Completed').length > 0 && (
            <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 mb-6 flex items-center gap-3">
                <Clock className="w-5 h-5 text-blue-600" />
                <p className="text-blue-900 font-medium">{getUpcomingText()}</p>
            </div>
          )}

          <div className="flex gap-2 border-b border-slate-200 mb-8 text-sm font-medium text-slate-600">
             <button 
                onClick={() => setActiveTab('book')}
                className={`px-6 py-3 rounded-t-lg transition-colors ${activeTab === 'book' ? 'bg-blue-600 text-white' : 'hover:bg-slate-50'}`}
             >
                {t.bookTab}
             </button>
             <button 
                onClick={() => setActiveTab('results')}
                className={`px-6 py-3 rounded-t-lg transition-colors ${activeTab === 'results' ? 'bg-blue-600 text-white' : 'hover:bg-slate-50'}`}
             >
                {t.resultsTab}
             </button>
             <button 
                onClick={() => setActiveTab('history')}
                className={`px-6 py-3 rounded-t-lg transition-colors ${activeTab === 'history' ? 'bg-blue-600 text-white' : 'hover:bg-slate-50'}`}
             >
                {t.historyTab}
             </button>
          </div>

          {activeTab === 'book' && (
             <div className="space-y-4">
                <div className="relative mb-6">
                   <Search className="w-5 h-5 text-slate-400 absolute left-3 rtl:right-3 rtl:left-auto top-3.5" />
                   <input 
                      type="text" 
                      value={testSearch}
                      onChange={(e) => setTestSearch(e.target.value)}
                      placeholder={t.searchTests} 
                      className="w-full pl-10 rtl:pr-10 rtl:pl-4 pr-4 py-3 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all" 
                   />
                </div>

                {loading ? <Loader2 className="w-8 h-8 animate-spin mx-auto text-blue-600" /> : filteredTests.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredTests.map((test) => (
                     <div key={test.id} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between">
                        <div>
                          <div className="flex justify-between items-start mb-4">
                              <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600">
                                  <FlaskConical className="w-6 h-6" />
                              </div>
                              <span className="text-lg font-bold text-slate-900 rtl:dir-ltr">${test.price}</span>
                          </div>
                          <h3 className="text-lg font-bold text-slate-900 mb-1">{test.name}</h3>
                          <p className="text-sm font-medium text-blue-600 mb-2">{test.type}</p>
                          <p className="text-xs text-slate-500 mb-4 line-clamp-2">{test.desc}</p>
                        </div>
                        
                        <div>
                          <p className="text-xs text-slate-400 mb-4 flex items-center gap-1">
                              <Clock className="w-3 h-3" /> {t.resultsIn} {test.time}
                          </p>
                          <button 
                              onClick={() => handleBook(test.id)}
                              disabled={actionStatus[`book-${test.id}`] === 'loading'}
                              className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors shadow-sm shadow-blue-600/20 flex items-center justify-center gap-2"
                          >
                              {actionStatus[`book-${test.id}`] === 'loading' ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                              {actionStatus[`book-${test.id}`] === 'loading' ? t.booking : t.bookNow}
                          </button>
                        </div>
                     </div>
                  ))}
                  </div>
                ) : (
                  <div className="text-center py-12 text-slate-500">{t.noTests}</div>
                )}
             </div>
          )}

          {activeTab === 'results' && (
             <div className="space-y-6">
                {labResults.length > 0 ? labResults.map((result: any) => (
                  <div key={result.id} className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
                     <div className="flex flex-col md:flex-row justify-between items-start mb-6">
                        <div className="flex items-center gap-4">
                           <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${result.status === 'Normal' ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`}>
                              <CheckCircle2 className="w-6 h-6" />
                           </div>
                           <div>
                              <h3 className="text-lg font-bold text-slate-900">{result.name}</h3>
                              <p className="text-sm text-slate-500 mt-1 rtl:dir-ltr">{result.date} • {result.lab}</p>
                           </div>
                        </div>
                        <span className={`px-3 py-1 text-xs font-bold rounded-full mt-2 md:mt-0 ${result.status === 'Normal' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{result.status === 'Normal' ? t.normal : t.high}</span>
                     </div>
                     
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                        {result.details.map((detail: any, idx: number) => (
                          <div key={idx} className="p-4 bg-slate-50 rounded-lg border border-slate-100">
                             <div className="flex justify-between items-center mb-1">
                                <span className="text-sm font-medium text-slate-700">{detail.label}</span>
                                <span className="font-bold text-slate-900">{detail.value}</span>
                             </div>
                             <div className="flex justify-between items-center">
                                <p className="text-xs text-slate-400 rtl:dir-ltr">{t.normalRange}: {detail.range}</p>
                                {detail.status && <span className="text-xs font-bold text-red-600">{detail.status}</span>}
                             </div>
                          </div>
                        ))}
                     </div>
                     
                     <div className="flex gap-4">
                        <button 
                            onClick={() => handleAction(result.id, 'download')}
                            disabled={actionStatus[`${result.id}-download`] === 'loading'}
                            className={`flex-1 flex items-center justify-center gap-2 py-2.5 bg-white border border-slate-200 text-slate-700 rounded-lg text-sm font-medium hover:bg-slate-50 transition-colors ${actionStatus[`${result.id}-download`] === 'success' ? 'bg-green-50 border-green-200 text-green-700' : ''}`}
                        >
                           {actionStatus[`${result.id}-download`] === 'loading' ? <Loader2 className="w-4 h-4 animate-spin" /> : actionStatus[`${result.id}-download`] === 'success' ? <Check className="w-4 h-4" /> : <Download className="w-4 h-4" />}
                           {actionStatus[`${result.id}-download`] === 'loading' ? t.downloading : actionStatus[`${result.id}-download`] === 'success' ? t.downloaded : t.download}
                        </button>
                        <button 
                            onClick={() => handleAction(result.id, 'share')}
                            disabled={actionStatus[`${result.id}-share`] === 'loading'}
                            className={`flex-1 flex items-center justify-center gap-2 py-2.5 bg-white border border-slate-200 text-slate-700 rounded-lg text-sm font-medium hover:bg-slate-50 transition-colors ${actionStatus[`${result.id}-share`] === 'success' ? 'bg-blue-50 border-blue-200 text-blue-700' : ''}`}
                        >
                           {actionStatus[`${result.id}-share`] === 'loading' ? <Loader2 className="w-4 h-4 animate-spin" /> : actionStatus[`${result.id}-share`] === 'success' ? <Check className="w-4 h-4" /> : <Share2 className="w-4 h-4" />}
                           {actionStatus[`${result.id}-share`] === 'loading' ? t.sharing : actionStatus[`${result.id}-share`] === 'success' ? t.shared : t.share}
                        </button>
                     </div>
                  </div>
                )) : <div className="text-center py-12 text-slate-500">No lab results found.</div>}
             </div>
          )}

          {activeTab === 'history' && (
             <div className="space-y-4">
                <div className="relative mb-6">
                   <Search className="w-5 h-5 text-slate-400 absolute left-3 rtl:right-3 rtl:left-auto top-3.5" />
                   <input 
                      type="text" 
                      value={historySearch}
                      onChange={(e) => setHistorySearch(e.target.value)}
                      placeholder={t.searchHistory} 
                      className="w-full pl-10 rtl:pr-10 rtl:pl-4 pr-4 py-3 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all" 
                   />
                </div>

                {filteredHistory.length > 0 ? filteredHistory.map((test) => (
                   <div key={test.id} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex justify-between items-center animate-in fade-in slide-in-from-bottom-2 duration-300">
                      <div>
                         <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-bold text-slate-900">{test.name}</h3>
                            <span className="px-2 py-0.5 bg-yellow-100 text-yellow-800 text-xs font-bold rounded-full">{t.pending}</span>
                         </div>
                         <p className="text-sm text-slate-500 flex items-center gap-2">
                            <Calendar className="w-3 h-3" /> {test.date} • {test.lab}
                         </p>
                      </div>
                      <button className="text-blue-600 hover:bg-blue-50 p-2 rounded-full transition-colors">
                         <TrendingUp className="w-5 h-5" />
                      </button>
                   </div>
                )) : (
                   <div className="text-center py-12 bg-white rounded-xl border border-slate-200">
                      <p className="text-slate-500">{t.noTests}</p>
                   </div>
                )}
             </div>
          )}

        </main>
      </div>
    </div>
  );
};

export default UserLabs;
