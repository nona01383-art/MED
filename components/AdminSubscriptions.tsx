
import React, { useState, useEffect } from 'react';
import Sidebar from './Sidebar';
import TopBar from './TopBar';
import { View } from '../types';
import { Search, ChevronDown, Clock, Loader2, ArrowUpDown } from 'lucide-react';
import { api } from '../services/api';

interface Props {
  onNavigate: (view: View) => void;
}

const AdminSubscriptions: React.FC<Props> = ({ onNavigate }) => {
  const [lang, setLang] = useState<'en' | 'ar'>(() => 
    (localStorage.getItem('medsync_lang') as 'en' | 'ar') || 'en'
  );

  const [subscriptions, setSubscriptions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [searchTerm, setSearchTerm] = useState('');
  const [filterPlan, setFilterPlan] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [sortConfig, setSortConfig] = useState<{ key: string, direction: 'asc' | 'desc' }>({ key: 'daysLeft', direction: 'asc' });

  useEffect(() => {
    const handleLangChange = () => {
      setLang((localStorage.getItem('medsync_lang') as 'en' | 'ar') || 'en');
    };
    window.addEventListener('languageChange', handleLangChange);
    
    fetchSubscriptions();

    return () => window.removeEventListener('languageChange', handleLangChange);
  }, []);

  const fetchSubscriptions = async () => {
    setLoading(true);
    try {
      const data = await api.admin.getSubscriptions();
      setSubscriptions(data as any[]);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const t = {
    en: {
      title: 'Manage Doctor Subscriptions',
      subtitle: 'Track and control doctor subscription payments',
      searchPlaceholder: 'Search by doctor name or email...',
      plan: 'Plan',
      status: 'Status',
      price: 'Price',
      started: 'Started',
      renews: 'Renews',
      daysLeft: 'Days Left',
      active: 'Active Subscriptions',
      expiring: 'Expiring Soon',
      expired: 'Expired',
      extend: 'Extend',
      cancel: 'Cancel',
      monthlyRev: 'Monthly Revenue',
      ofDoctors: 'of doctors',
      fromSubs: 'From subscriptions',
      next7Days: 'Next 7 days',
      actionNeeded: 'Action needed',
      activeLabel: 'Active',
      expiringLabel: 'Expiring Soon',
      expiredLabel: 'Expired',
      premium: 'Premium',
      enterprise: 'Enterprise',
      basic: 'Basic',
      allPlans: 'All Plans',
      allStatus: 'All Status'
    },
    ar: {
      title: 'إدارة اشتراكات الأطباء',
      subtitle: 'متابعة والتحكم في مدفوعات اشتراكات الأطباء',
      searchPlaceholder: 'ابحث باسم الطبيب أو البريد الإلكتروني...',
      plan: 'الخطة',
      status: 'الحالة',
      price: 'السعر',
      started: 'بدأ في',
      renews: 'يتجدد في',
      daysLeft: 'أيام متبقية',
      active: 'اشتراكات نشطة',
      expiring: 'تنتهي قريباً',
      expired: 'منتهية',
      extend: 'تمديد',
      cancel: 'إلغاء',
      monthlyRev: 'الإيرادات الشهرية',
      ofDoctors: 'من الأطباء',
      fromSubs: 'من الاشتراكات',
      next7Days: 'خلال 7 أيام',
      actionNeeded: 'مطلوب إجراء',
      activeLabel: 'نشط',
      expiringLabel: 'تنتهي قريباً',
      expiredLabel: 'منتهية',
      premium: 'مميز',
      enterprise: 'مؤسسي',
      basic: 'أساسي',
      allPlans: 'كل الخطط',
      allStatus: 'كل الحالات'
    }
  }[lang];

  const handleExtend = async (id: number) => {
    try {
        setLoading(true);
        await api.admin.extendSubscription(id);
        await fetchSubscriptions();
        alert(lang === 'en' ? 'Subscription extended by 30 days' : 'تم تمديد الاشتراك لمدة 30 يوماً');
    } catch (e) {
        alert("Failed to extend subscription");
    } finally {
        setLoading(false);
    }
  };

  const handleCancel = async (id: number) => {
    if (confirm(lang === 'en' ? 'Cancel this subscription?' : 'إلغاء هذا الاشتراك؟')) {
      try {
        setLoading(true);
        await api.admin.cancelSubscription(id);
        await fetchSubscriptions();
      } catch (error) {
        console.error(error);
        alert('Failed to cancel subscription');
      } finally {
        setLoading(false);
      }
    }
  };

  const filteredSubscriptions = subscriptions.filter((sub: any) => 
    ((sub.doctor || '').toLowerCase().includes(searchTerm.toLowerCase()) || (sub.email || '').toLowerCase().includes(searchTerm.toLowerCase())) &&
    (filterPlan ? sub.plan === filterPlan : true) &&
    (filterStatus ? sub.status === filterStatus : true)
  ).sort((a, b) => {
    if (a[sortConfig.key] < b[sortConfig.key]) return sortConfig.direction === 'asc' ? -1 : 1;
    if (a[sortConfig.key] > b[sortConfig.key]) return sortConfig.direction === 'asc' ? 1 : -1;
    return 0;
  });

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'expiring': return 'bg-yellow-100 text-yellow-800'; 
      case 'expired': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPlanColor = (plan: string) => {
    switch(plan) {
      case 'Enterprise': return 'bg-purple-100 text-purple-800';
      case 'Premium': return 'bg-blue-100 text-blue-800';
      case 'Basic': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const translatePlan = (plan: string) => {
    if (plan === 'Premium') return t.premium;
    if (plan === 'Enterprise') return t.enterprise;
    if (plan === 'Basic') return t.basic;
    return plan;
  };

  const translateStatus = (status: string) => {
    if (status === 'active') return t.activeLabel;
    if (status === 'expiring') return t.expiringLabel;
    if (status === 'expired') return t.expiredLabel;
    return status;
  };

  return (
    <div className="flex bg-gray-50 min-h-screen" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      <Sidebar userType="admin" onNavigate={onNavigate} currentView={View.ADMIN_SUBSCRIPTIONS} />
      <div className="flex-1 md:ml-64 md:rtl:mr-64 md:rtl:ml-0 transition-all">
        <TopBar userType="admin" onNavigate={onNavigate} />
        
        <main className="p-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-slate-900">{t.title}</h1>
            <p className="text-slate-500 mt-2">{t.subtitle}</p>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm mb-6 flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="w-5 h-5 text-slate-400 absolute left-3 rtl:right-3 rtl:left-auto top-1/2 -translate-y-1/2" />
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
                value={filterPlan}
                onChange={(e) => setFilterPlan(e.target.value)}
                className="w-40 px-3 py-2 bg-gray-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 appearance-none"
              >
                <option value="">{t.allPlans}</option>
                <option value="Premium">{t.premium}</option>
                <option value="Enterprise">{t.enterprise}</option>
                <option value="Basic">{t.basic}</option>
              </select>
              <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 rtl:right-auto rtl:left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
            <div className="relative">
              <select 
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="w-40 px-3 py-2 bg-gray-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 appearance-none"
              >
                <option value="">{t.allStatus}</option>
                <option value="active">Active</option>
                <option value="expiring">Expiring</option>
                <option value="expired">Expired</option>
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
                     <option value="daysLeft-asc">Days Left (Low-High)</option>
                     <option value="doctor-asc">Doctor (A-Z)</option>
                     <option value="started-desc">Started (Newest)</option>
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
              {filteredSubscriptions.map((sub: any) => (
                <div key={sub.id} className={`bg-white border border-slate-200 rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow ${sub.status === 'expiring' ? 'bg-yellow-50 border-yellow-100' : sub.status === 'expired' ? 'bg-red-50 border-red-100' : ''}`}>
                  <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                    
                    <div className="flex items-center gap-4 flex-1 w-full md:w-auto">
                      <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${sub.seed}`} alt={sub.doctor} className="w-12 h-12 rounded-full bg-white border border-slate-100" />
                      <div>
                         <div className="flex items-center gap-2 mb-1 flex-wrap">
                            <h3 className="font-semibold text-slate-900">{sub.doctor}</h3>
                            <span className={`px-2 py-0.5 rounded-md text-xs font-semibold ${getPlanColor(sub.plan)}`}>{translatePlan(sub.plan)}</span>
                            <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${getStatusColor(sub.status)}`}>
                              {translateStatus(sub.status)}
                            </span>
                         </div>
                         <p className="text-sm text-slate-500">{sub.email}</p>
                         <div className="flex gap-4 text-xs text-slate-500 mt-1">
                            <span>{t.started}: <span className="rtl:dir-ltr inline-block">{sub.started}</span></span>
                            <span>{t.renews}: <span className="rtl:dir-ltr inline-block">{sub.renews}</span></span>
                         </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-8 w-full md:w-auto justify-between md:justify-end">
                       <div className="text-right rtl:text-left">
                          <p className="text-sm text-slate-500 mb-0.5">{t.price}</p>
                          <p className="font-semibold text-slate-900 rtl:dir-ltr">{sub.price}</p>
                       </div>
                       
                       <div className="text-right rtl:text-left w-24">
                          <div className="flex items-center justify-end rtl:justify-start gap-1 text-sm text-slate-500 mb-0.5">
                             <Clock className="w-3 h-3" />
                             <span>{t.daysLeft}</span>
                          </div>
                          <p className={`font-semibold text-right rtl:text-left ${sub.status === 'expired' ? 'text-red-600' : sub.status === 'expiring' ? 'text-yellow-600' : 'text-green-600'}`}>
                             {sub.status === 'expired' ? t.expiredLabel : <span className="rtl:dir-ltr">{sub.daysLeft}d</span>}
                          </p>
                       </div>

                       <div className="flex gap-2">
                          <button 
                            onClick={() => handleExtend(sub.id)}
                            className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
                          >
                            {t.extend}
                          </button>
                          <button 
                            onClick={() => handleCancel(sub.id)}
                            className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 transition-colors"
                          >
                            {t.cancel}
                          </button>
                       </div>
                    </div>

                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mt-8">
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
              <div className="flex flex-col gap-1">
                <h3 className="text-sm font-medium text-slate-500">{t.active}</h3>
                <p className="text-3xl font-bold text-green-600">{subscriptions.filter((s: any) => s.status === 'active').length}</p>
                <span className="text-xs font-medium text-slate-400 mt-1 rtl:dir-ltr">96% {t.ofDoctors}</span>
              </div>
            </div>
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
              <div className="flex flex-col gap-1">
                <h3 className="text-sm font-medium text-slate-500">{t.monthlyRev}</h3>
                <p className="text-3xl font-bold text-slate-900 rtl:dir-ltr">$24,500</p>
                <span className="text-xs font-medium text-slate-400 mt-1">{t.fromSubs}</span>
              </div>
            </div>
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
              <div className="flex flex-col gap-1">
                <h3 className="text-sm font-medium text-slate-500">{t.expiring}</h3>
                <p className="text-3xl font-bold text-yellow-600">{subscriptions.filter((s: any) => s.status === 'expiring').length}</p>
                <span className="text-xs font-medium text-slate-400 mt-1">{t.next7Days}</span>
              </div>
            </div>
             <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
              <div className="flex flex-col gap-1">
                <h3 className="text-sm font-medium text-slate-500">{t.expired}</h3>
                <p className="text-3xl font-bold text-red-600">{subscriptions.filter((s: any) => s.status === 'expired').length}</p>
                <span className="text-xs font-medium text-slate-400 mt-1">{t.actionNeeded}</span>
              </div>
            </div>
          </div>

        </main>
      </div>
    </div>
  );
};

export default AdminSubscriptions;
