
import React, { useState, useEffect } from 'react';
import Sidebar from './Sidebar';
import TopBar from './TopBar';
import { View } from '../types';
import { Plus, Search, ChevronDown, Pen, Trash2, Loader2, ArrowUpDown } from 'lucide-react';
import { api } from '../services/api';

interface Props {
  onNavigate: (view: View) => void;
}

const AdminDoctors: React.FC<Props> = ({ onNavigate }) => {
  const [lang, setLang] = useState<'en' | 'ar'>(() => 
    (localStorage.getItem('medsync_lang') as 'en' | 'ar') || 'en'
  );

  const [doctors, setDoctors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    specialization: '',
    experience: '',
    clinic: '',
    license: ''
  });

  const [isEditing, setIsEditing] = useState(false);
  const [editId, setEditId] = useState<number | string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterSpecialization, setFilterSpecialization] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [sortConfig, setSortConfig] = useState<{ key: string, direction: 'asc' | 'desc' }>({ key: 'name', direction: 'asc' });

  useEffect(() => {
    const handleLangChange = () => {
      setLang((localStorage.getItem('medsync_lang') as 'en' | 'ar') || 'en');
    };
    window.addEventListener('languageChange', handleLangChange);
    return () => window.removeEventListener('languageChange', handleLangChange);
  }, []);

  useEffect(() => {
    fetchDoctors();
  }, []);

  const fetchDoctors = async () => {
    try {
      setLoading(true);
      const data = await api.admin.getAllDoctors();
      setDoctors(data as any[]);
    } catch (err) {
      setError('Failed to load doctors');
    } finally {
      setLoading(false);
    }
  };

  const t = {
    en: {
      title: 'Manage Doctors',
      subtitle: 'Add, edit, or remove doctors from the platform',
      addDoctor: 'Add Doctor',
      updateDoctor: 'Update Doctor',
      cancel: 'Cancel',
      searchPlaceholder: 'Search doctor by name or email...',
      specialization: 'Specialization',
      status: 'Status',
      patients: 'Patients',
      revenue: 'Revenue',
      joined: 'Joined',
      addNewTitle: isEditing ? 'Edit Doctor' : 'Add New Doctor',
      addNewSubtitle: isEditing ? 'Update doctor details' : 'Register a new doctor on the platform',
      fullName: 'Full Name',
      email: 'Email Address',
      spec: 'Specialization',
      exp: 'Years of Experience',
      clinic: 'Clinic Name',
      license: 'License Number',
      totalDocs: 'Total Doctors',
      activeDocs: 'Active Doctors',
      pendingDocs: 'Pending Verification',
      thisMonth: 'this month',
      activeRate: 'active rate',
      awaiting: 'Awaiting approval',
      allSpecs: 'All Specializations',
      allStatus: 'All Status',
      loading: 'Loading doctors...',
      sortBy: 'Sort by'
    },
    ar: {
      title: 'إدارة الأطباء',
      subtitle: 'إضافة، تعديل، أو إزالة الأطباء من المنصة',
      addDoctor: 'إضافة طبيب',
      updateDoctor: 'تحديث الطبيب',
      cancel: 'إلغاء',
      searchPlaceholder: 'ابحث عن طبيب بالاسم أو البريد...',
      specialization: 'التخصص',
      status: 'الحالة',
      patients: 'المرضى',
      revenue: 'الإيرادات',
      joined: 'انضم',
      addNewTitle: isEditing ? 'تعديل الطبيب' : 'إضافة طبيب جديد',
      addNewSubtitle: isEditing ? 'تحديث تفاصيل الطبيب' : 'تسجيل طبيب جديد في المنصة',
      fullName: 'الاسم الكامل',
      email: 'البريد الإلكتروني',
      spec: 'التخصص',
      exp: 'سنوات الخبرة',
      clinic: 'اسم العيادة',
      license: 'رقم الترخيص',
      totalDocs: 'إجمالي الأطباء',
      activeDocs: 'الأطباء النشطين',
      pendingDocs: 'بانتظار التحقق',
      thisMonth: 'هذا الشهر',
      activeRate: 'نسبة النشاط',
      awaiting: 'بانتظار الموافقة',
      allSpecs: 'كل التخصصات',
      allStatus: 'كل الحالات',
      loading: 'جاري تحميل الأطباء...',
      sortBy: 'ترتيب حسب'
    }
  }[lang];

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async () => {
    if (!formData.name.trim() || !formData.email.trim() || !formData.specialization.trim() || 
        !formData.experience.trim() || !formData.clinic.trim() || !formData.license.trim()) {
        alert(lang === 'en' ? 'Please fill in all required fields' : 'يرجى ملء جميع الحقول المطلوبة');
        return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
        alert(lang === 'en' ? 'Invalid email format' : 'تنسيق البريد الإلكتروني غير صحيح');
        return;
    }

    setLoading(true);
    try {
      if (isEditing && editId) {
        const updatedDoctor = {
            id: editId,
            ...formData,
            status: 'active'
        };
        await api.admin.updateDoctor(updatedDoctor);
        await fetchDoctors();
        setIsEditing(false);
        setEditId(null);
        alert(lang === 'en' ? 'Doctor updated successfully' : 'تم تحديث بيانات الطبيب بنجاح');
      } else {
        const newDoctor = {
          id: Date.now(),
          name: formData.name,
          email: formData.email,
          specialization: formData.specialization,
          experience: formData.experience,
          joinDate: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
          patients: 0,
          revenue: '$0',
          status: 'active',
          seed: Math.random().toString(36).substring(7),
          clinic: formData.clinic,
          license: formData.license
        };
        await api.admin.addDoctor(newDoctor);
        await fetchDoctors();
        alert(lang === 'en' ? 'Doctor added successfully' : 'تم إضافة الطبيب بنجاح');
      }
      setFormData({ name: '', email: '', specialization: '', experience: '', clinic: '', license: '' });
    } catch (e) {
        console.error(e);
        alert("Operation failed");
    } finally {
        setLoading(false);
    }
  };

  const handleEdit = (doctor: any) => {
    setIsEditing(true);
    setEditId(doctor.id);
    setFormData({
      name: doctor.name,
      email: doctor.email || '',
      specialization: doctor.specialization || '',
      experience: doctor.experience || '',
      clinic: doctor.location || '',
      license: doctor.license || ''
    });
    window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
  };

  const handleDelete = async (id: number | string) => {
    if (confirm(lang === 'en' ? 'Are you sure you want to remove this doctor?' : 'هل أنت متأكد من حذف هذا الطبيب؟')) {
      setLoading(true);
      await api.admin.deleteDoctor(id);
      await fetchDoctors();
      setLoading(false);
    }
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setEditId(null);
    setFormData({ name: '', email: '', specialization: '', experience: '', clinic: '', license: '' });
  };

  const filteredDoctors = doctors.filter((doctor: any) => 
    ((doctor.name || '').toLowerCase().includes(searchTerm.toLowerCase()) || (doctor.email && doctor.email.toLowerCase().includes(searchTerm.toLowerCase()))) &&
    (filterSpecialization ? doctor.specialization === filterSpecialization : true) &&
    (filterStatus ? doctor.status === filterStatus : true)
  ).sort((a, b) => {
    if (a[sortConfig.key] < b[sortConfig.key]) return sortConfig.direction === 'asc' ? -1 : 1;
    if (a[sortConfig.key] > b[sortConfig.key]) return sortConfig.direction === 'asc' ? 1 : -1;
    return 0;
  });

  const specializations = Array.from(new Set(doctors.map((d: any) => d.specialization).filter(Boolean)));

  return (
    <div className="flex bg-gray-50 min-h-screen">
      <Sidebar userType="admin" onNavigate={onNavigate} currentView={View.ADMIN_DOCTORS} />
      <div className="flex-1 md:ms-64 transition-all">
        <TopBar userType="admin" onNavigate={onNavigate} />
        
        <main className="p-8">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h1 className="text-3xl font-bold text-slate-900">{t.title}</h1>
              <p className="text-slate-500 mt-2">{t.subtitle}</p>
            </div>
            <button 
              onClick={() => {
                setIsEditing(false);
                setFormData({ name: '', email: '', specialization: '', experience: '', clinic: '', license: '' });
                window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
              }}
              className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2.5 rounded-xl font-medium hover:bg-blue-700 transition-colors shadow-sm shadow-blue-600/20"
            >
              <Plus className="w-4 h-4" />
              <span>{t.addDoctor}</span>
            </button>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm mb-6 flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="w-5 h-5 text-slate-400 absolute start-3 top-1/2 -translate-y-1/2" />
              <input 
                type="text" 
                placeholder={t.searchPlaceholder}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full ps-10 pe-4 py-2 bg-gray-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
              />
            </div>
            <div className="relative">
              <select 
                value={filterSpecialization}
                onChange={(e) => setFilterSpecialization(e.target.value)}
                className="w-40 px-3 py-2 bg-gray-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 appearance-none"
              >
                <option value="">{t.allSpecs}</option>
                {specializations.map((spec: any, idx: number) => (
                  <option key={idx} value={spec}>{spec}</option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 text-slate-400 absolute end-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
            <div className="relative">
              <select 
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="w-40 px-3 py-2 bg-gray-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 appearance-none"
              >
                <option value="">{t.allStatus}</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
              <ChevronDown className="w-4 h-4 text-slate-400 absolute end-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
            <div className="relative">
               <div className="flex items-center gap-2 border border-slate-200 rounded-xl px-3 py-2 bg-gray-50">
                  <ArrowUpDown className="w-4 h-4 text-slate-500" />
                  <select 
                    value={`${sortConfig.key}-${sortConfig.direction}`}
                    onChange={(e) => {
                       const [key, direction] = e.target.value.split('-');
                       setSortConfig({ key, direction: direction as 'asc' | 'desc' });
                    }}
                    className="bg-transparent text-sm font-medium text-slate-700 focus:outline-none appearance-none"
                  >
                     <option value="name-asc">Name (A-Z)</option>
                     <option value="name-desc">Name (Z-A)</option>
                     <option value="patients-desc">Patients (High-Low)</option>
                     <option value="revenue-desc">Revenue (High-Low)</option>
                  </select>
               </div>
            </div>
          </div>

          {loading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
            </div>
          ) : (
            <div className="space-y-4">
              {filteredDoctors.map((doctor: any) => (
                <div key={doctor.id} className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="flex items-start gap-4">
                      <img 
                        src={doctor.imagePath || `https://api.dicebear.com/7.x/avataaars/svg?seed=${doctor.seed || doctor.name}`} 
                        alt={doctor.name} 
                        className="w-12 h-12 rounded-xl bg-slate-100 object-cover border border-slate-100"
                      />
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-semibold text-slate-900">{doctor.name}</h3>
                          <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${doctor.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>
                            {doctor.status}
                          </span>
                        </div>
                        <p className="text-sm text-slate-500 mb-2">{doctor.specialization} • {doctor.location || doctor.clinic}</p>
                        <div className="flex flex-wrap gap-4 text-xs text-slate-500">
                          <span>{doctor.email}</span>
                          <span className="w-1 h-1 rounded-full bg-slate-300 my-auto"></span>
                          <span>{t.joined} {doctor.joinDate}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-8 md:justify-end">
                      <div className="text-end rtl:text-start">
                        <p className="text-xs text-slate-500 mb-0.5">{t.patients}</p>
                        <p className="font-semibold text-slate-900">{doctor.patients || 0}</p>
                      </div>
                      <div className="text-end rtl:text-start">
                        <p className="text-xs text-slate-500 mb-0.5">{t.revenue}</p>
                        <p className="font-semibold text-slate-900 text-sm rtl:dir-ltr">{doctor.revenue}</p>
                      </div>
                      <div className="flex gap-2">
                        <button onClick={() => handleEdit(doctor)} className="p-2 text-slate-500 hover:bg-slate-50 rounded-lg border border-slate-200 transition-colors">
                          <Pen className="w-4 h-4" />
                        </button>
                        <button onClick={() => handleDelete(doctor.id)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg border border-slate-200 transition-colors">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="mt-12 bg-white rounded-xl border border-slate-200 p-8 shadow-sm">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h2 className="text-2xl font-bold text-slate-900 mb-2">{t.addNewTitle}</h2>
                <p className="text-slate-500">{t.addNewSubtitle}</p>
              </div>
              {isEditing && (
                <button onClick={handleCancelEdit} className="text-red-600 hover:bg-red-50 px-4 py-2 rounded-lg text-sm font-medium transition-colors">
                  {t.cancel}
                </button>
              )}
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">{t.fullName}</label>
                <input 
                  type="text" 
                  name="name"
                  placeholder={t.fullName}
                  value={formData.name}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2.5 bg-gray-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all" 
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">{t.email}</label>
                <input 
                  type="email" 
                  name="email"
                  placeholder={t.email}
                  value={formData.email}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2.5 bg-gray-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all" 
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">{t.spec}</label>
                <input 
                  type="text" 
                  name="specialization"
                  placeholder={t.spec}
                  value={formData.specialization}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2.5 bg-gray-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all" 
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">{t.exp}</label>
                <input 
                  type="text" 
                  name="experience"
                  placeholder={t.exp}
                  value={formData.experience}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2.5 bg-gray-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all" 
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">{t.clinic}</label>
                <input 
                  type="text" 
                  name="clinic"
                  placeholder={t.clinic}
                  value={formData.clinic}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2.5 bg-gray-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all" 
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">{t.license}</label>
                <input 
                  type="text" 
                  name="license"
                  placeholder={t.license}
                  value={formData.license}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2.5 bg-gray-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all" 
                />
              </div>
            </div>
            <button 
              onClick={handleSubmit}
              className={`px-6 py-2.5 text-white font-medium rounded-xl transition-colors shadow-sm ${isEditing ? 'bg-green-600 hover:bg-green-700 shadow-green-600/20' : 'bg-blue-600 hover:bg-blue-700 shadow-blue-600/20'}`}
            >
              {isEditing ? t.updateDoctor : t.addDoctor}
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mt-8">
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
              <div className="flex flex-col gap-1">
                <h3 className="text-sm font-medium text-slate-500">{t.totalDocs}</h3>
                <p className="text-3xl font-bold text-slate-900">{doctors.length}</p>
                <span className="text-xs font-medium text-slate-400 mt-1 rtl:dir-ltr">+28 {t.thisMonth}</span>
              </div>
            </div>
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
              <div className="flex flex-col gap-1">
                <h3 className="text-sm font-medium text-slate-500">{t.activeDocs}</h3>
                <p className="text-3xl font-bold text-green-600">{doctors.filter((d: any) => d.status === 'active').length}</p>
                <span className="text-xs font-medium text-slate-400 mt-1 rtl:dir-ltr">85% {t.activeRate}</span>
              </div>
            </div>
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
              <div className="flex flex-col gap-1">
                <h3 className="text-sm font-medium text-slate-500">{t.pendingDocs}</h3>
                <p className="text-3xl font-bold text-orange-600">8</p>
                <span className="text-xs font-medium text-slate-400 mt-1">{t.awaiting}</span>
              </div>
            </div>
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
              <div className="flex flex-col gap-1">
                <h3 className="text-sm font-medium text-slate-500">{t.revenue}</h3>
                <p className="text-3xl font-bold text-blue-600 rtl:dir-ltr">$24,430</p>
                <span className="text-xs font-medium text-slate-400 mt-1 rtl:dir-ltr">+12% {t.thisMonth}</span>
              </div>
            </div>
          </div>

        </main>
      </div>
    </div>
  );
};

export default AdminDoctors;
