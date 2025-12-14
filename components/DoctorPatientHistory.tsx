
import React, { useState, useEffect } from 'react';
import Sidebar from './Sidebar';
import TopBar from './TopBar';
import { View } from '../types';
import { Search, FileText, User, Calendar, Clock, ChevronRight, X, Activity, Pill, AlertCircle, Loader2 } from 'lucide-react';
import { api } from '../services/api';

interface Props {
  onNavigate: (view: View) => void;
}

const DoctorPatientHistory: React.FC<Props> = ({ onNavigate }) => {
  const [lang, setLang] = useState<'en' | 'ar'>(() => 
    (localStorage.getItem('medsync_lang') as 'en' | 'ar') || 'en'
  );
  
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPatient, setSelectedPatient] = useState<any | null>(null);
  const [patients, setPatients] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const handleLangChange = () => {
      setLang((localStorage.getItem('medsync_lang') as 'en' | 'ar') || 'en');
    };
    window.addEventListener('languageChange', handleLangChange);
    return () => window.removeEventListener('languageChange', handleLangChange);
  }, []);

  useEffect(() => {
    const fetchPatients = async () => {
      setLoading(true);
      try {
        const data: any = await api.doctor.getPatients();
        setPatients(data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchPatients();
  }, []);

  const t = {
    en: {
      title: 'Patient History',
      subtitle: 'View and manage patient medical records and history',
      search: 'Search by patient name...',
      patientList: 'Patient List',
      noPatients: 'No patients found matching your search.',
      age: 'Age',
      lastVisit: 'Last Visit',
      conditions: 'Medical Conditions',
      medications: 'Current Medications',
      viewRecord: 'View Record',
      medicalHistory: 'Medical History',
      allergies: 'Allergies',
      bloodType: 'Blood Type',
      visits: 'Visit History',
      notes: 'Doctor Notes',
      close: 'Close',
      yrs: 'yrs',
      none: 'None',
      reason: 'Reason',
      noVisits: 'No visit history recorded.'
    },
    ar: {
      title: 'سجل المرضى',
      subtitle: 'عرض وإدارة السجلات الطبية والتاريخ المرضي',
      search: 'ابحث عن اسم المريض...',
      patientList: 'قائمة المرضى',
      noPatients: 'لم يتم العثور على مرضى مطابقين للبحث.',
      age: 'العمر',
      lastVisit: 'آخر زيارة',
      conditions: 'الحالات الطبية',
      medications: 'الأدوية الحالية',
      viewRecord: 'عرض السجل',
      medicalHistory: 'التاريخ الطبي',
      allergies: 'الحساسية',
      bloodType: 'فصيلة الدم',
      visits: 'سجل الزيارات',
      notes: 'ملاحظات الطبيب',
      close: 'إغلاق',
      yrs: 'سنة',
      none: 'لا يوجد',
      reason: 'السبب',
      noVisits: 'لا يوجد سجل زيارات مسجل.'
    }
  }[lang];

  const handleViewVisitDetails = (visit: any) => {
      alert(lang === 'en' ? `Viewing details for visit on ${visit.date}` : `جاري عرض تفاصيل زيارة ${visit.date}`);
  };

  const filteredPatients = patients.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="flex bg-gray-50 min-h-screen" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      <Sidebar userType="doctor" onNavigate={onNavigate} currentView={View.DOCTOR_PATIENT_HISTORY} />
      <div className="flex-1 md:ml-64 md:rtl:mr-64 md:rtl:ml-0 transition-all">
        <TopBar userType="doctor" onNavigate={onNavigate} />
        
        <main className="p-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-slate-900">{t.title}</h1>
            <p className="text-slate-500 mt-2">{t.subtitle}</p>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm mb-6">
            <div className="relative">
              <Search className="w-5 h-5 text-slate-400 absolute start-3 top-1/2 -translate-y-1/2" />
              <input 
                type="text" 
                placeholder={t.search}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full ps-10 pe-4 py-3 bg-gray-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
              />
            </div>
          </div>

          {loading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="w-10 h-10 animate-spin text-blue-600" />
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {filteredPatients.length > 0 ? (
                filteredPatients.map((patient) => (
                  <div key={patient.id} className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden hover:shadow-md transition-all">
                    <div className="p-6 flex flex-col md:flex-row items-center gap-6">
                      <img 
                        src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${patient.seed}`} 
                        alt={patient.name} 
                        className="w-16 h-16 rounded-full bg-slate-100 border border-slate-200"
                      />
                      <div className="flex-1 text-center md:text-start rtl:md:text-right">
                        <h3 className="text-xl font-bold text-slate-900">{patient.name}</h3>
                        <p className="text-slate-500 text-sm mt-1">
                          {t.age}: {patient.age} {t.yrs} • {t.bloodType}: <span className="font-semibold text-slate-700 rtl:dir-ltr">{patient.bloodType}</span>
                        </p>
                        <div className="flex flex-wrap gap-2 mt-3 justify-center md:justify-start">
                          {patient.conditions && patient.conditions.map((c: string, idx: number) => (
                            <span key={idx} className="px-2.5 py-0.5 bg-red-50 text-red-700 text-xs font-medium rounded-full border border-red-100">
                              {c}
                            </span>
                          ))}
                        </div>
                      </div>
                      
                      <div className="flex flex-col items-end gap-3 w-full md:w-auto">
                        <div className="text-sm text-slate-500 flex items-center gap-1">
                          <Calendar className="w-4 h-4" /> {t.lastVisit}: <span className="font-medium text-slate-900 rtl:dir-ltr">{patient.lastVisit}</span>
                        </div>
                        <button 
                          onClick={() => setSelectedPatient(patient)}
                          className="w-full md:w-auto px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-xl transition-colors flex items-center justify-center gap-2"
                        >
                          <FileText className="w-4 h-4" /> {t.viewRecord}
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-12 bg-white rounded-xl border border-slate-200 text-slate-500">
                  {t.noPatients}
                </div>
              )}
            </div>
          )}

          {/* Patient Details Modal */}
          {selectedPatient && (
            <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in duration-200">
              <div className="bg-white rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto shadow-2xl">
                <div className="sticky top-0 bg-white border-b border-slate-100 p-6 flex justify-between items-center z-10">
                  <h2 className="text-2xl font-bold text-slate-900">{t.medicalHistory}</h2>
                  <button 
                    onClick={() => setSelectedPatient(null)}
                    className="p-2 hover:bg-slate-100 rounded-full transition-colors"
                  >
                    <X className="w-6 h-6 text-slate-500" />
                  </button>
                </div>
                
                <div className="p-8">
                  <div className="flex items-start gap-6 mb-8">
                    <img 
                      src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${selectedPatient.seed}`} 
                      alt={selectedPatient.name} 
                      className="w-24 h-24 rounded-full bg-slate-100 border-4 border-white shadow-sm"
                    />
                    <div>
                      <h3 className="text-2xl font-bold text-slate-900">{selectedPatient.name}</h3>
                      <div className="flex flex-wrap gap-4 mt-2 text-sm text-slate-600">
                        <span className="flex items-center gap-1"><User className="w-4 h-4" /> {selectedPatient.age} {t.yrs}</span>
                        <span className="flex items-center gap-1"><Activity className="w-4 h-4" /> {selectedPatient.bloodType}</span>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                    <div className="bg-red-50 border border-red-100 rounded-xl p-6">
                      <h4 className="font-bold text-red-900 mb-4 flex items-center gap-2">
                        <Activity className="w-5 h-5" /> {t.conditions}
                      </h4>
                      <div className="space-y-2">
                        {selectedPatient.conditions && selectedPatient.conditions.length > 0 ? (
                          selectedPatient.conditions.map((c: string, idx: number) => (
                            <div key={idx} className="flex items-center gap-2 text-red-800 bg-white/50 p-2 rounded-lg">
                              <span className="w-1.5 h-1.5 bg-red-500 rounded-full"></span> {c}
                            </div>
                          ))
                        ) : (
                          <p className="text-sm text-red-700">{t.none}</p>
                        )}
                      </div>
                    </div>

                    <div className="bg-blue-50 border border-blue-100 rounded-xl p-6">
                      <h4 className="font-bold text-blue-900 mb-4 flex items-center gap-2">
                        <Pill className="w-5 h-5" /> {t.medications}
                      </h4>
                      <div className="space-y-2">
                        {selectedPatient.medications && selectedPatient.medications.length > 0 ? (
                          selectedPatient.medications.map((m: string, idx: number) => (
                            <div key={idx} className="flex items-center gap-2 text-blue-800 bg-white/50 p-2 rounded-lg">
                              <span className="w-1.5 h-1.5 bg-blue-500 rounded-full"></span> {m}
                            </div>
                          ))
                        ) : (
                          <p className="text-sm text-blue-700">{t.none}</p>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="mb-8">
                    <h4 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
                      <AlertCircle className="w-5 h-5 text-orange-500" /> {t.allergies}
                    </h4>
                    <div className="bg-orange-50 border border-orange-100 rounded-xl p-4 text-orange-800 text-sm">
                      {selectedPatient.allergies || (lang === 'en' ? 'No known allergies' : 'لا توجد حساسية معروفة')}
                    </div>
                  </div>

                  <div>
                    <h4 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
                      <Clock className="w-5 h-5 text-slate-500" /> {t.visits}
                    </h4>
                    <div className="border border-slate-200 rounded-xl overflow-hidden">
                      {selectedPatient.visitHistory && selectedPatient.visitHistory.length > 0 ? (
                        selectedPatient.visitHistory.map((visit: any, i: number) => (
                          <div key={i} className={`p-4 flex items-center justify-between ${i !== selectedPatient.visitHistory.length - 1 ? 'border-b border-slate-100' : ''}`}>
                            <div>
                              <p className="font-semibold text-slate-900 rtl:dir-ltr">{visit.date}</p>
                              <p className="text-sm text-slate-500 mt-0.5">{t.reason}: {visit.reason}</p>
                            </div>
                            <button 
                              onClick={() => handleViewVisitDetails(visit)}
                              className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                            >
                              {t.viewRecord}
                            </button>
                          </div>
                        ))
                      ) : (
                        <div className="p-4 text-center text-slate-500">{t.noVisits}</div>
                      )}
                    </div>
                  </div>
                </div>
                
                <div className="p-6 border-t border-slate-100 flex justify-end">
                  <button 
                    onClick={() => setSelectedPatient(null)}
                    className="px-6 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium rounded-xl transition-colors"
                  >
                    {t.close}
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

export default DoctorPatientHistory;