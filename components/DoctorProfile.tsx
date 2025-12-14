
import React, { useState, useEffect, useRef } from 'react';
import Sidebar from './Sidebar';
import TopBar from './TopBar';
import { View } from '../types';
import { Camera, Award, BookOpen, Save, X, Pen, Loader2 } from 'lucide-react';
import { api } from '../services/api';

interface Props {
  onNavigate: (view: View) => void;
}

const DoctorProfile: React.FC<Props> = ({ onNavigate }) => {
  const [lang, setLang] = useState<'en' | 'ar'>(() => 
    (localStorage.getItem('medsync_lang') as 'en' | 'ar') || 'en'
  );
  
  const [isEditing, setIsEditing] = useState(false);
  const [isEditingPricing, setIsEditingPricing] = useState(false);
  const [loading, setLoading] = useState(true);

  // Modal State
  const [activeModal, setActiveModal] = useState<'languages' | 'certifications' | null>(null);
  const [modalValue, setModalValue] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [profileData, setProfileData] = useState({
    name: '',
    specialization: '',
    email: '',
    phone: '',
    experience: '',
    clinicName: '',
    location: '',
    bio: '',
    image: 'https://api.dicebear.com/7.x/avataaars/svg?seed=doctor',
    languages: 'English, Spanish, Arabic',
    certifications: 'MD, Board Certified',
    rating: 0,
    reviewCount: 0
  });

  const [pricingData, setPricingData] = useState({
    clinic: '',
    online: '',
    home: ''
  });

  const [tempProfile, setTempProfile] = useState(profileData);
  const [tempPricing, setTempPricing] = useState(pricingData);

  useEffect(() => {
    const handleLangChange = () => {
      setLang((localStorage.getItem('medsync_lang') as 'en' | 'ar') || 'en');
    };
    window.addEventListener('languageChange', handleLangChange);
    return () => window.removeEventListener('languageChange', handleLangChange);
  }, []);

  useEffect(() => {
    const fetchProfile = async () => {
      setLoading(true);
      try {
        const data: any = await api.doctor.getProfile();
        if (data) {
            const mergedProfile = { ...profileData, ...data.profile };
            setProfileData(mergedProfile);
            setTempProfile(mergedProfile);
            
            if (data.pricing) {
                setPricingData(data.pricing);
                setTempPricing(data.pricing);
            }
        }
      } catch (error) {
        console.error('Failed to load profile', error);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const handleSaveProfile = async () => {
    if (!tempProfile.name.trim() || !tempProfile.specialization.trim() || !tempProfile.email.trim()) {
        alert(lang === 'en' ? 'Please fill in required fields' : 'يرجى ملء الحقول المطلوبة');
        return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(tempProfile.email)) {
        alert(lang === 'en' ? 'Invalid email format' : 'تنسيق البريد الإلكتروني غير صحيح');
        return;
    }

    try {
        await api.doctor.updateProfile({ profile: tempProfile });
        setProfileData(tempProfile);
        setIsEditing(false);
        // Dispatch update event for TopBar
        window.dispatchEvent(new Event('profileUpdate'));
        alert(lang === 'en' ? 'Profile updated successfully' : 'تم تحديث الملف الشخصي بنجاح');
    } catch (e) {
        alert(lang === 'en' ? 'Update failed' : 'فشل التحديث');
    }
  };

  const handleCancelProfile = () => {
    setTempProfile(profileData);
    setIsEditing(false);
  };

  const handleSavePricing = async () => {
    if (parseInt(tempPricing.clinic) < 0 || parseInt(tempPricing.online) < 0 || parseInt(tempPricing.home) < 0) {
        alert(lang === 'en' ? 'Prices cannot be negative' : 'لا يمكن أن تكون الأسعار سلبية');
        return;
    }
    try {
        await api.doctor.updateProfile({ pricing: tempPricing });
        setPricingData(tempPricing);
        setIsEditingPricing(false);
        alert(lang === 'en' ? 'Pricing updated successfully' : 'تم تحديث الأسعار بنجاح');
    } catch (e) {
        alert(lang === 'en' ? 'Update failed' : 'فشل التحديث');
    }
  };

  const handleChangePhoto = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const newImage = reader.result as string;
        // Update temp profile immediately for preview
        setTempProfile(prev => ({ ...prev, image: newImage }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleEditLanguages = () => {
    setModalValue(profileData.languages);
    setActiveModal('languages');
  };

  const handleManageCerts = () => {
    setModalValue(profileData.certifications);
    setActiveModal('certifications');
  };

  const handleSaveModal = async () => {
    try {
      if (activeModal === 'languages') {
        const updated = { ...profileData, languages: modalValue };
        setProfileData(updated);
        setTempProfile(updated);
        await api.doctor.updateProfile({ profile: updated });
      } else if (activeModal === 'certifications') {
        const updated = { ...profileData, certifications: modalValue };
        setProfileData(updated);
        setTempProfile(updated);
        await api.doctor.updateProfile({ profile: updated });
      }
      setActiveModal(null);
    } catch (e) {
      console.error("Error saving modal data", e);
    }
  };

  const t = {
    en: {
      title: 'Manage Profile',
      subtitle: 'Update your professional information and settings',
      profileInfo: 'Profile Information',
      profileInfoSub: 'Your professional details and photo',
      changePhoto: 'Change Photo',
      fullName: 'Full Name',
      specialization: 'Specialization',
      email: 'Email Address',
      phone: 'Phone Number',
      yearsExp: 'Years of Experience',
      clinicName: 'Clinic Name',
      clinicLoc: 'Clinic Location',
      bio: 'Professional Bio',
      save: 'Save Changes',
      cancel: 'Cancel',
      pricing: 'Consultation Pricing',
      pricingSub: 'Set your consultation fees',
      clinicVisit: 'Clinic Visit',
      onlineCons: 'Online Consultation',
      homeVisit: 'Home Visit',
      updatePrice: 'Update Pricing',
      editPricing: 'Edit Pricing',
      rating: 'Rating',
      reviews: 'reviews',
      languages: 'Languages',
      langs: 'English, Spanish, Arabic',
      edit: 'Edit',
      certs: 'Certifications',
      certsList: 'MD, Board Certified',
      manage: 'Manage',
      modalSave: 'Save',
      modalCancel: 'Cancel',
      editLangs: 'Edit Languages',
      editCerts: 'Manage Certifications'
    },
    ar: {
      title: 'إدارة الملف الشخصي',
      subtitle: 'قم بتحديث معلوماتك المهنية وإعداداتك',
      profileInfo: 'معلومات الملف الشخصي',
      profileInfoSub: 'تفاصيلك المهنية والصورة',
      changePhoto: 'تغيير الصورة',
      fullName: 'الاسم الكامل',
      specialization: 'التخصص',
      email: 'البريد الإلكتروني',
      phone: 'رقم الهاتف',
      yearsExp: 'سنوات الخبرة',
      clinicName: 'اسم العيادة',
      clinicLoc: 'موقع العيادة',
      bio: 'السيرة المهنية',
      save: 'حفظ التغييرات',
      cancel: 'إلغاء',
      pricing: 'أسعار الاستشارات',
      pricingSub: 'حدد رسوم الاستشارة الخاصة بك',
      clinicVisit: 'زيارة العيادة',
      onlineCons: 'استشارة عبر الإنترنت',
      homeVisit: 'زيارة منزلية',
      updatePrice: 'تحديث الأسعار',
      editPricing: 'تعديل الأسعار',
      rating: 'التقييم',
      reviews: 'مراجعة',
      languages: 'اللغات',
      langs: 'الإنجليزية، الإسبانية، العربية',
      edit: 'تعديل',
      certs: 'الشهادات',
      certsList: 'دكتوراه في الطب، معتمد من المجلس',
      manage: 'إدارة',
      modalSave: 'حفظ',
      modalCancel: 'إلغاء',
      editLangs: 'تعديل اللغات',
      editCerts: 'إدارة الشهادات'
    }
  }[lang];

  if (loading) {
      return (
        <div className="flex bg-gray-50 min-h-screen items-center justify-center">
            <Loader2 className="w-10 h-10 animate-spin text-blue-600" />
        </div>
      );
  }

  return (
    <div className="flex bg-gray-50 min-h-screen" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      <Sidebar userType="doctor" onNavigate={onNavigate} currentView={View.DOCTOR_PROFILE} />
      <div className="flex-1 md:ml-64 md:rtl:mr-64 md:rtl:ml-0 transition-all">
        <TopBar userType="doctor" onNavigate={onNavigate} />
        
        <main className="p-8">
          <div className="mb-6">
            <h1 className="text-3xl font-bold text-slate-900">{t.title}</h1>
            <p className="text-slate-500 mt-2">{t.subtitle}</p>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 shadow-sm mb-6">
            <div className="p-6 border-b border-slate-200 flex justify-between items-center">
              <div>
                <h3 className="text-xl font-semibold text-slate-900">{t.profileInfo}</h3>
                <p className="text-sm text-slate-500 mt-1">{t.profileInfoSub}</p>
              </div>
              {!isEditing && (
                <button 
                  onClick={() => { setTempProfile(profileData); setIsEditing(true); }}
                  className="flex items-center gap-2 px-4 py-2 bg-gray-50 border border-slate-200 text-slate-700 rounded-lg text-sm font-medium hover:bg-slate-100 transition-colors"
                >
                  <Pen className="w-4 h-4" /> {t.edit}
                </button>
              )}
            </div>
            
            <div className="p-6">
              <div className="flex items-start gap-8 mb-8">
                <div className="relative">
                  <img 
                    src={isEditing ? tempProfile.image : profileData.image} 
                    alt="Profile" 
                    className="w-32 h-32 rounded-full border-4 border-white shadow-lg bg-slate-100 object-cover"
                  />
                  {isEditing && (
                    <button onClick={handleChangePhoto} className="absolute bottom-0 right-0 rtl:right-auto rtl:left-0 p-2.5 bg-green-500 text-white rounded-full hover:bg-green-600 transition-colors shadow-md border-2 border-white">
                      <Camera className="w-4 h-4" />
                    </button>
                  )}
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    onChange={handleFileChange} 
                    className="hidden" 
                    accept="image/*"
                  />
                </div>
                <div className="pt-4">
                   {isEditing && (
                     <button onClick={handleChangePhoto} className="px-4 py-2 bg-gray-50 border border-slate-200 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-100 transition-colors">
                       {t.changePhoto}
                     </button>
                   )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">{t.fullName}</label>
                  <input 
                    type="text" 
                    value={isEditing ? tempProfile.name : profileData.name}
                    onChange={(e) => setTempProfile({...tempProfile, name: e.target.value})}
                    disabled={!isEditing}
                    className={`w-full px-4 py-2.5 rounded-xl transition-all ${isEditing ? 'bg-white border border-blue-300 focus:ring-2 focus:ring-blue-100' : 'bg-gray-50 border border-slate-200'}`} 
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">{t.specialization}</label>
                  <input 
                    type="text" 
                    value={isEditing ? tempProfile.specialization : profileData.specialization}
                    onChange={(e) => setTempProfile({...tempProfile, specialization: e.target.value})}
                    disabled={!isEditing}
                    className={`w-full px-4 py-2.5 rounded-xl transition-all ${isEditing ? 'bg-white border border-blue-300 focus:ring-2 focus:ring-blue-100' : 'bg-gray-50 border border-slate-200'}`}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">{t.email}</label>
                  <input 
                    type="email" 
                    value={isEditing ? tempProfile.email : profileData.email}
                    onChange={(e) => setTempProfile({...tempProfile, email: e.target.value})}
                    disabled={!isEditing}
                    className={`w-full px-4 py-2.5 rounded-xl transition-all ${isEditing ? 'bg-white border border-blue-300 focus:ring-2 focus:ring-blue-100' : 'bg-gray-50 border border-slate-200'}`}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">{t.phone}</label>
                  <input 
                    type="tel" 
                    value={isEditing ? tempProfile.phone : profileData.phone}
                    onChange={(e) => setTempProfile({...tempProfile, phone: e.target.value.replace(/[^0-9]/g, '')})}
                    disabled={!isEditing}
                    dir="ltr"
                    className={`w-full px-4 py-2.5 rounded-xl transition-all rtl:text-right ${isEditing ? 'bg-white border border-blue-300 focus:ring-2 focus:ring-blue-100' : 'bg-gray-50 border border-slate-200'}`}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">{t.yearsExp}</label>
                  <input 
                    type="text" 
                    value={isEditing ? tempProfile.experience : profileData.experience}
                    onChange={(e) => setTempProfile({...tempProfile, experience: e.target.value})}
                    disabled={!isEditing}
                    className={`w-full px-4 py-2.5 rounded-xl transition-all ${isEditing ? 'bg-white border border-blue-300 focus:ring-2 focus:ring-blue-100' : 'bg-gray-50 border border-slate-200'}`}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">{t.clinicName}</label>
                  <input 
                    type="text" 
                    value={isEditing ? tempProfile.clinicName : profileData.clinicName}
                    onChange={(e) => setTempProfile({...tempProfile, clinicName: e.target.value})}
                    disabled={!isEditing}
                    className={`w-full px-4 py-2.5 rounded-xl transition-all ${isEditing ? 'bg-white border border-blue-300 focus:ring-2 focus:ring-blue-100' : 'bg-gray-50 border border-slate-200'}`}
                  />
                </div>
              </div>
              
              <div className="mb-6">
                 <label className="block text-sm font-medium text-slate-700 mb-2">{t.clinicLoc}</label>
                 <input 
                    type="text" 
                    value={isEditing ? tempProfile.location : profileData.location}
                    onChange={(e) => setTempProfile({...tempProfile, location: e.target.value})}
                    disabled={!isEditing}
                    className={`w-full px-4 py-2.5 rounded-xl transition-all ${isEditing ? 'bg-white border border-blue-300 focus:ring-2 focus:ring-blue-100' : 'bg-gray-50 border border-slate-200'}`}
                 />
              </div>

              <div className="mb-6">
                 <label className="block text-sm font-medium text-slate-700 mb-2">{t.bio}</label>
                 <textarea 
                    value={isEditing ? tempProfile.bio : profileData.bio}
                    onChange={(e) => setTempProfile({...tempProfile, bio: e.target.value})}
                    disabled={!isEditing}
                    className={`w-full px-4 py-2.5 rounded-xl min-h-[100px] transition-all ${isEditing ? 'bg-white border border-blue-300 focus:ring-2 focus:ring-blue-100' : 'bg-gray-50 border border-slate-200'}`}
                 ></textarea>
              </div>
              
              {isEditing && (
                <div className="flex gap-3">
                  <button 
                    onClick={handleSaveProfile}
                    className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-xl transition-colors shadow-sm shadow-blue-600/20 flex items-center gap-2"
                  >
                     <Save className="w-4 h-4" /> {t.save}
                  </button>
                  <button 
                    onClick={handleCancelProfile}
                    className="px-6 py-2.5 bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 font-medium rounded-xl transition-colors flex items-center gap-2"
                  >
                     <X className="w-4 h-4" /> {t.cancel}
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 shadow-sm mb-6">
            <div className="p-6 border-b border-slate-200">
              <h3 className="text-xl font-semibold text-slate-900">{t.pricing}</h3>
              <p className="text-sm text-slate-500 mt-1">{t.pricingSub}</p>
            </div>
            <div className="p-6">
               <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">{t.clinicVisit}</label>
                    <div className="relative">
                       <span className="absolute left-4 rtl:left-auto rtl:right-4 top-1/2 -translate-y-1/2 text-slate-500">$</span>
                       <input 
                          type="number" 
                          value={isEditingPricing ? tempPricing.clinic : pricingData.clinic}
                          onChange={(e) => setTempPricing({...tempPricing, clinic: e.target.value})}
                          onKeyDown={(e) => ["e", "E", "+", "-"].includes(e.key) && e.preventDefault()}
                          disabled={!isEditingPricing}
                          className={`w-full pl-8 pr-4 rtl:pr-8 rtl:pl-4 py-2.5 rounded-xl transition-all ${isEditingPricing ? 'bg-white border border-blue-300 focus:ring-2 focus:ring-blue-100' : 'bg-gray-50 border border-slate-200'}`} 
                       />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">{t.onlineCons}</label>
                    <div className="relative">
                       <span className="absolute left-4 rtl:left-auto rtl:right-4 top-1/2 -translate-y-1/2 text-slate-500">$</span>
                       <input 
                          type="number" 
                          value={isEditingPricing ? tempPricing.online : pricingData.online}
                          onChange={(e) => setTempPricing({...tempPricing, online: e.target.value})}
                          onKeyDown={(e) => ["e", "E", "+", "-"].includes(e.key) && e.preventDefault()}
                          disabled={!isEditingPricing}
                          className={`w-full pl-8 pr-4 rtl:pr-8 rtl:pl-4 py-2.5 rounded-xl transition-all ${isEditingPricing ? 'bg-white border border-blue-300 focus:ring-2 focus:ring-blue-100' : 'bg-gray-50 border border-slate-200'}`} 
                       />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">{t.homeVisit}</label>
                    <div className="relative">
                       <span className="absolute left-4 rtl:left-auto rtl:right-4 top-1/2 -translate-y-1/2 text-slate-500">$</span>
                       <input 
                          type="number" 
                          value={isEditingPricing ? tempPricing.home : pricingData.home}
                          onChange={(e) => setTempPricing({...tempPricing, home: e.target.value})}
                          onKeyDown={(e) => ["e", "E", "+", "-"].includes(e.key) && e.preventDefault()}
                          disabled={!isEditingPricing}
                          className={`w-full pl-8 pr-4 rtl:pr-8 rtl:pl-4 py-2.5 rounded-xl transition-all ${isEditingPricing ? 'bg-white border border-blue-300 focus:ring-2 focus:ring-blue-100' : 'bg-gray-50 border border-slate-200'}`} 
                       />
                    </div>
                  </div>
               </div>
               
               {isEditingPricing ? (
                 <div className="flex gap-3">
                    <button 
                      onClick={handleSavePricing}
                      className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-xl transition-colors shadow-sm shadow-blue-600/20 flex items-center gap-2"
                    >
                       <Save className="w-4 h-4" /> {t.save}
                    </button>
                    <button 
                      onClick={() => {
                        setTempPricing(pricingData);
                        setIsEditingPricing(false);
                      }}
                      className="px-6 py-2.5 bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 font-medium rounded-xl transition-colors flex items-center gap-2"
                    >
                       <X className="w-4 h-4" /> {t.cancel}
                    </button>
                 </div>
               ) : (
                 <button 
                   onClick={() => { setTempPricing(pricingData); setIsEditingPricing(true); }}
                   className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-xl transition-colors shadow-sm shadow-blue-600/20"
                 >
                   {t.editPricing}
                </button>
               )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
             <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <div className="flex items-center gap-2 mb-2">
                   <Award className="w-5 h-5 text-slate-600" />
                   <h4 className="font-medium text-slate-700">{t.rating}</h4>
                </div>
                <div className="text-3xl font-bold text-slate-900 rtl:dir-ltr">{profileData.rating}</div>
                <p className="text-xs text-slate-500">{profileData.reviewCount} {t.reviews}</p>
             </div>
             <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <div className="flex items-center gap-2 mb-2">
                   <BookOpen className="w-5 h-5 text-slate-600" />
                   <h4 className="font-medium text-slate-700">{t.languages}</h4>
                </div>
                <div className="text-sm text-slate-900 mb-4">{profileData.languages}</div>
                <button onClick={handleEditLanguages} className="px-3 py-1.5 border border-slate-200 rounded-lg text-xs font-medium text-slate-600 hover:bg-slate-50">{t.edit}</button>
             </div>
             <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <div className="flex items-center gap-2 mb-2">
                   <Award className="w-5 h-5 text-slate-600" />
                   <h4 className="font-medium text-slate-700">{t.certs}</h4>
                </div>
                <div className="text-sm text-slate-900 mb-4">{profileData.certifications}</div>
                <button onClick={handleManageCerts} className="px-3 py-1.5 border border-slate-200 rounded-lg text-xs font-medium text-slate-600 hover:bg-slate-50">{t.manage}</button>
             </div>
          </div>

          {/* Logic Modal */}
          {activeModal && (
            <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in duration-200">
              <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl p-6">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-xl font-bold text-slate-900">
                    {activeModal === 'languages' ? t.editLangs : t.editCerts}
                  </h3>
                  <button onClick={() => setActiveModal(null)} className="p-1 hover:bg-slate-100 rounded-full transition-colors">
                    <X className="w-5 h-5 text-slate-500" />
                  </button>
                </div>
                
                <textarea 
                  className="w-full h-32 p-4 bg-gray-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 resize-none text-slate-700 mb-6"
                  value={modalValue}
                  onChange={(e) => setModalValue(e.target.value)}
                ></textarea>

                <div className="flex justify-end gap-3">
                  <button 
                    onClick={() => setActiveModal(null)}
                    className="px-4 py-2 bg-white border border-slate-200 text-slate-700 rounded-lg text-sm font-medium hover:bg-slate-50 transition-colors"
                  >
                    {t.modalCancel}
                  </button>
                  <button 
                    onClick={handleSaveModal}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors shadow-sm"
                  >
                    {t.modalSave}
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

export default DoctorProfile;
