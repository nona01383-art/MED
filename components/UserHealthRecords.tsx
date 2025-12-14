
import React, { useState, useEffect, useRef } from 'react';
import Sidebar from './Sidebar';
import TopBar from './TopBar';
import { View } from '../types';
import { Shield, Pill, Syringe, FileText, Download, Share2, Eye, Upload, Calendar, Search, TrendingDown, TrendingUp, Loader2, CheckCircle2, Check } from 'lucide-react';
import { api } from '../services/api';

interface Props {
  onNavigate: (view: View) => void;
}

const UserHealthRecords: React.FC<Props> = ({ onNavigate }) => {
  const [activeTab, setActiveTab] = useState('Overview');
  const [searchTerm, setSearchTerm] = useState('');
  const [lang, setLang] = useState<'en' | 'ar'>(() => 
    (localStorage.getItem('medsync_lang') as 'en' | 'ar') || 'en'
  );

  const [documents, setDocuments] = useState<any[]>([]);
  const [medicalRecords, setMedicalRecords] = useState<any[]>([]);
  const [labResults, setLabResults] = useState<any[]>([]);
  const [medications, setMedications] = useState<any[]>([]);
  const [immunizations, setImmunizations] = useState<any[]>([]);
  const [historyEvents, setHistoryEvents] = useState<any[]>([]);
  const [vitals, setVitals] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  
  // Interaction States
  const [actionStatus, setActionStatus] = useState<{[key: string]: 'loading' | 'success' | null}>({});
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleLangChange = () => {
      setLang((localStorage.getItem('medsync_lang') as 'en' | 'ar') || 'en');
    };
    window.addEventListener('languageChange', handleLangChange);
    
    fetchHealthData();

    return () => window.removeEventListener('languageChange', handleLangChange);
  }, []);

  const fetchHealthData = async () => {
    setLoading(true);
    try {
      const data: any = await api.user.getHealthRecords();
      const vitalsData = await api.user.getVitals();
      const historyData = await api.user.getHealthHistoryEvents();
      
      setDocuments(data.documents);
      setMedicalRecords(data.records);
      setLabResults(data.labResults || []);
      setMedications(data.medications || []);
      setImmunizations(data.immunizations || []);
      setVitals(vitalsData);
      setHistoryEvents(historyData || []);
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

  const handleAction = (id: string | number, type: string) => {
    const key = `${id}-${type}`;
    setActionStatus(prev => ({ ...prev, [key]: 'loading' }));
    
    setTimeout(() => {
      if (type === 'download') {
        const doc = documents.find(d => d.id === id) || labResults.find(l => l.id === id) || medicalRecords.find(r => r.id === id);
        const name = doc?.name || `record-${id}.txt`;
        const content = `Medical Record ID: ${id}\nDate: ${new Date().toDateString()}\nType: ${type}\n\nThis is the content for ${name}.`;
        downloadFile(name, content);
      }
      setActionStatus(prev => ({ ...prev, [key]: 'success' }));
      setTimeout(() => {
        setActionStatus(prev => ({ ...prev, [key]: null }));
      }, 2000);
    }, 1500);
  };

  const triggerUpload = () => {
    fileInputRef.current?.click();
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Logic: Read file to simulate storing it
      const reader = new FileReader();
      reader.onloadend = async () => {
          // Dynamic Type Detection
          const ext = file.name.split('.').pop()?.toLowerCase();
          let type = 'Document';
          if (ext === 'pdf') type = 'Lab Report';
          else if (['jpg', 'jpeg', 'png'].includes(ext || '')) type = 'Imaging';
          else if (['doc', 'docx'].includes(ext || '')) type = 'Prescription';

          const newDoc = {
            id: Date.now(),
            name: file.name,
            date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
            size: `${(file.size / (1024 * 1024)).toFixed(2)} MB`,
            type: type
          };
          
          try {
              await api.user.uploadDocument(newDoc);
              // Refresh documents list
              const data: any = await api.user.getHealthRecords();
              setDocuments(data.documents);
              alert(lang === 'en' ? 'Document uploaded successfully!' : 'تم رفع المستند بنجاح!');
          } catch (err) {
              console.error("Upload failed", err);
              alert("Failed to upload document");
          }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleItemClick = (item: any, type: string) => {
    alert(lang === 'en' 
        ? `${type}: ${item.name}\nDetails: ${item.dosage || item.status}` 
        : `${type}: ${item.name}\nالتفاصيل: ${item.dosage || item.status}`);
  };

  const t = {
    en: {
      title: 'Electronic Medical Records (EMR)',
      subtitle: 'Complete health history, lab results, and medical documents',
      recordsSecured: 'Records Secured',
      age: 'Age',
      yrs: 'yrs',
      bloodType: 'Blood Type',
      height: 'Height',
      weight: 'Weight',
      bmi: 'BMI',
      allergies: 'Allergies',
      alerts: 'Alert(s)',
      medConditions: 'Medical Conditions',
      overview: 'Overview',
      medRecords: 'Medical Records',
      labResults: 'Lab Results',
      documents: 'Documents',
      history: 'History',
      activeMeds: 'Active Medications',
      immunizations: 'Immunizations',
      daily: 'daily',
      twiceDaily: 'Twice daily',
      onceDaily: 'Once daily',
      upToDate: 'Up to date',
      last: 'Last',
      by: 'by',
      download: 'Download',
      downloading: 'Downloading...',
      downloaded: 'Downloaded',
      share: 'Share',
      sharing: 'Sharing...',
      shared: 'Shared',
      view: 'View',
      viewing: 'Opening...',
      normal: 'Normal',
      high: 'High',
      normalRange: 'Normal Range',
      uploadTitle: 'Upload Medical Documents',
      uploadDesc: 'Click to select files (PDF, JPG, PNG)',
      viewResults: 'View Results',
      penicillin: 'Penicillin',
      peanuts: 'Peanuts',
      hypertension: 'Hypertension',
      diabetes: 'Type 2 Diabetes',
      dose3: 'Dose 3',
      searchDocs: 'Search documents...',
      searchRecs: 'Search records...'
    },
    ar: {
      title: 'السجلات الطبية الإلكترونية',
      subtitle: 'التاريخ الصحي الكامل، نتائج المختبر، والمستندات الطبية',
      recordsSecured: 'سجلات مؤمنة',
      age: 'العمر',
      yrs: 'سنة',
      bloodType: 'فصيلة الدم',
      height: 'الطول',
      weight: 'الوزن',
      bmi: 'مؤشر كتلة الجسم',
      allergies: 'الحساسية',
      alerts: 'تنبيه(ات)',
      medConditions: 'الحالات الطبية',
      overview: 'نظرة عامة',
      medRecords: 'السجلات الطبية',
      labResults: 'نتائج المختبر',
      documents: 'المستندات',
      history: 'السجل',
      activeMeds: 'الأدوية النشطة',
      immunizations: 'التطعيمات',
      daily: 'يومياً',
      twiceDaily: 'مرتين يومياً',
      onceDaily: 'مرة يومياً',
      upToDate: 'محدث',
      last: 'آخر',
      by: 'بواسطة',
      download: 'تنزيل',
      downloading: 'جاري التنزيل...',
      downloaded: 'تم التنزيل',
      share: 'مشاركة',
      sharing: 'جاري المشاركة...',
      shared: 'تمت المشاركة',
      view: 'عرض',
      viewing: 'جاري الفتح...',
      normal: 'طبيعي',
      high: 'مرتفع',
      normalRange: 'المعدل الطبيعي',
      uploadTitle: 'رفع المستندات الطبية',
      uploadDesc: 'انقر لاختيار الملفات (PDF, JPG, PNG)',
      viewResults: 'عرض النتائج',
      penicillin: 'بنسلين',
      peanuts: 'فول سوداني',
      hypertension: 'ارتفاع ضغط الدم',
      diabetes: 'السكري النوع 2',
      dose3: 'الجرعة 3',
      searchDocs: 'البحث في المستندات...',
      searchRecs: 'البحث في السجلات...'
    }
  }[lang];

  const filteredDocuments = documents.filter((doc: any) => 
    doc.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    doc.type.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredRecords = medicalRecords.filter((rec: any) => 
    rec.type.toLowerCase().includes(searchTerm.toLowerCase()) || 
    rec.doctor.toLowerCase().includes(searchTerm.toLowerCase()) ||
    rec.note.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="flex bg-gray-50 min-h-screen" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      <Sidebar userType="user" onNavigate={onNavigate} currentView={View.USER_HEALTH_RECORDS} />
      <div className="flex-1 md:ml-64 md:rtl:mr-64 md:rtl:ml-0 transition-all">
        <TopBar userType="user" onNavigate={onNavigate} />
        
        <main className="p-8">
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-slate-900">{t.title}</h1>
            <p className="text-lg text-slate-500 mt-2">{t.subtitle}</p>
          </div>

          {loading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="w-10 h-10 animate-spin text-blue-600" />
            </div>
          ) : (
            <>
              {/* Patient Card */}
              <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl border border-blue-100 shadow-sm p-6 mb-8">
                 <div className="flex flex-col md:flex-row justify-between items-start mb-6">
                    <div>
                       <h2 className="text-2xl font-bold text-slate-900">{vitals?.name || 'User'}</h2>
                       <p className="text-slate-500">Patient ID: {vitals?.id || 'MED-XXXX'}</p>
                    </div>
                    <div className="flex items-center gap-2 px-3 py-1 bg-green-100 text-green-700 rounded-full border border-green-200 mt-2 md:mt-0">
                       <Shield className="w-4 h-4" />
                       <span className="text-sm font-semibold">{t.recordsSecured}</span>
                    </div>
                 </div>

                 <div className="grid grid-cols-2 md:grid-cols-6 gap-y-4 gap-x-8 mb-6">
                    <div>
                       <p className="text-xs text-slate-500 mb-1">{t.age}</p>
                       <p className="font-bold text-slate-900 rtl:dir-ltr">{vitals?.age} <span className="text-sm font-normal text-slate-500">{t.yrs}</span></p>
                    </div>
                    <div>
                       <p className="text-xs text-slate-500 mb-1">{t.bloodType}</p>
                       <p className="font-bold text-slate-900 rtl:dir-ltr">{vitals?.bloodType}</p>
                    </div>
                    <div>
                       <p className="text-xs text-slate-500 mb-1">{t.height}</p>
                       <p className="font-bold text-slate-900 rtl:dir-ltr">{vitals?.height}</p>
                    </div>
                    <div>
                       <p className="text-xs text-slate-500 mb-1">{t.weight}</p>
                       <p className="font-bold text-slate-900 rtl:dir-ltr">{vitals?.weight}</p>
                    </div>
                    <div>
                       <p className="text-xs text-slate-500 mb-1">{t.bmi}</p>
                       <p className="font-bold text-green-600 rtl:dir-ltr">{vitals?.bmi}</p>
                    </div>
                    <div>
                       <p className="text-xs text-slate-500 mb-1">{t.allergies}</p>
                       <p className="font-bold text-red-600 rtl:dir-ltr">{vitals?.allergies} {t.alerts}</p>
                    </div>
                 </div>

                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6 border-t border-blue-200/50">
                    <div>
                       <p className="text-sm font-semibold text-slate-900 mb-2">{t.allergies}</p>
                       <div className="flex flex-wrap gap-2">
                          {vitals?.allergyList?.map((item: string, idx: number) => (
                             <span key={idx} className="px-3 py-1 bg-red-100 text-red-700 rounded-full text-xs font-medium cursor-default hover:bg-red-200 transition-colors">{item}</span>
                          ))}
                       </div>
                    </div>
                    <div>
                       <p className="text-sm font-semibold text-slate-900 mb-2">{t.medConditions}</p>
                       <div className="flex flex-wrap gap-2">
                          {vitals?.conditions?.map((item: string, idx: number) => (
                             <span key={idx} className="px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full text-xs font-medium cursor-default hover:bg-yellow-200 transition-colors">{item}</span>
                          ))}
                       </div>
                    </div>
                 </div>
              </div>

              {/* Tabs */}
              <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-4 mb-8">
                 {[
                   { id: 'Overview', label: t.overview },
                   { id: 'Medical Records', label: t.medRecords },
                   { id: 'Lab Results', label: t.labResults },
                   { id: 'Documents', label: t.documents },
                   { id: 'History', label: t.history }
                 ].map((tab) => (
                    <button 
                      key={tab.id}
                      onClick={() => { setActiveTab(tab.id); setSearchTerm(''); }}
                      className={`px-4 py-2 text-sm font-medium rounded-xl transition-colors ${activeTab === tab.id ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'}`}
                    >
                      {tab.label}
                    </button>
                 ))}
              </div>

              {activeTab === 'Overview' && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                   {/* Active Medications */}
                   <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
                      <div className="flex items-center justify-between mb-6">
                         <div className="flex items-center gap-2">
                            <Pill className="w-6 h-6 text-blue-500" />
                            <h3 className="text-xl font-semibold text-slate-900 tracking-tight">{t.activeMeds}</h3>
                         </div>
                         <button onClick={() => onNavigate(View.USER_PRESCRIPTIONS)} className="text-sm text-blue-600 hover:text-blue-700 font-medium">
                            {t.view}
                         </button>
                      </div>

                      <div className="space-y-3">
                         {medications.map((med, idx) => (
                            <div 
                                key={idx} 
                                onClick={() => handleItemClick(med, t.activeMeds)}
                                className="bg-slate-50 rounded-xl p-4 border border-slate-100 cursor-pointer hover:bg-slate-100 transition-colors hover:shadow-sm"
                            >
                                <p className="font-semibold text-slate-900">{med.name}</p>
                                <p className="text-xs text-slate-500 mt-1 rtl:dir-ltr">{med.dosage} • {med.freq}</p>
                            </div>
                         ))}
                      </div>
                   </div>

                   {/* Immunizations */}
                   <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
                      <div className="flex items-center gap-2 mb-6">
                         <Syringe className="w-6 h-6 text-green-500" />
                         <h3 className="text-xl font-semibold text-slate-900 tracking-tight">{t.immunizations}</h3>
                      </div>

                      <div className="space-y-3">
                         {immunizations.map((imm, idx) => (
                            <div 
                                key={idx} 
                                onClick={() => handleItemClick(imm, t.immunizations)}
                                className="bg-slate-50 rounded-xl p-4 border border-slate-100 cursor-pointer hover:bg-slate-100 transition-colors hover:shadow-sm"
                            >
                                <p className="font-semibold text-slate-900">{imm.name}</p>
                                <p className="text-xs text-slate-500 mt-1 rtl:dir-ltr">{imm.status} • {t.last}: {imm.date}</p>
                            </div>
                         ))}
                      </div>
                   </div>
                </div>
              )}

              {activeTab === 'Medical Records' && (
                 <div className="space-y-4">
                    <div className="relative mb-6">
                       <Search className="w-5 h-5 text-slate-400 absolute left-3 rtl:right-3 rtl:left-auto top-3.5" />
                       <input 
                          type="text" 
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                          placeholder={t.searchRecs} 
                          className="w-full pl-10 rtl:pr-10 rtl:pl-4 pr-4 py-3 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all" 
                       />
                    </div>

                    {filteredRecords.length > 0 ? filteredRecords.map((record: any, idx: number) => (
                       <div key={idx} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow cursor-pointer" onClick={() => handleItemClick(record, 'Record')}>
                          <div className="flex flex-col md:flex-row justify-between items-start mb-4">
                             <div>
                                <div className="flex items-center gap-2 mb-1">
                                   <p className="text-xs font-semibold text-blue-600 rtl:dir-ltr">{record.date}</p>
                                </div>
                                <h3 className="text-lg font-bold text-slate-900">{record.type}</h3>
                                <p className="text-sm text-slate-500">{t.by} {record.doctor}</p>
                             </div>
                             <button 
                                onClick={(e) => { e.stopPropagation(); handleAction(record.id, 'view'); }}
                                disabled={actionStatus[`${record.id}-view`] === 'loading'}
                                className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                             >
                                {actionStatus[`${record.id}-view`] === 'loading' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Eye className="w-4 h-4" />}
                             </button>
                          </div>
                          <p className="text-slate-600 text-sm mb-4">{record.note}</p>
                          <div className="flex gap-2">
                             <button 
                                onClick={(e) => { e.stopPropagation(); handleAction(record.id, 'download'); }}
                                disabled={actionStatus[`${record.id}-download`] === 'loading'}
                                className={`flex items-center gap-2 px-4 py-2 border rounded-lg text-sm font-medium transition-colors ${actionStatus[`${record.id}-download`] === 'success' ? 'bg-green-50 border-green-200 text-green-700' : 'bg-gray-50 border-slate-200 text-slate-700 hover:bg-slate-100'}`}
                             >
                                {actionStatus[`${record.id}-download`] === 'loading' ? <Loader2 className="w-4 h-4 animate-spin" /> : actionStatus[`${record.id}-download`] === 'success' ? <Check className="w-4 h-4" /> : <Download className="w-4 h-4" />}
                                {actionStatus[`${record.id}-download`] === 'loading' ? t.downloading : actionStatus[`${record.id}-download`] === 'success' ? t.downloaded : t.download}
                             </button>
                             <button 
                                onClick={(e) => { e.stopPropagation(); handleAction(record.id, 'share'); }}
                                disabled={actionStatus[`${record.id}-share`] === 'loading'}
                                className={`flex items-center gap-2 px-4 py-2 border rounded-lg text-sm font-medium transition-colors ${actionStatus[`${record.id}-share`] === 'success' ? 'bg-blue-50 border-blue-200 text-blue-700' : 'bg-gray-50 border-slate-200 text-slate-700 hover:bg-slate-100'}`}
                             >
                                {actionStatus[`${record.id}-share`] === 'loading' ? <Loader2 className="w-4 h-4 animate-spin" /> : actionStatus[`${record.id}-share`] === 'success' ? <Check className="w-4 h-4" /> : <Share2 className="w-4 h-4" />}
                                {actionStatus[`${record.id}-share`] === 'loading' ? t.sharing : actionStatus[`${record.id}-share`] === 'success' ? t.shared : t.share}
                             </button>
                          </div>
                       </div>
                    )) : (
                       <div className="text-center py-12 text-slate-500">No records found.</div>
                    )}
                 </div>
              )}

              {activeTab === 'Lab Results' && (
                 <div className="space-y-4">
                    {labResults.length > 0 ? labResults.map((result: any) => (
                      <div key={result.id} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
                         <div className="flex justify-between items-start mb-4">
                            <div>
                               <h3 className="text-lg font-bold text-slate-900">{result.name}</h3>
                               <p className="text-sm text-slate-500 mt-1 rtl:dir-ltr">{result.date} • {result.lab}</p>
                            </div>
                            <span className={`px-3 py-1 text-xs font-bold rounded-full ${result.status === 'Normal' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{result.status === 'Normal' ? t.normal : t.high}</span>
                         </div>
                         
                         <div className="space-y-4">
                            {result.details.map((detail: any, idx: number) => (
                              <div key={idx} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-100 hover:bg-slate-100 transition-colors cursor-default">
                                 <div>
                                    <p className="font-semibold text-slate-900">{detail.label}</p>
                                    <p className="text-xs text-slate-500 rtl:dir-ltr">{t.normalRange}: {detail.range}</p>
                                 </div>
                                 <div className="text-right rtl:text-left flex items-center gap-2">
                                    {detail.status === 'High' ? <TrendingUp className="w-4 h-4 text-red-600" /> : <CheckCircle2 className="w-4 h-4 text-green-600" />}
                                    <span className={`font-bold rtl:dir-ltr ${detail.status === 'High' ? 'text-red-600' : 'text-green-600'}`}>{detail.value}</span>
                                 </div>
                              </div>
                            ))}
                         </div>
                         
                         <div className="flex gap-4 mt-6">
                            <button 
                                onClick={() => handleAction(result.id, 'download')}
                                disabled={actionStatus[`${result.id}-download`] === 'loading'}
                                className={`flex-1 py-2.5 border rounded-xl font-medium transition-colors flex items-center justify-center gap-2 ${actionStatus[`${result.id}-download`] === 'success' ? 'bg-green-50 border-green-200 text-green-700' : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'}`}
                            >
                               {actionStatus[`${result.id}-download`] === 'loading' ? <Loader2 className="w-4 h-4 animate-spin" /> : actionStatus[`${result.id}-download`] === 'success' ? <Check className="w-4 h-4" /> : <Download className="w-4 h-4" />}
                               {actionStatus[`${result.id}-download`] === 'loading' ? t.downloading : actionStatus[`${result.id}-download`] === 'success' ? t.downloaded : t.download}
                            </button>
                            <button 
                                onClick={() => handleAction(result.id, 'share')}
                                disabled={actionStatus[`${result.id}-share`] === 'loading'}
                                className={`flex-1 py-2.5 border rounded-xl font-medium transition-colors flex items-center justify-center gap-2 ${actionStatus[`${result.id}-share`] === 'success' ? 'bg-blue-50 border-blue-200 text-blue-700' : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'}`}
                            >
                               {actionStatus[`${result.id}-share`] === 'loading' ? <Loader2 className="w-4 h-4 animate-spin" /> : actionStatus[`${result.id}-share`] === 'success' ? <Check className="w-4 h-4" /> : <Share2 className="w-4 h-4" />}
                               {actionStatus[`${result.id}-share`] === 'loading' ? t.sharing : actionStatus[`${result.id}-share`] === 'success' ? t.shared : t.share}
                            </button>
                         </div>
                      </div>
                    )) : (
                      <div className="text-center py-12 text-slate-500">No lab results found.</div>
                    )}
                 </div>
              )}

              {activeTab === 'Documents' && (
                <div>
                   {/* Search Documents */}
                   <div className="relative mb-6">
                       <Search className="w-5 h-5 text-slate-400 absolute left-3 rtl:right-3 rtl:left-auto top-3.5" />
                       <input 
                          type="text" 
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                          placeholder={t.searchDocs} 
                          className="w-full pl-10 rtl:pr-10 rtl:pl-4 pr-4 py-3 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all" 
                       />
                   </div>

                   {/* Upload Area */}
                   <div 
                     onClick={triggerUpload}
                     className="border-2 border-dashed border-slate-200 rounded-xl p-8 text-center hover:bg-slate-50 transition-colors cursor-pointer mb-8 group"
                   >
                      <input 
                        type="file" 
                        ref={fileInputRef}
                        className="hidden" 
                        onChange={handleFileUpload} 
                        accept=".pdf,.jpg,.png,.txt,.doc,.docx"
                      />
                      <div className="w-12 h-12 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-blue-100 transition-colors">
                         <Upload className="w-6 h-6 text-blue-500" />
                      </div>
                      <h3 className="font-semibold text-slate-900 mb-1">{t.uploadTitle}</h3>
                      <p className="text-sm text-slate-500">{t.uploadDesc}</p>
                   </div>

                   {/* Documents List */}
                   <div className="space-y-4">
                      {filteredDocuments.length > 0 ? filteredDocuments.map((doc: any) => (
                         <div key={doc.id} className="bg-white p-4 rounded-xl border border-slate-200 flex items-center justify-between hover:shadow-md transition-shadow animate-in fade-in slide-in-from-top-2 duration-300">
                            <div className="flex items-center gap-4">
                               <div className="w-12 h-12 bg-blue-50/50 rounded-lg flex items-center justify-center text-blue-600">
                                  <FileText className="w-6 h-6" />
                               </div>
                               <div>
                                  <h4 className="font-semibold text-slate-900">{doc.name}</h4>
                                  <p className="text-xs text-slate-500 mt-1 rtl:dir-ltr">{doc.date} • {doc.size} • {doc.type}</p>
                               </div>
                            </div>
                            <div className="flex gap-2">
                               <button 
                                onClick={() => handleAction(doc.id, 'view')}
                                className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                title={t.view}
                               >
                                  {actionStatus[`${doc.id}-view`] === 'loading' ? <Loader2 className="w-5 h-5 animate-spin" /> : <Eye className="w-5 h-5" />}
                               </button>
                               <button 
                                onClick={() => handleAction(doc.id, 'download')}
                                className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                title={t.download}
                               >
                                  {actionStatus[`${doc.id}-download`] === 'loading' ? <Loader2 className="w-5 h-5 animate-spin" /> : actionStatus[`${doc.id}-download`] === 'success' ? <Check className="w-5 h-5 text-green-600" /> : <Download className="w-5 h-5" />}
                               </button>
                            </div>
                         </div>
                      )) : (
                         <div className="text-center py-12 text-slate-500">No documents found.</div>
                      )}
                   </div>
                </div>
              )}

              {activeTab === 'History' && (
                 <div className="space-y-4">
                    {historyEvents.length > 0 ? historyEvents.map((event, idx) => (
                       <div key={idx} className="bg-white p-4 rounded-xl border border-slate-200 flex items-center gap-4 hover:shadow-sm transition-shadow cursor-default hover:bg-slate-50">
                          <div className="w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center text-slate-500">
                             <Calendar className="w-5 h-5" />
                          </div>
                          <div>
                             <p className="text-sm font-semibold text-slate-900 flex items-center gap-2">{event.title}</p>
                          </div>
                          <div className="ml-auto rtl:ml-0 rtl:mr-auto text-xs text-slate-500 font-medium rtl:dir-ltr">{event.date}</div>
                       </div>
                    )) : (
                        <div className="text-center py-12 text-slate-500">No history found.</div>
                    )}
                 </div>
              )}
            </>
          )}

        </main>
      </div>
    </div>
  );
};

export default UserHealthRecords;
