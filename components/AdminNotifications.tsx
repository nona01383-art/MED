
import React, { useState, useEffect } from 'react';
import Sidebar from './Sidebar';
import TopBar from './TopBar';
import { View } from '../types';
import { Bell, ChevronDown, Send, CheckCircle2, Clock, Users, Save, Loader2 } from 'lucide-react';
import { api } from '../services/api';

interface Props {
  onNavigate: (view: View) => void;
}

const AdminNotifications: React.FC<Props> = ({ onNavigate }) => {
  const [lang, setLang] = useState<'en' | 'ar'>(() => 
    (localStorage.getItem('medsync_lang') as 'en' | 'ar') || 'en'
  );

  const [history, setHistory] = useState<any[]>([]);
  const [stats, setStats] = useState<any>({ totalSent: 0, thisMonth: 0, avgReadRate: '0%', scheduled: 0 });
  const [loading, setLoading] = useState(true);

  const [formData, setFormData] = useState({
    title: '',
    message: '',
    target: 'All Users',
    type: 'Announcement',
    schedule: 'Now'
  });

  useEffect(() => {
    const handleLangChange = () => {
      setLang((localStorage.getItem('medsync_lang') as 'en' | 'ar') || 'en');
    };
    window.addEventListener('languageChange', handleLangChange);
    
    fetchNotifications();

    return () => window.removeEventListener('languageChange', handleLangChange);
  }, []);

  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const [data, statistics] = await Promise.all([
          api.admin.getNotifications(),
          api.admin.getNotificationStats()
      ]);
      setHistory(data as any[]);
      setStats(statistics);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const t = {
    en: {
      title: 'Group Notifications',
      subtitle: 'Send announcements and updates to users and doctors',
      compose: 'Compose Notification',
      create: 'Create and send a new notification',
      notifTitle: 'Notification Title',
      message: 'Message',
      target: 'Target Audience',
      type: 'Notification Type',
      schedule: 'Schedule',
      selectAudience: 'Select audience',
      selectType: 'Select type',
      selectSchedule: 'Select schedule',
      send: 'Send Notification',
      draft: 'Save as Draft',
      history: 'Notification History',
      sent: 'Sent',
      scheduled: 'Scheduled',
      edit: 'Edit',
      targetLabel: 'Target',
      reads: 'reads',
      pending: 'Pending send',
      allTime: 'All time',
      notifSent: 'Notifications sent',
      openRate: 'Open rate',
      totalSent: 'Total Sent',
      thisMonth: 'This Month',
      avgReadRate: 'Avg Read Rate',
      statsScheduled: 'Scheduled',
      sentStatus: 'Sent',
      scheduledStatus: 'Scheduled',
      draftStatus: 'Draft'
    },
    ar: {
      title: 'الإشعارات الجماعية',
      subtitle: 'إرسال الإعلانات والتحديثات للمستخدمين والأطباء',
      compose: 'إنشاء إشعار',
      create: 'إنشاء وإرسال إشعار جديد',
      notifTitle: 'عنوان الإشعار',
      message: 'الرسالة',
      target: 'الجمهور المستهدف',
      type: 'نوع الإشعار',
      schedule: 'جدولة',
      selectAudience: 'اختر الجمهور',
      selectType: 'اختر النوع',
      selectSchedule: 'اختر الجدولة',
      send: 'إرسال الإشعار',
      draft: 'حفظ كمسودة',
      history: 'سجل الإشعارات',
      sent: 'تم الإرسال',
      scheduled: 'مجدول',
      edit: 'تعديل',
      targetLabel: 'الهدف',
      reads: 'قراءات',
      pending: 'قيد الإرسال',
      allTime: 'كل الوقت',
      notifSent: 'إشعارات مرسلة',
      openRate: 'معدل الفتح',
      totalSent: 'إجمالي المرسل',
      thisMonth: 'هذا الشهر',
      avgReadRate: 'معدل القراءة',
      statsScheduled: 'مجدول',
      sentStatus: 'تم الإرسال',
      scheduledStatus: 'مجدول',
      draftStatus: 'مسودة'
    }
  }[lang];

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSend = async () => {
    if (!formData.title || !formData.message) return;
    const newNotif = {
      id: Date.now(),
      title: formData.title,
      message: formData.message,
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      status: formData.schedule === 'Now' ? 'Sent' : 'Scheduled',
      target: formData.target,
      stats: formData.schedule === 'Now' ? '0 reads (0%)' : 'Pending send'
    };
    
    await api.admin.sendNotification(newNotif);
    await fetchNotifications();
    setFormData({ title: '', message: '', target: 'All Users', type: 'Announcement', schedule: 'Now' });
    alert(lang === 'en' ? 'Notification created successfully!' : 'تم إنشاء الإشعار بنجاح!');
  };

  const handleDraft = async () => {
    if (!formData.title) return;
    const newDraft = {
      id: Date.now(),
      title: formData.title,
      message: formData.message,
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      status: 'Draft',
      target: formData.target,
      stats: '-'
    };
    await api.admin.sendNotification(newDraft);
    await fetchNotifications();
    setFormData({ title: '', message: '', target: 'All Users', type: 'Announcement', schedule: 'Now' });
  };

  const translateStatus = (status: string) => {
    if (status === 'Sent') return t.sentStatus;
    if (status === 'Scheduled') return t.scheduledStatus;
    if (status === 'Draft') return t.draftStatus;
    return status;
  }

  return (
    <div className="flex bg-gray-50 min-h-screen" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      <Sidebar userType="admin" onNavigate={onNavigate} currentView={View.ADMIN_NOTIFICATIONS} />
      <div className="flex-1 md:ml-64 md:rtl:mr-64 md:rtl:ml-0 transition-all">
        <TopBar userType="admin" onNavigate={onNavigate} />
        
        <main className="p-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-slate-900">{t.title}</h1>
            <p className="text-slate-500 mt-2">{t.subtitle}</p>
          </div>

          {/* Compose Notification */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-8 mb-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Bell className="w-6 h-6 text-blue-600" />
              </div>
              <h2 className="text-xl font-bold text-slate-900">{t.compose}</h2>
            </div>
            <p className="text-slate-500 mb-6">{t.create}</p>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">{t.notifTitle}</label>
                <input 
                  type="text" 
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  placeholder="e.g., New Feature Update" 
                  className="w-full px-4 py-2.5 bg-gray-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all" 
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">{t.message}</label>
                <textarea 
                  name="message"
                  value={formData.message}
                  onChange={handleInputChange}
                  placeholder="Enter your notification message..." 
                  className="w-full px-4 py-2.5 bg-gray-50 border border-slate-200 rounded-xl min-h-[120px] focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                ></textarea>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                   <label className="block text-sm font-medium text-slate-700 mb-1">{t.target}</label>
                   <div className="relative">
                     <select 
                        name="target" 
                        value={formData.target} 
                        onChange={handleInputChange}
                        className="w-full px-4 py-2.5 bg-gray-50 border border-slate-200 rounded-xl text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 appearance-none"
                     >
                        <option value="All Users">All Users</option>
                        <option value="All Doctors">All Doctors</option>
                        <option value="Doctors with expiring subscriptions">Expiring Subs</option>
                     </select>
                     <ChevronDown className="w-4 h-4 text-slate-400 absolute right-4 rtl:right-auto rtl:left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                   </div>
                </div>
                <div>
                   <label className="block text-sm font-medium text-slate-700 mb-1">{t.type}</label>
                   <div className="relative">
                     <select 
                        name="type" 
                        value={formData.type} 
                        onChange={handleInputChange}
                        className="w-full px-4 py-2.5 bg-gray-50 border border-slate-200 rounded-xl text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 appearance-none"
                     >
                        <option value="Announcement">Announcement</option>
                        <option value="Update">Update</option>
                        <option value="Alert">Alert</option>
                     </select>
                     <ChevronDown className="w-4 h-4 text-slate-400 absolute right-4 rtl:right-auto rtl:left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                   </div>
                </div>
                <div>
                   <label className="block text-sm font-medium text-slate-700 mb-1">{t.schedule}</label>
                   <div className="relative">
                     <select 
                        name="schedule" 
                        value={formData.schedule} 
                        onChange={handleInputChange}
                        className="w-full px-4 py-2.5 bg-gray-50 border border-slate-200 rounded-xl text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 appearance-none"
                     >
                        <option value="Now">Send Now</option>
                        <option value="Later">Schedule Later</option>
                     </select>
                     <ChevronDown className="w-4 h-4 text-slate-400 absolute right-4 rtl:right-auto rtl:left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                   </div>
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                 <button 
                    onClick={handleSend}
                    className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 transition-colors shadow-sm shadow-blue-600/20"
                 >
                    <Send className="w-4 h-4 rtl:ml-2 rtl:mr-0 rtl:rotate-180" />
                    {t.send}
                 </button>
                 <button 
                    onClick={handleDraft}
                    className="px-6 py-2.5 bg-white border border-slate-200 text-slate-700 rounded-xl font-medium hover:bg-slate-50 transition-colors flex items-center gap-2"
                 >
                    <Save className="w-4 h-4" /> {t.draft}
                 </button>
              </div>
            </div>
          </div>

          <h2 className="text-2xl font-bold text-slate-900 mb-6">{t.history}</h2>
          
          {loading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="w-10 h-10 animate-spin text-blue-600" />
            </div>
          ) : (
            <div className="space-y-4">
              {history.map((item: any) => (
                 <div key={item.id} className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
                    <div className="flex justify-between items-start mb-2">
                       <div className="flex items-center gap-3">
                          <h3 className="font-semibold text-slate-900">{item.title}</h3>
                          <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                              item.status === 'Sent' ? 'bg-green-100 text-green-700' : 
                              item.status === 'Draft' ? 'bg-gray-100 text-gray-700' :
                              'bg-blue-100 text-blue-800'
                          }`}>
                             {translateStatus(item.status)}
                          </span>
                       </div>
                       <span className="text-xs text-slate-500 rtl:dir-ltr">{item.date}</span>
                    </div>
                    <p className="text-sm text-slate-500 mb-4">{item.message}</p>
                    
                    <div className="flex items-center gap-6 text-sm text-slate-500 border-t border-slate-100 pt-4">
                       <div className="flex items-center gap-2">
                          <Users className="w-4 h-4" />
                          <span>{t.targetLabel}: {item.target}</span>
                       </div>
                       {item.status === 'Sent' && (
                          <>
                          <div className="flex items-center gap-2">
                             <Bell className="w-4 h-4" />
                             <span>{stats.totalSent} {t.sent}</span> 
                          </div>
                          <div className="flex items-center gap-2">
                             <CheckCircle2 className="w-4 h-4" />
                             <span className="rtl:dir-ltr">{item.stats}</span>
                          </div>
                          </>
                       )}
                    </div>
                    
                    {(item.status === 'Scheduled' || item.status === 'Draft') && (
                       <div className="mt-4">
                          <button className="px-3 py-1 border border-slate-200 rounded-lg text-xs font-medium text-slate-600 hover:bg-slate-50">{t.edit}</button>
                       </div>
                    )}
                 </div>
              ))}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mt-8">
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
               <h3 className="text-sm font-medium text-slate-500">{t.totalSent}</h3>
               <p className="text-3xl font-bold text-slate-900">{stats.totalSent}</p>
               <p className="text-xs text-slate-500 mt-1">{t.allTime}</p>
            </div>
             <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
               <h3 className="text-sm font-medium text-slate-500">{t.thisMonth}</h3>
               <p className="text-3xl font-bold text-slate-900">{stats.thisMonth}</p>
               <p className="text-xs text-slate-500 mt-1">{t.notifSent}</p>
            </div>
             <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
               <h3 className="text-sm font-medium text-slate-500">{t.avgReadRate}</h3>
               <p className="text-3xl font-bold text-green-600 rtl:dir-ltr">{stats.avgReadRate}</p>
               <p className="text-xs text-slate-500 mt-1">{t.openRate}</p>
            </div>
             <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
               <h3 className="text-sm font-medium text-slate-500">{t.statsScheduled}</h3>
               <p className="text-3xl font-bold text-blue-600">{stats.scheduled}</p>
               <p className="text-xs text-slate-500 mt-1">{t.pending}</p>
            </div>
          </div>

        </main>
      </div>
    </div>
  );
};

export default AdminNotifications;
