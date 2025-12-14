
import React, { useState, useEffect, useRef } from 'react';
import Sidebar from './Sidebar';
import TopBar from './TopBar';
import { View } from '../types';
import { User, Mail, Phone, MapPin, Pen, Bell, Lock, Download, LogOut, Save, X, Calendar, Camera } from 'lucide-react';
import { api } from '../services/api';

interface Props {
  onNavigate: (view: View) => void;
}

const UserProfile: React.FC<Props> = ({ onNavigate }) => {
  const [activeTab, setActiveTab] = useState<'profile' | 'settings'>('profile');
  const [isEditing, setIsEditing] = useState(false);
  const [lang, setLang] = useState<'en' | 'ar'>(() => 
    (localStorage.getItem('medsync_lang') as 'en' | 'ar') || 'en'
  );
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const initialFormData = {
    name: 'John Doe',
    email: 'john.doe@example.com',
    phone: '+20 100 1234567',
    dob: 'January 15, 1989',
    address: '123 Medical Street, Cairo, Egypt',
    emergencyName: 'Sarah Doe',
    emergencyPhone: '+20 100 9876543',
    image: ''
  };

  const [formData, setFormData] = useState(initialFormData);
  const [tempData, setTempData] = useState(initialFormData);
  
  // User Stats
  const [stats, setStats] = useState({ appointments: 0, consultations: 0, bloodType: '-', gender: '-' });

  // Notification State
  const [notifications, setNotifications] = useState({
    appointments: true,
    medications: true,
    labResults: true,
    promos: false,
    newsletter: false
  });

  useEffect(() => {
    const handleLangChange = () => {
      setLang((localStorage.getItem('medsync_lang') as 'en' | 'ar') || 'en');
    };
    window.addEventListener('languageChange', handleLangChange);
    return () => window.removeEventListener('languageChange', handleLangChange);
  }, []);

  useEffect(() => {
      const fetchData = async () => {
          try {
              const [userStats, userProfile, notifSettings] = await Promise.all([
                  api.user.getUserStats(),
                  api.user.getProfile(),
                  api.user.getNotificationSettings()
              ]);
              setStats(userStats);
              if (userProfile) {
                  const mappedProfile = { ...initialFormData, ...userProfile };
                  setFormData(mappedProfile);
                  setTempData(mappedProfile);
              }
              if (notifSettings) {
                  setNotifications(notifSettings);
              }
          } catch (e) {
              console.error(e);
          }
      };
      fetchData();
  }, []);

  const t = {
    en: {
      title: 'My Profile',
      subtitle: 'Manage your account and preferences',
      profileTab: 'Profile',
      settingsTab: 'Settings',
      editProfile: 'Edit Profile',
      saveChanges: 'Save Changes',
      cancel: 'Cancel',
      memberSince: 'Member since',
      appts: 'Appointments',
      consultations: 'Consultations',
      bloodType: 'Blood Type',
      gender: 'Gender',
      male: 'Male',
      personalInfo: 'Personal Information',
      email: 'Email Address',
      phone: 'Phone Number',
      dob: 'Date of Birth',
      address: 'Address',
      emergencyContact: 'Emergency Contact',
      name: 'Name',
      notifSettings: 'Notification Settings',
      apptReminders: 'Appointment Reminders',
      medReminders: 'Medication Reminders',
      labResults: 'Lab Results Notifications',
      promos: 'Promotional Offers',
      newsletter: 'Newsletter',
      security: 'Security & Privacy',
      changePass: 'Change Password',
      twoFactor: 'Two-Factor Authentication',
      activeSessions: 'Active Sessions',
      privacyPolicy: 'Privacy Policy',
      accountActions: 'Account Actions',
      downloadData: 'Download My Data',
      logout: 'Logout',
      passChanged: 'Password changed successfully!',
      changePhoto: 'Change Photo'
    },
    ar: {
      title: 'ملفي الشخصي',
      subtitle: 'إدارة حسابك وتفضيلاتك',
      profileTab: 'الملف الشخصي',
      settingsTab: 'الإعدادات',
      editProfile: 'تعديل الملف',
      saveChanges: 'حفظ التغييرات',
      cancel: 'إلغاء',
      memberSince: 'عضو منذ',
      appts: 'المواعيد',
      consultations: 'الاستشارات',
      bloodType: 'فصيلة الدم',
      gender: 'الجنس',
      male: 'ذكر',
      personalInfo: 'المعلومات الشخصية',
      email: 'البريد الإلكتروني',
      phone: 'رقم الهاتف',
      dob: 'تاريخ الميلاد',
      address: 'العنوان',
      emergencyContact: 'جهة اتصال الطوارئ',
      name: 'الاسم',
      notifSettings: 'إعدادات الإشعارات',
      apptReminders: 'تذكيرات المواعيد',
      medReminders: 'تذكيرات الأدوية',
      labResults: 'إشعارات نتائج المختبر',
      promos: 'العروض الترويجية',
      newsletter: 'النشرة الإخبارية',
      security: 'الأمان والخصوصية',
      changePass: 'تغيير كلمة المرور',
      twoFactor: 'المصادقة الثنائية',
      activeSessions: 'الجلسات النشطة',
      privacyPolicy: 'سياسة الخصوصية',
      accountActions: 'إجراءات الحساب',
      downloadData: 'تنزيل بياناتي',
      logout: 'تسجيل الخروج',
      passChanged: 'تم تغيير كلمة المرور بنجاح!',
      changePhoto: 'تغيير الصورة'
    }
  }[lang];

  const handleEdit = () => {
    setTempData(formData);
    setIsEditing(true);
  };

  const handleSave = async () => {
    try {
        await api.user.updateProfile(tempData);
        setFormData(tempData);
        setIsEditing(false);
        // Dispatch update event for TopBar
        window.dispatchEvent(new Event('profileUpdate'));
        alert(lang === 'en' ? 'Profile updated successfully!' : 'تم تحديث الملف الشخصي بنجاح!');
    } catch (e) {
        alert(lang === 'en' ? 'Failed to update profile' : 'فشل تحديث الملف الشخصي');
    }
  };

  const handleCancel = () => {
    setTempData(formData);
    setIsEditing(false);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value;
    if (e.target.name === 'phone' || e.target.name === 'emergencyPhone') {
        value = value.replace(/[^0-9]/g, '');
    }
    setTempData({ ...tempData, [e.target.name]: value });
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
        setTempData(prev => ({ ...prev, image: newImage }));
      };
      reader.readAsDataURL(file);
    }
  };

  const toggleNotification = async (key: keyof typeof notifications) => {
    const newSettings = { ...notifications, [key]: !notifications[key] };
    setNotifications(newSettings);
    await api.user.updateNotifications(newSettings);
  };

  const handleChangePassword = () => {
    const oldPass = prompt(lang === 'en' ? 'Enter current password:' : 'أدخل كلمة المرور الحالية:');
    if (oldPass) {
        const newPass = prompt(lang === 'en' ? 'Enter new password:' : 'أدخل كلمة المرور الجديدة:');
        if (newPass) {
            alert(t.passChanged);
        }
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('medsync_token');
    localStorage.removeItem('medsync_current_view');
    localStorage.removeItem('medsync_role_context');
    onNavigate(View.ROLE_SELECTION);
  };

  const notificationKeys = [
    { key: 'appointments', label: t.apptReminders },
    { key: 'medications', label: t.medReminders },
    { key: 'labResults', label: t.labResults },
    { key: 'promos', label: t.promos },
    { key: 'newsletter', label: t.newsletter }
  ];

  const profileImage = isEditing ? tempData.image : formData.image;

  return (
    <div className="flex bg-gray-50 min-h-screen" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      <Sidebar userType="user" onNavigate={onNavigate} currentView={View.USER_PROFILE} />
      <div className="flex-1 md:ml-64 md:rtl:mr-64 md:rtl:ml-0 transition-all">
        <TopBar userType="user" onNavigate={onNavigate} />
        
        <main className="p-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-slate-900">{t.title}</h1>
            <p className="text-lg text-slate-500 mt-2">{t.subtitle}</p>
          </div>

          <div className="flex gap-2 border-b border-slate-200 mb-8 text-sm font-medium text-slate-600">
             <button 
                onClick={() => setActiveTab('profile')}
                className={`px-4 py-2 rounded-t-lg transition-colors ${activeTab === 'profile' ? 'bg-blue-600 text-white' : 'hover:bg-slate-50'}`}
             >
                {t.profileTab}
             </button>
             <button 
                onClick={() => setActiveTab('settings')}
                className={`px-4 py-2 rounded-t-lg transition-colors ${activeTab === 'settings' ? 'bg-blue-600 text-white' : 'hover:bg-slate-50'}`}
             >
                {t.settingsTab}
             </button>
          </div>

          {activeTab === 'profile' && (
            <>
              {/* Header Card */}
              <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-8 mb-8">
                 <div className="flex flex-col md:flex-row justify-between items-start mb-8">
                    <div className="flex items-start gap-6">
                       <div className="relative">
                         <div className={`w-24 h-24 rounded-2xl flex items-center justify-center shadow-lg overflow-hidden border-2 border-white ${!profileImage ? 'bg-gradient-to-br from-blue-500 to-blue-600' : 'bg-slate-100'}`}>
                            {profileImage ? (
                                <img src={profileImage} alt="Profile" className="w-full h-full object-cover" />
                            ) : (
                                <User className="w-12 h-12 text-white" />
                            )}
                         </div>
                         {isEditing && (
                            <>
                                <button 
                                    onClick={handleChangePhoto}
                                    className="absolute -bottom-2 -right-2 p-2 bg-white rounded-full shadow-md text-blue-600 hover:bg-slate-50 border border-slate-100"
                                    title={t.changePhoto}
                                >
                                    <Camera className="w-4 h-4" />
                                </button>
                                <input 
                                    type="file" 
                                    ref={fileInputRef} 
                                    onChange={handleFileChange} 
                                    className="hidden" 
                                    accept="image/*"
                                />
                            </>
                         )}
                       </div>
                       <div>
                          {isEditing ? (
                            <input 
                              name="name"
                              value={tempData.name}
                              onChange={handleChange}
                              className="text-3xl font-bold text-slate-900 bg-white border-b border-blue-500 focus:outline-none w-full mb-1"
                            />
                          ) : (
                            <h2 className="text-3xl font-bold text-slate-900">{formData.name}</h2>
                          )}
                          <p className="text-slate-500 mt-1 rtl:dir-ltr">Patient ID: MED-2024-00123</p>
                          <p className="text-sm text-slate-500 mt-2">{t.memberSince} June 2023</p>
                       </div>
                    </div>
                    {isEditing ? (
                      <div className="flex gap-2 mt-4 md:mt-0">
                        <button 
                          onClick={handleSave}
                          className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-xl text-sm font-medium transition-colors"
                        >
                           <Save className="w-4 h-4" /> {t.saveChanges}
                        </button>
                        <button 
                          onClick={handleCancel}
                          className="flex items-center gap-2 px-4 py-2 bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 rounded-xl text-sm font-medium transition-colors"
                        >
                           <X className="w-4 h-4" /> {t.cancel}
                        </button>
                      </div>
                    ) : (
                      <button 
                        onClick={handleEdit}
                        className="flex items-center gap-2 px-4 py-2 bg-gray-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-100 transition-colors mt-4 md:mt-0"
                      >
                         <Pen className="w-4 h-4" /> {t.editProfile}
                      </button>
                    )}
                 </div>

                 <div className="grid grid-cols-2 md:grid-cols-4 gap-6 border-t border-slate-200 pt-6">
                    <div>
                       <p className="text-xs text-slate-500 mb-1">{t.appts}</p>
                       <p className="text-2xl font-bold text-slate-900 rtl:dir-ltr">{stats.appointments}</p>
                    </div>
                    <div>
                       <p className="text-xs text-slate-500 mb-1">{t.consultations}</p>
                       <p className="text-2xl font-bold text-slate-900 rtl:dir-ltr">{stats.consultations}</p>
                    </div>
                    <div>
                       <p className="text-xs text-slate-500 mb-1">{t.bloodType}</p>
                       <p className="text-2xl font-bold text-slate-900 rtl:dir-ltr">{stats.bloodType}</p>
                    </div>
                    <div>
                       <p className="text-xs text-slate-500 mb-1">{t.gender}</p>
                       <p className="text-2xl font-bold text-slate-900">{stats.gender}</p>
                    </div>
                 </div>
              </div>

              {/* Personal Information */}
              <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-8 mb-8">
                 <h3 className="text-2xl font-semibold text-slate-900 mb-6">{t.personalInfo}</h3>
                 
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div>
                       <label className="block text-sm font-semibold text-slate-900 mb-2">{t.email}</label>
                       <div className="flex items-center gap-3">
                          <Mail className="w-5 h-5 text-slate-400" />
                          <input 
                            name="email"
                            type="email" 
                            value={isEditing ? tempData.email : formData.email}
                            onChange={handleChange}
                            disabled={!isEditing}
                            className={`w-full px-3 py-2 rounded-xl text-sm transition-colors ${isEditing ? 'bg-white border border-blue-300 focus:ring-2 focus:ring-blue-100' : 'bg-transparent border-none p-0 text-slate-600'}`}
                          />
                       </div>
                    </div>
                    <div>
                       <label className="block text-sm font-semibold text-slate-900 mb-2">{t.phone}</label>
                       <div className="flex items-center gap-3">
                          <Phone className="w-5 h-5 text-slate-400" />
                          <input 
                            name="phone"
                            type="tel" 
                            value={isEditing ? tempData.phone : formData.phone}
                            onChange={handleChange}
                            disabled={!isEditing}
                            className={`w-full px-3 py-2 rounded-xl text-sm transition-colors rtl:dir-ltr ${isEditing ? 'bg-white border border-blue-300 focus:ring-2 focus:ring-blue-100' : 'bg-transparent border-none p-0 text-slate-600'}`}
                          />
                       </div>
                    </div>
                    <div>
                       <label className="block text-sm font-semibold text-slate-900 mb-2">{t.dob}</label>
                       <div className="flex items-center gap-3">
                          <Calendar className="w-5 h-5 text-slate-400" />
                          <input 
                            name="dob"
                            type="text" 
                            value={isEditing ? tempData.dob : formData.dob}
                            onChange={handleChange}
                            disabled={!isEditing}
                            className={`w-full px-3 py-2 rounded-xl text-sm transition-colors ${isEditing ? 'bg-white border border-blue-300 focus:ring-2 focus:ring-blue-100' : 'bg-transparent border-none p-0 text-slate-600'}`}
                          />
                       </div>
                    </div>
                    <div>
                       <label className="block text-sm font-semibold text-slate-900 mb-2">{t.address}</label>
                       <div className="flex items-center gap-3">
                          <MapPin className="w-5 h-5 text-slate-400" />
                          <input 
                            name="address"
                            type="text" 
                            value={isEditing ? tempData.address : formData.address}
                            onChange={handleChange}
                            disabled={!isEditing}
                            className={`w-full px-3 py-2 rounded-xl text-sm transition-colors ${isEditing ? 'bg-white border border-blue-300 focus:ring-2 focus:ring-blue-100' : 'bg-transparent border-none p-0 text-slate-600'}`}
                          />
                       </div>
                    </div>
                 </div>
              </div>

              {/* Emergency Contact */}
              <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-8">
                 <h3 className="text-2xl font-semibold text-slate-900 mb-6">{t.emergencyContact}</h3>
                 
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                       <label className="block text-sm font-semibold text-slate-900 mb-2">{t.name}</label>
                       <input 
                          name="emergencyName"
                          type="text" 
                          value={isEditing ? tempData.emergencyName : formData.emergencyName}
                          onChange={handleChange}
                          disabled={!isEditing}
                          className={`w-full px-3 py-2 rounded-xl text-sm transition-colors ${isEditing ? 'bg-white border border-blue-300 focus:ring-2 focus:ring-blue-100' : 'bg-gray-50 border border-slate-200 text-slate-500'}`}
                        />
                    </div>
                    <div>
                       <label className="block text-sm font-semibold text-slate-900 mb-2">{t.phone}</label>
                       <input 
                          name="emergencyPhone"
                          type="text" 
                          value={isEditing ? tempData.emergencyPhone : formData.emergencyPhone}
                          onChange={handleChange}
                          disabled={!isEditing}
                          className={`w-full px-3 py-2 rounded-xl text-sm rtl:text-right rtl:dir-ltr transition-colors ${isEditing ? 'bg-white border border-blue-300 focus:ring-2 focus:ring-blue-100' : 'bg-gray-50 border border-slate-200 text-slate-500'}`}
                        />
                    </div>
                 </div>
              </div>
            </>
          )}

          {activeTab === 'settings' && (
              <div className="space-y-6">
                  {/* Notification Settings */}
                  <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
                     <div className="flex items-center gap-2 mb-6">
                        <Bell className="w-6 h-6 text-slate-900" />
                        <h3 className="text-xl font-bold text-slate-900">{t.notifSettings}</h3>
                     </div>
                     
                     <div className="space-y-6">
                        {notificationKeys.map((item, idx) => (
                           <div key={idx} className="flex items-center justify-between">
                              <span className="font-semibold text-slate-700">{item.label}</span>
                              <label className="relative inline-flex items-center cursor-pointer">
                                <input 
                                  type="checkbox" 
                                  className="sr-only peer" 
                                  checked={notifications[item.key as keyof typeof notifications]} 
                                  onChange={() => toggleNotification(item.key as keyof typeof notifications)}
                                />
                                <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600 rtl:peer-checked:after:-translate-x-full rtl:after:right-[2px] rtl:after:left-auto"></div>
                              </label>
                           </div>
                        ))}
                     </div>
                  </div>

                  {/* Security & Privacy */}
                  <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
                     <div className="flex items-center gap-2 mb-6">
                        <Lock className="w-6 h-6 text-slate-900" />
                        <h3 className="text-xl font-bold text-slate-900">{t.security}</h3>
                     </div>
                     
                     <div className="space-y-3">
                        <button onClick={handleChangePassword} className="w-full text-left rtl:text-right px-4 py-3 bg-gray-50 hover:bg-gray-100 border border-slate-200 rounded-xl font-medium text-slate-700 transition-colors">
                           {t.changePass}
                        </button>
                        <button className="w-full text-left rtl:text-right px-4 py-3 bg-gray-50 hover:bg-gray-100 border border-slate-200 rounded-xl font-medium text-slate-700 transition-colors">
                           {t.twoFactor}
                        </button>
                        <button className="w-full text-left rtl:text-right px-4 py-3 bg-gray-50 hover:bg-gray-100 border border-slate-200 rounded-xl font-medium text-slate-700 transition-colors">
                           {t.activeSessions}
                        </button>
                        <button className="w-full text-left rtl:text-right px-4 py-3 bg-gray-50 hover:bg-gray-100 border border-slate-200 rounded-xl font-medium text-slate-700 transition-colors">
                           {t.privacyPolicy}
                        </button>
                     </div>
                  </div>

                  {/* Account Actions */}
                  <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
                     <h3 className="text-xl font-bold text-slate-900 mb-6">{t.accountActions}</h3>
                     
                     <div className="space-y-3">
                        <button className="w-full flex items-center gap-3 px-4 py-3 bg-gray-50 hover:bg-gray-100 border border-slate-200 rounded-xl font-medium text-slate-700 transition-colors">
                           <Download className="w-4 h-4 rtl:ml-2 rtl:mr-0" />
                           {t.downloadData}
                        </button>
                        <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-3 bg-gray-50 hover:bg-red-50 border border-slate-200 hover:border-red-200 rounded-xl font-medium text-slate-700 hover:text-red-600 transition-colors">
                           <LogOut className="w-4 h-4 rtl:ml-2 rtl:mr-0 rtl:rotate-180" />
                           {t.logout}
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

export default UserProfile;
