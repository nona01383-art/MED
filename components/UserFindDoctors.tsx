
import React, { useState, useEffect } from 'react';
import Sidebar from './Sidebar';
import TopBar from './TopBar';
import { View } from '../types';
import { Search, ChevronRight, Stethoscope, Shield, Star, Clock, MapPin, X, Loader2 } from 'lucide-react';
import { api } from '../services/api';

interface Props {
  onNavigate: (view: View) => void;
}

const UserFindDoctors: React.FC<Props> = ({ onNavigate }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSymptom, setSelectedSymptom] = useState<string | null>(null);
  const [doctorsList, setDoctorsList] = useState<any[]>([]);
  const [symptomsList, setSymptomsList] = useState<string[]>([]);
  const [showDiagnosis, setShowDiagnosis] = useState(true);
  const [loading, setLoading] = useState(true);
  
  const [lang, setLang] = useState<'en' | 'ar'>(() => 
    (localStorage.getItem('medsync_lang') as 'en' | 'ar') || 'en'
  );

  useEffect(() => {
    const handleLangChange = () => {
      setLang((localStorage.getItem('medsync_lang') as 'en' | 'ar') || 'en');
    };
    window.addEventListener('languageChange', handleLangChange);
    
    loadData();

    return () => window.removeEventListener('languageChange', handleLangChange);
  }, [lang]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [doctorsData, symptomsData] = await Promise.all([
          api.user.getDoctors(),
          api.user.getSymptoms()
      ]);
      setDoctorsList(doctorsData as any[]);
      setSymptomsList(symptomsData[lang] || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const t = {
    en: {
      title: 'Find Your Doctor',
      subtitle: 'Smart diagnosis to find the right healthcare specialist',
      smartDiag: 'Smart Initial Diagnosis',
      diagDesc: "Tell us your symptoms and we'll suggest the right specialist",
      selectSymptoms: 'Select your symptoms:',
      closeTool: 'Close Diagnosis Tool',
      searchPlaceholder: 'Search doctors by name, specialty, or location...',
      availableDocs: 'Available Doctors',
      reviews: 'reviews',
      exp: 'experience',
      license: 'License',
      availableSoon: 'Available Soon',
      next: 'Next',
      book: 'Book',
      clearFilter: 'Clear Filter'
    },
    ar: {
      title: 'ابحث عن طبيبك',
      subtitle: 'تشخيص ذكي للعثور على أخصائي الرعاية الصحية المناسب',
      smartDiag: 'تشخيص أولي ذكي',
      diagDesc: 'أخبرنا بأعراضك وسنقترح الأخصائي المناسب',
      selectSymptoms: 'اختر أعراضك:',
      closeTool: 'إغلاق أداة التشخيص',
      searchPlaceholder: 'ابحث عن الأطباء بالاسم أو التخصص أو الموقع...',
      availableDocs: 'الأطباء المتاحون',
      reviews: 'مراجعة',
      exp: 'خبرة',
      license: 'ترخيص',
      availableSoon: 'متاح قريباً',
      next: 'التالي',
      book: 'حجز',
      clearFilter: 'مسح التصفية'
    }
  }[lang];

  const filteredDoctors = doctorsList.filter(doc => {
    const docName = (doc.name || '').toLowerCase();
    const docSpec = (doc.specialization || '').toLowerCase();
    const docLoc = (doc.location || '').toLowerCase();
    const term = searchTerm.toLowerCase();

    // Enhanced search: checks name, specialty AND location
    const matchesSearch = docName.includes(term) || docSpec.includes(term) || docLoc.includes(term);
    
    let matchesSymptom = true;
    if (selectedSymptom) {
      if (['Heart Issues', 'Chest Pain', 'High Blood Pressure', 'مشاكل القلب', 'ألم في الصدر', 'ضغط دم مرتفع'].includes(selectedSymptom)) {
        matchesSymptom = docSpec.includes('cardio') || docSpec.includes('أخصائي قلب');
      } else if (['Skin Rash', 'Allergies', 'طفح جلدي', 'حساسية'].includes(selectedSymptom)) {
        matchesSymptom = docSpec.includes('derm') || docSpec.includes('أخصائي جلدية');
      } else if (['Back Pain', 'ألم في الظهر'].includes(selectedSymptom)) {
        matchesSymptom = docSpec.includes('ortho') || docSpec.includes('أخصائي عظام');
      } else if (['Cough', 'سعال'].includes(selectedSymptom)) {
        matchesSymptom = docSpec.includes('pulmo') || docSpec.includes('أخصائي صدرية');
      } else if (['Headache', 'Fever', 'Stomach Pain', 'Diabetes', 'Thyroid', 'صداع', 'حمى', 'ألم في المعدة', 'سكري', 'غدة درقية'].includes(selectedSymptom)) {
        matchesSymptom = docSpec.includes('general') || docSpec.includes('ممارس عام');
      }
    }

    return matchesSearch && matchesSymptom;
  });

  const handleBook = (id: number | string) => {
    // Correctly persist selected doctor ID for the booking page
    sessionStorage.setItem('medsync_selected_doctor', id.toString());
    onNavigate(View.USER_APPOINTMENTS);
  };

  const handleSymptomSelect = (symptom: string) => {
    setSelectedSymptom(symptom === selectedSymptom ? null : symptom);
  };

  const handleCardClick = (doc: any) => {
    alert(lang === 'en' 
        ? `Viewing details for ${doc.name}\n${doc.specialization}\n${doc.experience} Experience` 
        : `عرض تفاصيل ${doc.name}\n${doc.specialization}\n${doc.experience} خبرة`);
  };

  return (
    <div className="flex bg-gray-50 min-h-screen" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      <Sidebar userType="user" onNavigate={onNavigate} currentView={View.USER_FIND_DOCTORS} />
      <div className="flex-1 md:ms-64 transition-all">
        <TopBar userType="user" onNavigate={onNavigate} />
        
        <main className="p-8">
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-slate-900 tracking-tight">{t.title}</h1>
            <p className="text-lg text-slate-500 mt-2">{t.subtitle}</p>
          </div>

          {showDiagnosis && (
            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl border border-blue-100 shadow-sm p-6 mb-8 transition-all">
              <div className="flex items-center gap-2 mb-2">
                 <Stethoscope className="w-6 h-6 text-blue-500" />
                 <h3 className="text-2xl font-semibold text-slate-900 tracking-tight">{t.smartDiag}</h3>
              </div>
              <p className="text-slate-500 mb-6">{t.diagDesc}</p>
              
              <div className="mb-6">
                 <div className="flex justify-between items-center mb-3">
                    <p className="font-semibold text-slate-900">{t.selectSymptoms}</p>
                    {selectedSymptom && (
                      <button onClick={() => setSelectedSymptom(null)} className="text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1">
                        <X className="w-3 h-3" /> {t.clearFilter}
                      </button>
                    )}
                 </div>
                 <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
                    {symptomsList.length > 0 ? symptomsList.map((symptom, idx) => (
                       <button 
                        key={idx} 
                        onClick={() => handleSymptomSelect(symptom)}
                        className={`py-2 px-4 border rounded-xl text-sm font-medium transition-colors ${
                          selectedSymptom === symptom 
                            ? 'bg-blue-600 border-blue-600 text-white shadow-md' 
                            : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                        }`}
                       >
                          {symptom}
                       </button>
                    )) : (
                        <div className="col-span-full flex justify-center py-4"><Loader2 className="w-5 h-5 animate-spin text-blue-600" /></div>
                    )}
                 </div>
              </div>
              
              <button 
                onClick={() => setShowDiagnosis(false)}
                className="w-full py-2 bg-gray-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-100 transition-colors flex items-center justify-center gap-2"
              >
                 {t.closeTool}
              </button>
            </div>
          )}

          <div className="relative mb-8">
             <Search className="w-5 h-5 text-slate-400 absolute start-3 top-3.5" />
             <input 
                type="text" 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={t.searchPlaceholder} 
                className="w-full ps-10 pe-4 py-3 bg-gray-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-slate-900 placeholder-slate-400 transition-all"
             />
          </div>

          <h2 className="text-2xl font-bold text-slate-900 mb-4">{t.availableDocs} ({filteredDoctors.length})</h2>

          {loading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="w-10 h-10 animate-spin text-blue-600" />
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredDoctors.map((doctor, index) => (
                  <div 
                    key={doctor.id || index} 
                    onClick={() => handleCardClick(doctor)}
                    className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 transition-all hover:shadow-md animate-in fade-in slide-in-from-bottom-2 duration-300 cursor-pointer"
                  >
                    <div className="flex gap-4 mb-4">
                        <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center text-4xl shadow-sm overflow-hidden shrink-0 border border-slate-100">
                          {doctor.imagePath ? (
                            <img src={doctor.imagePath} alt={doctor.name} className="w-full h-full object-cover" />
                          ) : (
                            <span role="img" aria-label="doctor">👨‍⚕️</span>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex justify-between items-start mb-1">
                              <div className="flex items-center gap-2 truncate">
                                <h3 className="text-lg font-bold text-slate-900 truncate">{doctor.name}</h3>
                                <Shield className="w-4 h-4 text-green-600 fill-none" />
                              </div>
                              <div className="flex items-center text-amber-500 text-sm font-semibold gap-1 shrink-0">
                                <Star className="w-4 h-4 fill-current" /> 
                                <span className="rtl:dir-ltr">{doctor.rating || 'New'}</span>
                              </div>
                          </div>
                          
                          <div className="flex justify-between items-start mb-2">
                            <p className="text-sm font-semibold text-blue-600">{doctor.specialization || 'Specialist'}</p>
                            <span className="text-slate-400 text-xs rtl:text-left hidden sm:block rtl:dir-ltr">{doctor.reviews || 0} {t.reviews}</span>
                          </div>
                          
                          <div className="space-y-1 mt-3">
                              <div className="flex items-center gap-2 text-sm text-slate-500">
                                <Clock className="w-4 h-4 text-slate-400 shrink-0" /> 
                                <span className="truncate">{doctor.experience} {t.exp}</span>
                              </div>
                              <div className="flex items-center gap-2 text-sm text-slate-500">
                                <MapPin className="w-4 h-4 text-slate-400 shrink-0" /> 
                                <span className="truncate">{doctor.location}</span>
                              </div>
                              {doctor.license && (
                                <div className="text-xs text-slate-500 mt-1 ps-6 rtl:ps-0 rtl:pe-6">
                                  {t.license}: <span className="text-slate-700 font-medium rtl:dir-ltr">{doctor.license}</span>
                                </div>
                              )}
                          </div>
                        </div>
                    </div>
                    
                    <div className="border-t border-slate-100 pt-4 flex items-center justify-between mt-4">
                        <div>
                          <p className="text-xs text-slate-500 mb-1 font-medium">{doctor.availability || t.availableSoon}</p>
                          {doctor.nextAvailable && (
                            <div className="flex gap-1 text-sm font-bold text-slate-900 mb-1">
                                <span>{t.next}: </span>
                                <span className="rtl:dir-ltr">{doctor.nextAvailable}</span>
                            </div>
                          )}
                          <p className="text-lg font-bold text-blue-600 rtl:dir-ltr">${doctor.price}</p>
                        </div>
                        <button 
                          onClick={(e) => { e.stopPropagation(); handleBook(doctor.id); }}
                          className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium transition-colors shadow-sm shadow-blue-600/20"
                        >
                          {t.book} <ChevronRight className="w-4 h-4 rtl:rotate-180" />
                        </button>
                    </div>
                  </div>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default UserFindDoctors;
