
import React, { useState, useEffect } from 'react';
import Sidebar from './Sidebar';
import TopBar from './TopBar';
import { View } from '../types';
import { Plus, Search, ChevronDown, Pen, Trash2, Loader2, ArrowUpDown } from 'lucide-react';
import { api } from '../services/api';

interface Props {
  onNavigate: (view: View) => void;
}

const AdminUsers: React.FC<Props> = ({ onNavigate }) => {
  const [lang, setLang] = useState<'en' | 'ar'>(() => 
    (localStorage.getItem('medsync_lang') as 'en' | 'ar') || 'en'
  );

  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    age: '',
    address: '',
    city: ''
  });

  const [isEditing, setIsEditing] = useState(false);
  const [editId, setEditId] = useState<number | string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [sortConfig, setSortConfig] = useState<{ key: string, direction: 'asc' | 'desc' }>({ key: 'name', direction: 'asc' });

  useEffect(() => {
    const handleLangChange = () => {
      setLang((localStorage.getItem('medsync_lang') as 'en' | 'ar') || 'en');
    };
    window.addEventListener('languageChange', handleLangChange);
    
    fetchUsers();

    return () => window.removeEventListener('languageChange', handleLangChange);
  }, []);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const data = await api.admin.getAllUsers();
      setUsers(data as any[]);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const t = {
    en: {
      title: 'Manage Users',
      subtitle: 'View and manage all registered users',
      addUser: 'Add User',
      updateUser: 'Update User',
      cancel: 'Cancel',
      searchPlaceholder: 'Search user by name or email...',
      status: 'Status',
      joinDate: 'Join Date',
      joined: 'Joined',
      appointments: 'Appointments',
      lastActive: 'Last Active',
      addNewTitle: isEditing ? 'Edit User' : 'Add New User',
      addNewSubtitle: isEditing ? 'Update user details' : 'Register a new user on the platform',
      fullName: 'Full Name',
      email: 'Email Address',
      phone: 'Phone Number',
      age: 'Age',
      address: 'Address',
      city: 'City',
      totalUsers: 'Total Users',
      activeUsers: 'Active Users',
      suspendedUsers: 'Suspended Users',
      newSignups: 'This Week Signups',
      thisMonth: 'this month',
      activeRate: 'active',
      underReview: 'Under review',
      newReg: 'New registrations',
      allStatus: 'All Status'
    },
    ar: {
      title: 'إدارة المستخدمين',
      subtitle: 'عرض وإدارة جميع المستخدمين المسجلين',
      addUser: 'إضافة مستخدم',
      updateUser: 'تحديث المستخدم',
      cancel: 'إلغاء',
      searchPlaceholder: 'ابحث عن مستخدم بالاسم أو البريد...',
      status: 'الحالة',
      joinDate: 'تاريخ الانضمام',
      joined: 'انضم',
      appointments: 'المواعيد',
      lastActive: 'آخر نشاط',
      addNewTitle: isEditing ? 'تعديل المستخدم' : 'إضافة مستخدم جديد',
      addNewSubtitle: isEditing ? 'تحديث تفاصيل المستخدم' : 'تسجيل مستخدم جديد في المنصة',
      fullName: 'الاسم الكامل',
      email: 'البريد الإلكتروني',
      phone: 'رقم الهاتف',
      age: 'العمر',
      address: 'العنوان',
      city: 'المدينة',
      totalUsers: 'إجمالي المستخدمين',
      activeUsers: 'المستخدمين النشطين',
      suspendedUsers: 'المستخدمين الموقوفين',
      newSignups: 'تسجيلات هذا الأسبوع',
      thisMonth: 'هذا الشهر',
      activeRate: 'نشط',
      underReview: 'قيد المراجعة',
      newReg: 'تسجيلات جديدة',
      allStatus: 'كل الحالات'
    }
  }[lang];

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    if (name === 'phone') {
        setFormData(prev => ({ ...prev, [name]: value.replace(/[^0-9]/g, '') }));
    } else {
        setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async () => {
    if (!formData.name.trim() || !formData.email.trim() || !formData.phone.trim() || 
        !formData.age || !formData.address.trim() || !formData.city.trim()) {
        alert(lang === 'en' ? 'Please fill in all required fields' : 'يرجى ملء جميع الحقول المطلوبة');
        return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
        alert(lang === 'en' ? 'Invalid email format' : 'تنسيق البريد الإلكتروني غير صحيح');
        return;
    }

    if (formData.phone.length < 10) {
        alert(lang === 'en' ? 'Phone number must be at least 10 digits' : 'يجب أن يكون رقم الهاتف 10 أرقام على الأقل');
        return;
    }

    if (isNaN(parseInt(formData.age)) || parseInt(formData.age) <= 0) {
        alert(lang === 'en' ? 'Please enter a valid age' : 'يرجى إدخال عمر صحيح');
        return;
    }

    setLoading(true);
    try {
      if (isEditing && editId) {
        const updatedUser = {
            id: editId,
            ...formData,
            age: parseInt(formData.age) || 0,
            status: 'active'
        };
        await api.admin.updateUser(updatedUser);
        await fetchUsers();
        setIsEditing(false);
        setEditId(null);
        alert(lang === 'en' ? 'User updated successfully' : 'تم تحديث المستخدم بنجاح');
      } else {
        const newUser = {
          id: Date.now(),
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          joinDate: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
          appointments: 0,
          lastActive: 'Just now',
          status: 'active',
          seed: Math.random().toString(36).substring(7),
          age: parseInt(formData.age) || 0,
          address: formData.address,
          city: formData.city
        };
        await api.admin.addUser(newUser);
        await fetchUsers();
        alert(lang === 'en' ? 'User added successfully' : 'تم إضافة المستخدم بنجاح');
      }
      setFormData({ name: '', email: '', phone: '', age: '', address: '', city: '' });
    } catch (e) {
        console.error(e);
        alert("Operation failed");
    } finally {
        setLoading(false);
    }
  };

  const handleEdit = (user: any) => {
    setIsEditing(true);
    setEditId(user.id);
    setFormData({
      name: user.name,
      email: user.email,
      phone: user.phone,
      age: user.age ? user.age.toString() : '',
      address: user.address || '',
      city: user.city || ''
    });
    window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
  };

  const handleDelete = async (id: number | string) => {
    if (confirm(lang === 'en' ? 'Are you sure you want to remove this user?' : 'هل أنت متأكد من حذف هذا المستخدم؟')) {
      setLoading(true);
      await api.admin.deleteUser(id);
      await fetchUsers();
      setLoading(false);
    }
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setEditId(null);
    setFormData({ name: '', email: '', phone: '', age: '', address: '', city: '' });
  };

  const filteredUsers = users.filter((user: any) => 
    ((user.name || '').toLowerCase().includes(searchTerm.toLowerCase()) || (user.email || '').toLowerCase().includes(searchTerm.toLowerCase())) &&
    (filterStatus ? user.status === filterStatus : true)
  ).sort((a, b) => {
    if (a[sortConfig.key] < b[sortConfig.key]) return sortConfig.direction === 'asc' ? -1 : 1;
    if (a[sortConfig.key] > b[sortConfig.key]) return sortConfig.direction === 'asc' ? 1 : -1;
    return 0;
  });

  return (
    <div className="flex bg-gray-50 min-h-screen">
      <Sidebar userType="admin" onNavigate={onNavigate} currentView={View.ADMIN_USERS} />
      <div className="flex-1 md:ml-64 md:rtl:mr-64 md:rtl:ml-0 transition-all">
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
                setFormData({ name: '', email: '', phone: '', age: '', address: '', city: '' });
                window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
              }}
              className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2.5 rounded-xl font-medium hover:bg-blue-700 transition-colors shadow-sm shadow-blue-600/20"
            >
              <Plus className="w-4 h-4" />
              <span>{t.addUser}</span>
            </button>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm mb-6 flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="w-5 h-5 text-slate-400 absolute left-3 rtl:right-3 top-1/2 -translate-y-1/2" />
              <input 
                type="text" 
                placeholder={t.searchPlaceholder}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 rtl:pr-10 rtl:pl-4 pr-4 py-2 bg-gray-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
              />
            </div>
            <div className="relative">
              <select 
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="w-40 px-3 py-2 bg-gray-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 appearance-none"
              >
                <option value="">{t.allStatus}</option>
                <option value="active">Active</option>
                <option value="suspended">Suspended</option>
              </select>
              <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 rtl:right-auto rtl:left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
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
                     <option value="joinDate-desc">Newest First</option>
                     <option value="appointments-desc">Most Appointments</option>
                  </select>
               </div>
            </div>
          </div>

          {loading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="w-10 h-10 animate-spin text-blue-600" />
            </div>
          ) : (
            <div className="space-y-4">
              {filteredUsers.map((user: any) => (
                <div key={user.id} className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="flex items-start gap-4">
                      <img 
                        src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user.seed || user.name}`} 
                        alt={user.name} 
                        className="w-12 h-12 rounded-xl bg-slate-100 object-cover border border-slate-100"
                      />
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-semibold text-slate-900">{user.name}</h3>
                          <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${user.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-800'}`}>
                            {user.status}
                          </span>
                        </div>
                        <p className="text-sm text-slate-500 mb-2">{user.email}</p>
                        <div className="flex flex-wrap gap-4 text-xs text-slate-500">
                          <span>{user.phone}</span>
                          <span className="w-1 h-1 rounded-full bg-slate-300 my-auto"></span>
                          <span>{t.joined} {user.joinDate}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-8 md:justify-end">
                      <div className="text-right rtl:text-left">
                        <p className="text-xs text-slate-500 mb-0.5">{t.appointments}</p>
                        <p className="font-semibold text-slate-900">{user.appointments}</p>
                      </div>
                      <div className="text-right rtl:text-left">
                        <p className="text-xs text-slate-500 mb-0.5">{t.lastActive}</p>
                        <p className="font-semibold text-slate-900 text-sm">{user.lastActive}</p>
                      </div>
                      <div className="flex gap-2">
                        <button onClick={() => handleEdit(user)} className="p-2 text-slate-500 hover:bg-slate-50 rounded-lg border border-slate-200 transition-colors">
                          <Pen className="w-4 h-4" />
                        </button>
                        <button onClick={() => handleDelete(user.id)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg border border-slate-200 transition-colors">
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
                <label className="block text-sm font-medium text-slate-700 mb-2">{t.phone}</label>
                <input 
                  type="tel" 
                  name="phone"
                  placeholder={t.phone}
                  value={formData.phone}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2.5 bg-gray-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all" 
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">{t.age}</label>
                <input 
                  type="number" 
                  name="age"
                  placeholder={t.age}
                  value={formData.age}
                  onChange={handleInputChange}
                  onKeyDown={(e) => ["e", "E", "+", "-"].includes(e.key) && e.preventDefault()}
                  className="w-full px-4 py-2.5 bg-gray-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all" 
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">{t.address}</label>
                <input 
                  type="text" 
                  name="address"
                  placeholder={t.address}
                  value={formData.address}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2.5 bg-gray-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all" 
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">{t.city}</label>
                <input 
                  type="text" 
                  name="city"
                  placeholder={t.city}
                  value={formData.city}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2.5 bg-gray-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all" 
                />
              </div>
            </div>
            <button 
              onClick={handleSubmit}
              className={`px-6 py-2.5 text-white font-medium rounded-xl transition-colors shadow-sm ${isEditing ? 'bg-green-600 hover:bg-green-700 shadow-green-600/20' : 'bg-blue-600 hover:bg-blue-700 shadow-blue-600/20'}`}
            >
              {isEditing ? t.updateUser : t.addUser}
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mt-8">
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
              <div className="flex flex-col gap-1">
                <h3 className="text-sm font-medium text-slate-500">{t.totalUsers}</h3>
                <p className="text-3xl font-bold text-slate-900">{users.length}</p>
                <span className="text-xs font-medium text-slate-400 mt-1 rtl:dir-ltr">+145 {t.thisMonth}</span>
              </div>
            </div>
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
              <div className="flex flex-col gap-1">
                <h3 className="text-sm font-medium text-slate-500">{t.activeUsers}</h3>
                <p className="text-3xl font-bold text-green-600">{users.filter((u: any) => u.status === 'active').length}</p>
                <span className="text-xs font-medium text-slate-400 mt-1 rtl:dir-ltr">95.6% {t.activeRate}</span>
              </div>
            </div>
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
              <div className="flex flex-col gap-1">
                <h3 className="text-sm font-medium text-slate-500">{t.suspendedUsers}</h3>
                <p className="text-3xl font-bold text-red-600">{users.filter((u: any) => u.status === 'suspended').length}</p>
                <span className="text-xs font-medium text-slate-400 mt-1">{t.underReview}</span>
              </div>
            </div>
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
              <div className="flex flex-col gap-1">
                <h3 className="text-sm font-medium text-slate-500">{t.newSignups}</h3>
                <p className="text-3xl font-bold text-blue-600">42</p>
                <span className="text-xs font-medium text-slate-400 mt-1">{t.newReg}</span>
              </div>
            </div>
          </div>

        </main>
      </div>
    </div>
  );
};

export default AdminUsers;
