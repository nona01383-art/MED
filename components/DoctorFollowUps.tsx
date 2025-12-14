
import React, { useState, useEffect } from 'react';
import Sidebar from './Sidebar';
import TopBar from './TopBar';
import { View } from '../types';
import { ChevronDown, Pen, Trash2, Tag, Calendar, Clock, Plus, RefreshCw, Loader2, Check, X, FileText } from 'lucide-react';
import { api } from '../services/api';

interface Props {
  onNavigate: (view: View) => void;
}

const DoctorFollowUps: React.FC<Props> = ({ onNavigate }) => {
  const [lang, setLang] = useState<'en' | 'ar'>(() => 
    (localStorage.getItem('medsync_lang') as 'en' | 'ar') || 'en'
  );

  const [followUps, setFollowUps] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<{[key: string]: boolean}>({});

  const [newFollowUp, setNewFollowUp] = useState({
    name: '',
    type: '',
    date: '',
    time: '',
    pricing: 'Free',
    notes: ''
  });

  const [editId, setEditId] = useState<number | null>(null);
  const [viewNote, setViewNote] = useState<string | null>(null);

  useEffect(() => {
    const handleLangChange = () => {
      setLang((localStorage.getItem('medsync_lang') as 'en' | 'ar') || 'en');
    };
    window.addEventListener('languageChange', handleLangChange);
    
    fetchFollowUps();

    return () => window.removeEventListener('languageChange', handleLangChange);
  }, []);

  const fetchFollowUps = async () => {
    setLoading(true);
    try {
      const data = await api.doctor.getFollowUps();
      setFollowUps(data as any[]);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSchedule = async () => {
    if (!newFollowUp.name || !newFollowUp.date || !newFollowUp.time) {
      alert(lang === 'en' ? 'Please fill in all fields' : 'يرجى ملء جميع الحقول');
      return;
    }

    // Format Date for Display (e.g. "Dec 20, 2024")
    const dateObj = new Date(newFollowUp.date);
    const displayDate = dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

    // Format Time for Display (e.g. "09:00 AM")
    const [h, m] = newFollowUp.time.split(':');
    const hour = parseInt(h, 10);
    const modifier = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    const displayTime = `${String(displayHour).padStart(2, '0')}:${m} ${modifier}`;

    try {
        if (editId !== null) {
            // Edit Mode
            const currentItem = followUps.find(f => f.id === editId);
            if (!currentItem) return;

            const updatedItem = {
                ...currentItem,
                name: newFollowUp.name,
                type: newFollowUp.type,
                date: displayDate,
                time: displayTime,
                discount: newFollowUp.pricing,
                notes: newFollowUp.notes,
                seed: newFollowUp.name.toLowerCase().replace(/\s/g, ''),
                // Keep original date if available, or update it
                origDate: currentItem.origDate || displayDate, 
                status: currentItem.status // Maintain status unless specifically changing
            };
            
            // Update via API
            await api.doctor.updateFollowUp(updatedItem);
            
            // Update Local State
            setFollowUps(prev => prev.map(item => item.id === editId ? updatedItem : item));
            
            alert(lang === 'en' ? 'Follow-up updated successfully!' : 'تم تحديث المتابعة بنجاح!');
            setEditId(null);
        } else {
            // Create Mode
            const item = {
                id: Date.now(),
                name: newFollowUp.name,
                type: newFollowUp.type || 'General Follow-up',
                date: displayDate,
                time: displayTime,
                origDate: 'Today',
                discount: newFollowUp.pricing,
                seed: newFollowUp.name.toLowerCase().replace(/\s/g, ''),
                notes: newFollowUp.notes,
                status: 'scheduled'
            };
            
            await api.doctor.addFollowUp(item);
            setFollowUps(prev => [item, ...prev]);
            alert(lang === 'en' ? 'Follow-up scheduled successfully!' : 'تم جدولة المتابعة بنجاح!');
        }
        // Reset form
        setNewFollowUp({ name: '', type: '', date: '', time: '', pricing: 'Free', notes: '' });
    } catch (e) {
        console.error(e);
        alert('Operation failed');
    }
  };

  const handleEdit = (item: any) => {
    setEditId(item.id);
    
    // Parse Date for Input (YYYY-MM-DD)
    const dateObj = new Date(item.date);
    let dateStr = '';
    if (!isNaN(dateObj.getTime())) {
       const yyyy = dateObj.getFullYear();
       const mm = String(dateObj.getMonth() + 1).padStart(2, '0');
       const dd = String(dateObj.getDate()).padStart(2, '0');
       dateStr = `${yyyy}-${mm}-${dd}`;
    } else {
        // Fallback or try to parse manual string if needed, mostly the display date works with Date()
        dateStr = new Date().toISOString().split('T')[0];
    }
    
    // Parse Time for Input (HH:MM 24h)
    let timeStr = '';
    if (item.time && (item.time.includes('AM') || item.time.includes('PM'))) {
        const [timePart, modifier] = item.time.split(' ');
        let [hours, minutes] = timePart.split(':');
        if (hours === '12') hours = '00';
        if (modifier === 'PM') hours = String(parseInt(hours, 10) + 12);
        timeStr = `${String(hours).padStart(2, '0')}:${minutes}`;
    } else {
        timeStr = item.time || '';
    }

    setNewFollowUp({
      name: item.name,
      type: item.type,
      date: dateStr,
      time: timeStr,
      pricing: item.discount,
      notes: item.notes || ''
    });
    
    // Scroll to top to show form
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id: number) => {
    if (window.confirm(lang === 'en' ? 'Are you sure you want to delete this follow-up?' : 'هل أنت متأكد من حذف هذه المتابعة؟')) {
      setActionLoading(prev => ({ ...prev, [`delete-${id}`]: true }));
      try {
        await api.doctor.deleteFollowUp(id);
        setFollowUps(prev => prev.filter(item => item.id !== id));
      } catch (error) {
        console.error("Delete failed", error);
        alert(lang === 'en' ? 'Failed to delete item' : 'فشل حذف العنصر');
      } finally {
        setActionLoading(prev => ({ ...prev, [`delete-${id}`]: false }));
      }
    }
  };

  const handleComplete = async (item: any) => {
    if(window.confirm(lang === 'en' ? 'Mark as completed?' : 'تحديد كمكتمل؟')) {
        setActionLoading(prev => ({ ...prev, [`complete-${item.id}`]: true }));
        try {
            const updated = { ...item, status: 'completed' };
            await api.doctor.updateFollowUp(updated);
            setFollowUps(prev => prev.map(i => i.id === item.id ? updated : i));
        } catch (error) {
            console.error("Update failed", error);
        } finally {
            setActionLoading(prev => ({ ...prev, [`complete-${item.id}`]: false }));
        }
    }
  };

  const cancelEditMode = () => {
    setEditId(null);
    setNewFollowUp({ name: '', type: '', date: '', time: '', pricing: 'Free', notes: '' });
  };

  // Metrics Calculation
  const scheduledList = followUps.filter(f => f.status === 'scheduled');
  const completedList = followUps.filter(f => f.status === 'completed');
  
  const calculateRevenue = () => {
      // Calculate revenue from COMPLETED follow-ups
      return completedList.reduce((acc, curr) => {
          let amount = 0;
          const basePrice = 150; // Base visit price assumption
          if (curr.discount === 'Free') amount = 0;
          else if (curr.discount === '30% Discount') amount = basePrice * 0.7;
          else if (curr.discount === '50% Discount') amount = basePrice * 0.5;
          else amount = basePrice;
          return acc + amount;
      }, 0);
  };

  const revenue = Math.round(calculateRevenue());
  const freeCount = followUps.filter(f => f.discount === 'Free').length;

  const t = {
    en: {
      title: 'Follow-up Appointments',
      subtitle: 'Manage follow-up visits with special pricing options',
      scheduleNew: 'Schedule New Follow-up',
      editFollowUp: 'Edit Follow-up',
      createFollowUp: 'Create a follow-up appointment for a patient',
      updateFollowUp: 'Update existing follow-up details',
      selectPatient: 'Patient Name',
      choosePatient: 'Enter patient name',
      followUpType: 'Follow-up Type',
      typePlaceholder: 'e.g., Medication Review',
      schedDate: 'Scheduled Date',
      time: 'Time',
      pricingOption: 'Pricing Option',
      selectOption: 'Select option',
      notes: 'Notes',
      notesPlaceholder: 'Any special notes',
      scheduleBtn: 'Schedule Follow-up',
      updateBtn: 'Update Follow-up',
      scheduledList: 'Scheduled Follow-ups',
      origVisit: 'Original visit',
      free: 'Free',
      discount: 'Discount',
      completed: 'Completed Follow-ups',
      viewNotes: 'View Notes',
      metricsScheduled: 'Scheduled Follow-ups',
      metricsRev: 'Total Revenue',
      metricsFree: 'Free Follow-ups',
      upcomingAppts: 'Pending appointments',
      fromFollowUps: 'From follow-ups',
      scheduledFree: 'Scheduled as free',
      cancelEdit: 'Cancel Edit',
      complete: 'Mark as Completed',
      modalTitle: 'Follow-up Notes',
      close: 'Close'
    },
    ar: {
      title: 'مواعيد المتابعة',
      subtitle: 'إدارة زيارات المتابعة مع خيارات تسعير خاصة',
      scheduleNew: 'جدولة متابعة جديدة',
      editFollowUp: 'تعديل المتابعة',
      createFollowUp: 'إنشاء موعد متابعة لمريض',
      updateFollowUp: 'تحديث تفاصيل المتابعة الحالية',
      selectPatient: 'اسم المريض',
      choosePatient: 'أدخل اسم المريض',
      followUpType: 'نوع المتابعة',
      typePlaceholder: 'مثال: مراجعة الأدوية',
      schedDate: 'تاريخ الموعد',
      time: 'الوقت',
      pricingOption: 'خيار التسعير',
      selectOption: 'اختر خيار',
      notes: 'ملاحظات',
      notesPlaceholder: 'أي ملاحظات خاصة',
      scheduleBtn: 'جدولة المتابعة',
      updateBtn: 'تحديث المتابعة',
      scheduledList: 'متابعات مجدولة',
      origVisit: 'الزيارة الأصلية',
      free: 'مجاني',
      discount: 'خصم',
      completed: 'متابعات مكتملة',
      viewNotes: 'عرض الملاحظات',
      metricsScheduled: 'متابعات مجدولة',
      metricsRev: 'إجمالي الإيرادات',
      metricsFree: 'متابعات مجانية',
      upcomingAppts: 'مواعيد معلقة',
      fromFollowUps: 'من المتابعات',
      scheduledFree: 'مجدولة كمجانية',
      cancelEdit: 'إلغاء التعديل',
      complete: 'تحديد كمكتمل',
      modalTitle: 'ملاحظات المتابعة',
      close: 'إغلاق'
    }
  }[lang];

  return (
    <div className="flex bg-gray-50 min-h-screen" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      <Sidebar userType="doctor" onNavigate={onNavigate} currentView={View.DOCTOR_FOLLOW_UPS} />
      <div className="flex-1 md:ml-64 md:rtl:mr-64 md:rtl:ml-0 transition-all">
        <TopBar userType="doctor" onNavigate={onNavigate} />
        
        <main className="p-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-slate-900">{t.title}</h1>
            <p className="text-slate-500 mt-2">{t.subtitle}</p>
          </div>

          {/* Schedule/Edit Form */}
          <div className={`bg-white rounded-xl border ${editId !== null ? 'border-blue-300 ring-2 ring-blue-100' : 'border-slate-200'} shadow-sm p-8 mb-8 transition-all`}>
             <div className="flex justify-between items-center mb-2">
                <h2 className="text-xl font-bold text-slate-900">{editId !== null ? t.editFollowUp : t.scheduleNew}</h2>
                {editId !== null && (
                  <button 
                    onClick={cancelEditMode}
                    className="text-sm text-red-600 hover:bg-red-50 px-3 py-1 rounded-lg transition-colors"
                  >
                    {t.cancelEdit}
                  </button>
                )}
             </div>
             <p className="text-slate-500 mb-6">{editId !== null ? t.updateFollowUp : t.createFollowUp}</p>
             
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div>
                   <label className="block text-sm font-medium text-slate-700 mb-2">{t.selectPatient}</label>
                   <input 
                      type="text" 
                      value={newFollowUp.name}
                      onChange={(e) => setNewFollowUp({...newFollowUp, name: e.target.value})}
                      placeholder={t.choosePatient} 
                      className="w-full px-4 py-2.5 bg-gray-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500" 
                   />
                </div>
                <div>
                   <label className="block text-sm font-medium text-slate-700 mb-2">{t.followUpType}</label>
                   <input 
                      type="text" 
                      value={newFollowUp.type}
                      onChange={(e) => setNewFollowUp({...newFollowUp, type: e.target.value})}
                      placeholder={t.typePlaceholder} 
                      className="w-full px-4 py-2.5 bg-gray-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500" 
                   />
                </div>
                <div>
                   <label className="block text-sm font-medium text-slate-700 mb-2">{t.schedDate}</label>
                   <input 
                      type="date" 
                      value={newFollowUp.date}
                      onChange={(e) => setNewFollowUp({...newFollowUp, date: e.target.value})}
                      className="w-full px-4 py-2.5 bg-gray-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500" 
                   />
                </div>
                <div>
                   <label className="block text-sm font-medium text-slate-700 mb-2">{t.time}</label>
                   <input 
                      type="time" 
                      value={newFollowUp.time}
                      onChange={(e) => setNewFollowUp({...newFollowUp, time: e.target.value})}
                      className="w-full px-4 py-2.5 bg-gray-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500" 
                   />
                </div>
                <div>
                   <label className="block text-sm font-medium text-slate-700 mb-2">{t.pricingOption}</label>
                   <div className="relative">
                     <select 
                        value={newFollowUp.pricing}
                        onChange={(e) => setNewFollowUp({...newFollowUp, pricing: e.target.value})}
                        className="w-full px-4 py-2.5 bg-gray-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 appearance-none"
                     >
                        <option value="Free">Free</option>
                        <option value="30% Discount">30% Discount</option>
                        <option value="50% Discount">50% Discount</option>
                        <option value="Standard">Standard</option>
                     </select>
                     <ChevronDown className="w-4 h-4 text-slate-400 absolute right-4 rtl:right-auto rtl:left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                   </div>
                </div>
                <div>
                   <label className="block text-sm font-medium text-slate-700 mb-2">{t.notes}</label>
                   <input 
                      type="text" 
                      value={newFollowUp.notes}
                      onChange={(e) => setNewFollowUp({...newFollowUp, notes: e.target.value})}
                      placeholder={t.notesPlaceholder} 
                      className="w-full px-4 py-2.5 bg-gray-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500" 
                   />
                </div>
             </div>
             
             <button 
                onClick={handleSchedule}
                className={`px-6 py-2.5 text-white font-medium rounded-xl transition-colors shadow-sm flex items-center gap-2 ${editId !== null ? 'bg-green-600 hover:bg-green-700' : 'bg-blue-600 hover:bg-blue-700 shadow-blue-600/20'}`}
             >
                {editId !== null ? <RefreshCw className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                {editId !== null ? t.updateBtn : t.scheduleBtn}
             </button>
          </div>

          <h2 className="text-2xl font-bold text-slate-900 mb-6">{t.scheduledList} ({scheduledList.length})</h2>
          
          {loading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="w-10 h-10 animate-spin text-blue-600" />
            </div>
          ) : (
            <div className="space-y-4">
               {scheduledList.length > 0 ? scheduledList.map((item) => (
                  <div key={item.id} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow animate-in fade-in slide-in-from-bottom-2 duration-300">
                     <div className="flex flex-col md:flex-row justify-between gap-6 items-start">
                        <div className="flex gap-4">
                           <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${item.seed}`} alt={item.name} className="w-12 h-12 rounded-full bg-slate-100" />
                           <div>
                              <div className="flex items-center gap-2 mb-1">
                                 <h3 className="font-semibold text-slate-900">{item.name}</h3>
                                 <span className="px-2 py-0.5 bg-slate-100 text-slate-600 text-xs font-medium rounded border border-slate-200">Follow-up</span>
                              </div>
                              <p className="text-sm text-slate-500 mb-2">{item.type}</p>
                              <div className="flex flex-wrap gap-4 text-xs text-slate-500">
                                 <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {item.date}</span>
                                 <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> <span className="rtl:dir-ltr">{item.time}</span></span>
                              </div>
                              <p className="text-xs text-slate-400 mt-1">{t.origVisit}: {item.origDate}</p>
                              <div className="mt-2">
                                 <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium ${item.discount === 'Free' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'}`}>
                                    <Tag className="w-3 h-3" /> {item.discount === 'Free' ? t.free : item.discount}
                                 </span>
                              </div>
                           </div>
                        </div>
                        <div className="flex gap-2">
                           <button 
                             onClick={() => handleComplete(item)}
                             disabled={actionLoading[`complete-${item.id}`]}
                             className={`p-2 rounded-lg border transition-colors ${actionLoading[`complete-${item.id}`] ? 'bg-gray-100 border-gray-200 text-gray-400' : 'text-green-600 hover:text-green-700 hover:bg-green-50 border-green-200'}`}
                             title={t.complete}
                           >
                              {actionLoading[`complete-${item.id}`] ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                           </button>
                           <button 
                             onClick={() => handleEdit(item)}
                             className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-lg border border-slate-200 transition-colors"
                           >
                              <Pen className="w-4 h-4" />
                           </button>
                           <button 
                              onClick={() => handleDelete(item.id)}
                              disabled={actionLoading[`delete-${item.id}`]}
                              className={`p-2 rounded-lg border transition-colors ${actionLoading[`delete-${item.id}`] ? 'bg-gray-100 border-gray-200 text-gray-400' : 'text-red-400 hover:text-red-600 hover:bg-red-50 border-slate-200'}`}
                           >
                              {actionLoading[`delete-${item.id}`] ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                           </button>
                        </div>
                     </div>
                  </div>
               )) : (
                 <div className="p-8 text-center text-slate-500 bg-white rounded-xl border border-slate-200">No scheduled follow-ups</div>
               )}
            </div>
          )}

          <div className="mt-8 mb-4">
             <h2 className="text-xl font-bold text-slate-900">{t.completed} ({completedList.length})</h2>
          </div>
          
          <div className="space-y-4">
             {completedList.map((item) => (
                <div key={item.id} className="bg-green-50 p-6 rounded-xl border border-green-100 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4 animate-in fade-in">
                    <div className="flex items-center gap-4">
                        <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${item.seed}`} alt={item.name} className="w-12 h-12 rounded-full bg-white" />
                        <div>
                            <h4 className="font-semibold text-slate-900">{item.name}</h4>
                            <p className="text-sm text-slate-600">{item.type}</p>
                            <div className="flex gap-4 text-xs text-slate-500 mt-1 items-center">
                                <span>{item.date}</span>
                                <span className="rtl:dir-ltr">{item.time}</span>
                                <span className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${item.discount === 'Free' ? 'bg-green-100 text-green-800 border-green-200' : 'bg-blue-100 text-blue-800 border-blue-200'}`}>
                                    {item.discount === 'Free' ? t.free : item.discount}
                                </span>
                            </div>
                        </div>
                    </div>
                    <button 
                        onClick={() => setViewNote(item.notes || 'No notes available.')}
                        className="px-4 py-2 bg-white border border-slate-200 text-slate-700 rounded-lg text-sm font-medium hover:bg-slate-50 transition-colors flex items-center gap-2"
                    >
                        <FileText className="w-4 h-4" /> {t.viewNotes}
                    </button>
                </div>
             ))}
          </div>

          {/* Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
             <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <h3 className="text-sm font-medium text-slate-500 mb-1">{t.metricsScheduled}</h3>
                <div className="text-3xl font-bold text-slate-900">{scheduledList.length}</div>
                <p className="text-xs text-slate-500 mt-1">{t.upcomingAppts}</p>
             </div>
             <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <h3 className="text-sm font-medium text-slate-500 mb-1">{t.metricsRev}</h3>
                <div className="text-3xl font-bold text-slate-900 rtl:dir-ltr">${revenue}</div>
                <p className="text-xs text-slate-500 mt-1">{t.fromFollowUps}</p>
             </div>
             <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <h3 className="text-sm font-medium text-slate-500 mb-1">{t.metricsFree}</h3>
                <div className="text-3xl font-bold text-green-600">{freeCount}</div>
                <p className="text-xs text-slate-500 mt-1">{t.scheduledFree}</p>
             </div>
          </div>

          {/* Notes Modal */}
          {viewNote && (
            <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in duration-200">
                <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl p-6">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="text-xl font-bold text-slate-900">{t.modalTitle}</h3>
                        <button onClick={() => setViewNote(null)} className="p-1 hover:bg-slate-100 rounded-full transition-colors">
                            <X className="w-5 h-5 text-slate-500" />
                        </button>
                    </div>
                    <div className="bg-slate-50 p-4 rounded-xl text-slate-700 text-sm leading-relaxed mb-6 border border-slate-100">
                        {viewNote}
                    </div>
                    <div className="flex justify-end">
                        <button 
                            onClick={() => setViewNote(null)}
                            className="px-6 py-2 bg-blue-600 text-white font-medium rounded-xl hover:bg-blue-700 transition-colors shadow-sm"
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

export default DoctorFollowUps;
