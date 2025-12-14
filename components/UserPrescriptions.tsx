
import React, { useState, useEffect } from 'react';
import Sidebar from './Sidebar';
import TopBar from './TopBar';
import { View } from '../types';
import { 
  RefreshCw, Bell, Download, Pill, Plus, Clock, 
  Smartphone, AlertCircle, CheckCircle2, Loader2, Check 
} from 'lucide-react';
import { api } from '../services/api';

interface Props {
  onNavigate: (view: View) => void;
}

const UserPrescriptions: React.FC<Props> = ({ onNavigate }) => {
  const [activeTab, setActiveTab] = useState<'active' | 'history' | 'refills' | 'reminders'>('active');
  const [refillStatus, setRefillStatus] = useState<Record<string, 'idle' | 'requesting' | 'requested'>>({});
  
  const [lang, setLang] = useState<'en' | 'ar'>(() => 
    (localStorage.getItem('medsync_lang') as 'en' | 'ar') || 'en'
  );

  const [activeMedications, setActiveMedications] = useState<any[]>([]);
  const [history, setHistory] = useState<any[]>([]);
  const [refills, setRefills] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  const [reminders, setReminders] = useState<any[]>([]);

  useEffect(() => {
    const handleLangChange = () => {
      setLang((localStorage.getItem('medsync_lang') as 'en' | 'ar') || 'en');
    };
    window.addEventListener('languageChange', handleLangChange);
    
    fetchPrescriptions();

    return () => window.removeEventListener('languageChange', handleLangChange);
  }, []);

  const fetchPrescriptions = async () => {
    setLoading(true);
    try {
      const data: any = await api.user.getPrescriptions();
      setActiveMedications(data.active);
      setHistory(data.history);
      setRefills(data.refills);
      setReminders(data.reminders || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const downloadFile = (filename: string, content: string) => {
    const element = document.createElement('a');
    const file = new Blob([content], {type: 'text/plain'});
    element.href = URL.createObjectURL(file);
    element.download = filename;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const handleDownloadPrescription = async (id: string) => {
    setDownloadingId(id);
    try {
        const content = await api.user.generatePrescription(id);
        downloadFile(`prescription-${id}.txt`, content);
        alert(lang === 'en' ? 'Prescription downloaded successfully!' : 'تم تنزيل الوصفة الطبية بنجاح!');
    } catch (e) {
        alert('Failed to download prescription');
    } finally {
        setDownloadingId(null);
    }
  };

  const t = {
    en: {
      title: 'My Prescriptions',
      subtitle: 'Manage medications, set reminders, and refill prescriptions',
      activeTab: 'Active Medications',
      historyTab: 'History',
      refillsTab: 'Refill Requests',
      remindersTab: 'Reminders',
      adherence: 'Adherence',
      frequency: 'Frequency',
      since: 'Since',
      prescribedBy: 'Prescribed By',
      refillsLeft: 'Refills Left',
      sideEffects: 'Side Effects',
      drugInteractions: 'Drug Interactions',
      refillNow: 'Refill Now',
      setReminder: 'Set Reminder',
      download: 'Download',
      downloading: 'Downloading...',
      completed: 'Completed',
      duration: 'Duration',
      endedOn: 'Ended On',
      reason: 'Reason',
      downloadPresc: 'Download Prescription',
      refillMeds: 'Refill Medications',
      lastRefill: 'Last Refill',
      nextRefill: 'Next Refill',
      requestRefill: 'Request Refill',
      requestSent: 'Request Sent',
      processing: 'Processing...',
      medReminders: 'Medication Reminders',
      getReminders: 'Get medication reminders',
      remindersDesc: 'Receive SMS and push notifications to take your medications on time',
      enableAll: 'Enable All Reminders',
      notifMethod: 'Notification Method',
      followUpReminders: 'Follow-up Reminders',
      followUpDesc: 'You have 2 pending follow-up appointments and 1 lab test due.',
      viewFollowUps: 'View Follow-ups',
      tablets: 'tablets',
      eligible: 'Eligible',
      availIn: 'Available in',
      days: 'days',
      onceDaily: 'Once daily',
      twiceDaily: 'Twice daily',
      noReminders: 'No reminders set'
    },
    ar: {
      title: 'وصفاتي الطبية',
      subtitle: 'إدارة الأدوية، تعيين التذكيرات، وتجديد الوصفات الطبية',
      activeTab: 'الأدوية النشطة',
      historyTab: 'السجل',
      refillsTab: 'طلبات التجديد',
      remindersTab: 'التذكيرات',
      adherence: 'الالتزام',
      frequency: 'التكرار',
      since: 'منذ',
      prescribedBy: 'وصفها',
      refillsLeft: 'التجديدات المتبقية',
      sideEffects: 'الآثار الجانبية',
      drugInteractions: 'التفاعلات الدوائية',
      refillNow: 'تجديد الآن',
      setReminder: 'ضبط تذكير',
      download: 'تنزيل',
      downloading: 'جاري التنزيل...',
      completed: 'مكتمل',
      duration: 'المدة',
      endedOn: 'انتهى في',
      reason: 'السبب',
      downloadPresc: 'تنزيل الوصفة',
      refillMeds: 'تجديد الأدوية',
      lastRefill: 'آخر تجديد',
      nextRefill: 'التجديد القادم',
      requestRefill: 'طلب تجديد',
      requestSent: 'تم إرسال الطلب',
      processing: 'جاري المعالجة...',
      medReminders: 'تذكيرات الأدوية',
      getReminders: 'احصل على تذكيرات الأدوية',
      remindersDesc: 'تلقي رسائل SMS وإشعارات لتناول أدويتك في الوقت المحدد',
      enableAll: 'تفعيل كل التذكيرات',
      notifMethod: 'طريقة التنبيه',
      followUpReminders: 'تذكيرات المتابعة',
      followUpDesc: 'لديك موعدي متابعة معلقين واختبار معمل واحد مستحق.',
      viewFollowUps: 'عرض المتابعات',
      tablets: 'أقراص',
      eligible: 'مؤهل',
      availIn: 'متاح خلال',
      days: 'أيام',
      onceDaily: 'مرة يومياً',
      twiceDaily: 'مرتين يومياً',
      noReminders: 'لا توجد تذكيرات'
    }
  }[lang];

  const toggleReminder = async (id: number) => {
    const updated = reminders.map(r => r.id === id ? { ...r, enabled: !r.enabled } : r);
    setReminders(updated);
    await api.user.updateReminders(updated);
  };

  const enableAllReminders = async () => {
    const updated = reminders.map(r => ({ ...r, enabled: true }));
    setReminders(updated);
    await api.user.updateReminders(updated);
  };

  const handleRefillRequest = async (id: string) => {
    setRefillStatus(prev => ({ ...prev, [id]: 'requesting' }));
    try {
        await api.user.requestRefill(id);
        setRefillStatus(prev => ({ ...prev, [id]: 'requested' }));
        fetchPrescriptions();
    } catch (e) {
        setRefillStatus(prev => ({ ...prev, [id]: 'idle' }));
        console.error(e);
    }
  };

  const handleRefillFromActive = (refillId: string) => {
    setActiveTab('refills');
  };

  return (
    <div className="flex bg-gray-50 min-h-screen" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      <Sidebar userType="user" onNavigate={onNavigate} currentView={View.USER_PRESCRIPTIONS} />
      <div className="flex-1 md:ml-64 md:rtl:mr-64 md:rtl:ml-0 transition-all">
        <TopBar userType="user" onNavigate={onNavigate} />
        
        <main className="p-8">
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-slate-900">{t.title}</h1>
            <p className="text-lg text-slate-500 mt-2">{t.subtitle}</p>
          </div>

          <div className="flex flex-wrap gap-2 mb-8">
             <button 
               onClick={() => setActiveTab('active')}
               className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${activeTab === 'active' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'}`}
             >
               {t.activeTab}
             </button>
             <button 
               onClick={() => setActiveTab('history')}
               className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${activeTab === 'history' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'}`}
             >
               {t.historyTab}
             </button>
             <button 
               onClick={() => setActiveTab('refills')}
               className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${activeTab === 'refills' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'}`}
             >
               {t.refillsTab}
             </button>
             <button 
               onClick={() => setActiveTab('reminders')}
               className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${activeTab === 'reminders' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'}`}
             >
               {t.remindersTab}
             </button>
          </div>

          {loading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="w-10 h-10 animate-spin text-blue-600" />
            </div>
          ) : (
            <>
              {activeTab === 'active' && (
                <div className="space-y-6">
                  {activeMedications.map((med, idx) => (
                    <div key={idx} className="bg-white rounded-xl border border-slate-200 shadow-sm transition-shadow hover:shadow-md">
                      <div className="p-6">
                        <div className="flex flex-col md:flex-row justify-between items-start mb-4">
                          <div className="flex gap-4">
                            <div className="w-12 h-12 bg-blue-50/50 rounded-xl flex items-center justify-center text-blue-600 shrink-0 border border-blue-100">
                              <Pill className="w-6 h-6" />
                            </div>
                            <div>
                              <h3 className="text-lg font-bold text-slate-900">{med.name}</h3>
                              <p className="text-sm font-semibold text-blue-600 mt-0.5">{med.dosage}</p>
                              <p className="text-xs text-slate-500 mt-1">{med.info}</p>
                            </div>
                          </div>
                          <div className="text-right rtl:text-left mt-4 md:mt-0 flex items-center gap-2 md:block">
                            <div className="flex items-center justify-center bg-blue-100 w-12 h-12 rounded-xl ml-auto rtl:mr-auto rtl:ml-0">
                              <span className="text-lg font-bold text-blue-600">{med.adherence}<span className="text-sm">%</span></span>
                            </div>
                            <p className="text-xs text-slate-500 mt-2 text-right rtl:text-left">{t.adherence}</p>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 border-y border-slate-100 py-4 mb-4">
                          <div>
                            <p className="text-xs text-slate-500 mb-1">{t.frequency}</p>
                            <p className="font-semibold text-slate-900 text-sm">{med.frequency}</p>
                          </div>
                          <div>
                            <p className="text-xs text-slate-500 mb-1">{t.since}</p>
                            <p className="font-semibold text-slate-900 text-sm rtl:dir-ltr">{med.since}</p>
                          </div>
                          <div>
                            <p className="text-xs text-slate-500 mb-1">{t.prescribedBy}</p>
                            <p className="font-semibold text-slate-900 text-sm">{med.prescribedBy}</p>
                          </div>
                          <div>
                            <p className="text-xs text-slate-500 mb-1">{t.refillsLeft}</p>
                            <p className="font-bold text-blue-600 text-sm">{med.refills}</p>
                          </div>
                        </div>

                        <div className="mb-4">
                          <p className="text-sm text-slate-600">{med.instructions}</p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                          <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-3">
                            <p className="text-xs font-bold text-yellow-800 mb-1">{t.sideEffects}</p>
                            <p className="text-sm text-yellow-800">{med.sideEffects}</p>
                          </div>
                          <div className="bg-red-50 border border-red-200 rounded-xl p-3">
                            <p className="text-xs font-bold text-red-800 mb-1">{t.drugInteractions}</p>
                            <p className="text-sm text-red-800">{med.drugInteractions}</p>
                          </div>
                        </div>

                        <div className="flex flex-col sm:flex-row gap-2">
                          <button 
                            onClick={() => handleRefillFromActive(med.refillId)}
                            className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium text-sm transition-colors shadow-sm"
                          >
                            <RefreshCw className="w-4 h-4" /> {t.refillNow}
                          </button>
                          <button 
                            onClick={() => setActiveTab('reminders')}
                            className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-gray-50 border border-slate-200 hover:bg-slate-100 text-slate-700 rounded-lg font-medium text-sm transition-colors"
                          >
                            <Bell className="w-4 h-4" /> {t.setReminder}
                          </button>
                          <button 
                            onClick={() => handleDownloadPrescription(med.id)}
                            disabled={downloadingId === med.id}
                            className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-gray-50 border border-slate-200 hover:bg-slate-100 text-slate-700 rounded-lg font-medium text-sm transition-colors"
                          >
                            {downloadingId === med.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
                            {downloadingId === med.id ? t.downloading : t.download}
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'history' && (
                <div>
                  <h2 className="text-2xl font-bold text-slate-900 mb-6">{t.historyTab}</h2>
                  <div className="space-y-6">
                    {history.map((med, idx) => (
                      <div key={idx} className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
                        <div className="flex justify-between items-start mb-6">
                          <div>
                              <h3 className="text-lg font-bold text-slate-900">{med.name}</h3>
                              <div className="flex items-center gap-2 mt-1">
                                <p className="text-sm font-semibold text-gray-500">{med.details}</p>
                              </div>
                          </div>
                          <span className="px-3 py-1 bg-green-100 text-green-700 text-xs font-bold rounded-full">
                              {med.status}
                          </span>
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-6 pt-6 border-t border-slate-100">
                          <div>
                              <p className="text-xs text-slate-500 mb-1">{t.duration}</p>
                              <p className="font-semibold text-slate-900 text-sm">{med.duration}</p>
                          </div>
                          <div>
                              <p className="text-xs text-slate-500 mb-1">{t.endedOn}</p>
                              <p className="font-semibold text-slate-900 text-sm rtl:dir-ltr">{med.endedOn}</p>
                          </div>
                          <div>
                              <p className="text-xs text-slate-500 mb-1">{t.reason}</p>
                              <p className="font-semibold text-slate-900 text-sm">{med.reason}</p>
                          </div>
                          <div>
                              <p className="text-xs text-slate-500 mb-1">{t.prescribedBy}</p>
                              <p className="font-semibold text-slate-900 text-sm">{med.prescribedBy}</p>
                          </div>
                        </div>

                        <button 
                            onClick={() => handleDownloadPrescription(med.id)}
                            disabled={downloadingId === med.id}
                            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-gray-50 border border-slate-200 rounded-xl font-medium text-slate-700 hover:bg-slate-100 transition-colors text-sm"
                        >
                          {downloadingId === med.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
                          {downloadingId === med.id ? t.downloading : t.downloadPresc}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'refills' && (
                <div>
                  <h2 className="text-2xl font-bold text-slate-900 mb-6">{t.refillMeds}</h2>
                  <div className="space-y-6">
                    {refills.map((med, idx) => {
                      const status = refillStatus[med.id] || 'idle';
                      const isRequested = status === 'requested' || med.status === 'Requested';
                      
                      return (
                        <div key={idx} className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
                            <div className="flex justify-between items-start mb-6">
                              <div>
                                <h3 className="text-lg font-bold text-slate-900">{med.name}</h3>
                                <p className="text-sm text-slate-500 mt-1">{med.info}</p>
                              </div>
                              <span className={`px-3 py-1 rounded-full text-xs font-bold ${isRequested ? 'bg-blue-100 text-blue-700' : med.eligible ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                                {isRequested ? t.requestSent : med.status}
                              </span>
                            </div>

                            <div className="grid grid-cols-2 gap-6 pt-6 border-t border-slate-100 mb-6">
                              <div>
                                <p className="text-xs text-slate-500 mb-1">{t.lastRefill}</p>
                                <p className="font-semibold text-slate-900 text-sm rtl:dir-ltr">{med.last}</p>
                              </div>
                              <div>
                                <p className="text-xs text-slate-500 mb-1">{t.nextRefill}</p>
                                <p className="font-semibold text-slate-900 text-sm rtl:dir-ltr">{med.next}</p>
                              </div>
                            </div>

                            <button 
                              onClick={() => handleRefillRequest(med.id)}
                              disabled={!med.eligible || isRequested}
                              className={`w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-medium transition-colors shadow-sm text-sm ${
                                !isRequested && med.eligible 
                                  ? 'bg-blue-600 hover:bg-blue-700 text-white' 
                                  : 'bg-blue-50 text-blue-400 cursor-not-allowed border border-blue-100'
                              }`}
                            >
                              {status === 'requesting' ? (
                                <>
                                  <Loader2 className="w-4 h-4 animate-spin" />
                                  {t.processing}
                                </>
                              ) : isRequested ? (
                                <>
                                  <CheckCircle2 className="w-4 h-4" />
                                  {t.requestSent}
                                </>
                              ) : (
                                <>
                                  <Plus className="w-4 h-4" /> {t.requestRefill}
                                </>
                              )}
                            </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {activeTab === 'reminders' && (
                <div>
                  <h2 className="text-2xl font-bold text-slate-900 mb-6">{t.medReminders}</h2>
                  
                  <div className="bg-blue-50 border border-blue-100 rounded-xl p-6 mb-8">
                    <div className="flex items-start gap-4 mb-6">
                      <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center text-blue-600 border border-blue-200 mt-1 shadow-sm shrink-0">
                        <Smartphone className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="font-bold text-blue-900">{t.getReminders}</h3>
                        <p className="text-sm text-blue-700 mt-1">{t.remindersDesc}</p>
                      </div>
                    </div>
                    <button 
                      onClick={enableAllReminders}
                      className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium text-sm transition-colors shadow-sm"
                    >
                      {t.enableAll}
                    </button>
                  </div>

                  <div className="space-y-4">
                    {reminders.length > 0 ? reminders.map((med, idx) => (
                      <div key={idx} className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
                        <div className="flex justify-between items-center mb-4">
                          <h3 className="text-lg font-bold text-slate-900">{med.name}</h3>
                          <button 
                            onClick={() => toggleReminder(med.id)}
                            className={`relative inline-block w-12 h-6 transition duration-200 ease-in-out rounded-full cursor-pointer ${med.enabled ? 'bg-blue-600' : 'bg-gray-200'}`}
                          >
                            <span className={`absolute left-1 rtl:left-auto rtl:right-1 top-1 bg-white w-4 h-4 rounded-full transition-transform duration-200 ease-in-out transform ${med.enabled ? 'translate-x-6 rtl:-translate-x-6' : 'translate-x-0'}`}></span>
                          </button>
                        </div>
                        
                        <div className="flex items-center gap-4 text-sm text-slate-500 mb-4">
                          <div className="flex items-center gap-1.5">
                            <Clock className="w-4 h-4 text-slate-400" />
                            <span className="rtl:dir-ltr">{med.time}</span>
                          </div>
                          <span className="text-slate-300">|</span>
                          <span>{med.freq}</span>
                        </div>

                        <div className="bg-slate-50 rounded-xl p-3 border border-slate-100">
                          <p className="text-xs text-slate-500 mb-1">{t.notifMethod}</p>
                          <p className="font-semibold text-slate-900 text-sm">{med.method}</p>
                        </div>
                      </div>
                    )) : (
                        <div className="text-center py-12 text-slate-500 bg-white rounded-xl border border-slate-200">{t.noReminders}</div>
                    )}
                  </div>

                  <div className="mt-8 bg-yellow-50 border border-yellow-100 rounded-xl p-6">
                    <div className="flex items-start gap-4">
                      <AlertCircle className="w-5 h-5 text-yellow-600 mt-0.5 shrink-0" />
                      <div className="flex-1">
                        <h3 className="font-bold text-yellow-900">{t.followUpReminders}</h3>
                        <p className="text-sm text-yellow-800 mt-1 mb-4">{t.followUpDesc}</p>
                        <button onClick={() => onNavigate(View.USER_APPOINTMENTS)} className="px-4 py-2 bg-white border border-yellow-200 text-yellow-900 rounded-lg text-sm font-medium hover:bg-yellow-50 transition-colors shadow-sm">
                          {t.viewFollowUps}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
};

export default UserPrescriptions;