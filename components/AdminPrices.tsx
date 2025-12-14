
import React, { useState, useEffect } from 'react';
import Sidebar from './Sidebar';
import TopBar from './TopBar';
import { View } from '../types';
import { DollarSign, TrendingUp, Loader2 } from 'lucide-react';
import { api } from '../services/api';

interface Props {
  onNavigate: (view: View) => void;
}

const AdminPrices: React.FC<Props> = ({ onNavigate }) => {
  const [lang, setLang] = useState<'en' | 'ar'>(() => 
    (localStorage.getItem('medsync_lang') as 'en' | 'ar') || 'en'
  );

  const [prices, setPrices] = useState({
    clinic: 0,
    online: 0,
    home: 0
  });
  const [loading, setLoading] = useState(true);

  const [increasePercent, setIncreasePercent] = useState('');
  const [increaseReason, setIncreaseReason] = useState('');
  
  const [history, setHistory] = useState<any[]>([]);

  useEffect(() => {
    const handleLangChange = () => {
      setLang((localStorage.getItem('medsync_lang') as 'en' | 'ar') || 'en');
    };
    window.addEventListener('languageChange', handleLangChange);
    
    const fetchData = async () => {
      setLoading(true);
      try {
        const [priceData, historyData] = await Promise.all([
            api.admin.getPrices(),
            api.admin.getPriceHistory()
        ]);
        setPrices((priceData as any) || { clinic: 0, online: 0, home: 0 });
        setHistory((historyData as any[]) || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();

    return () => window.removeEventListener('languageChange', handleLangChange);
  }, []);

  const t = {
    en: {
      title: 'Manage Prices',
      subtitle: 'Set and adjust prices for different consultation types',
      currentPrice: 'Current Price',
      updatePrice: 'Update Price',
      applyPercentage: 'Apply Percentage Increase',
      increaseDesc: 'Increase all prices by a percentage',
      increaseLabel: 'Percentage Increase (%)',
      reason: 'Reason',
      applyIncrease: 'Apply Increase',
      historyTitle: 'Price Change History',
      historyDesc: 'Recent price adjustments',
      service: 'Service',
      prevPrice: 'Previous Price',
      newPrice: 'New Price',
      dateChanged: 'Date Changed',
      changedBy: 'Changed By',
      clinicVisit: 'Clinic Visit',
      onlineCons: 'Online Consultation',
      homeVisit: 'Home Visit',
      monthlyRev: 'Monthly Revenue Impact',
      fromRecent: 'From recent price increases',
      avgCost: 'Avg Booking Cost',
      acrossAll: 'Across all services',
      priceComp: 'Price Competitiveness',
      marketComp: 'Market competitive',
      from: 'from',
      inflation: 'Inflation adjustment',
      admin: 'Admin'
    },
    ar: {
      title: 'إدارة الأسعار',
      subtitle: 'تعيين وتعديل أسعار أنواع الاستشارات المختلفة',
      currentPrice: 'السعر الحالي',
      updatePrice: 'تحديث السعر',
      applyPercentage: 'تطبيق زيادة نسبة مئوية',
      increaseDesc: 'زيادة جميع الأسعار بنسبة مئوية',
      increaseLabel: 'نسبة الزيادة (%)',
      reason: 'السبب',
      applyIncrease: 'تطبيق الزيادة',
      historyTitle: 'سجل تغيير الأسعار',
      historyDesc: 'التعديلات الأخيرة على الأسعار',
      service: 'الخدمة',
      prevPrice: 'السعر السابق',
      newPrice: 'السعر الجديد',
      dateChanged: 'تاريخ التغيير',
      changedBy: 'تم التغيير بواسطة',
      clinicVisit: 'زيارة العيادة',
      onlineCons: 'استشارة عبر الإنترنت',
      homeVisit: 'زيارة منزلية',
      monthlyRev: 'تأثير الإيرادات الشهرية',
      fromRecent: 'من زيادات الأسعار الأخيرة',
      avgCost: 'متوسط تكلفة الحجز',
      acrossAll: 'عبر جميع الخدمات',
      priceComp: 'تنافسية الأسعار',
      marketComp: 'تنافسي في السوق',
      from: 'من',
      inflation: 'تعديل التضخم',
      admin: 'مسؤول'
    }
  }[lang];

  const handlePriceChange = (key: keyof typeof prices, value: string) => {
    setPrices({ ...prices, [key]: parseInt(value) || 0 });
  };

  const handleUpdatePrice = async (key: keyof typeof prices, name: string) => {
    const current = prices[key];
    const oldPrice = 0; // In a real app we'd track previous
    
    try {
        await api.admin.updatePrices(prices);
        
        const logEntry = { 
            service: name, 
            old: oldPrice, 
            new: current, 
            date: new Date().toLocaleDateString('en-US', {month:'short', day:'numeric', year:'numeric'}), 
            by: 'Admin' 
        };
        await api.admin.logPriceChange(logEntry);
        setHistory([logEntry, ...history]);

        alert(lang === 'en' ? `Price for ${name} updated to $${current}` : `تم تحديث سعر ${name} إلى $${current}`);
    } catch (e) {
        alert("Failed to update price");
    }
  };

  const handleApplyIncrease = async () => {
    const percent = parseFloat(increasePercent);
    if (!percent) return;

    const newPrices = {
      clinic: Math.round(prices.clinic * (1 + percent / 100)),
      online: Math.round(prices.online * (1 + percent / 100)),
      home: Math.round(prices.home * (1 + percent / 100)),
    };

    try {
        await api.admin.updatePrices(newPrices);
        
        const logEntry = { 
            service: 'All Services', 
            old: 0, 
            new: 0, 
            date: new Date().toLocaleDateString('en-US', {month:'short', day:'numeric', year:'numeric'}), 
            by: `Admin (${percent}% Inc)` 
        };
        await api.admin.logPriceChange(logEntry);
        
        setHistory([logEntry, ...history]);
        setPrices(newPrices);
        setIncreasePercent('');
        setIncreaseReason('');
        alert(lang === 'en' ? 'Prices updated successfully!' : 'تم تحديث الأسعار بنجاح!');
    } catch (e) {
        alert("Failed to update prices");
    }
  };

  return (
    <div className="flex bg-gray-50 min-h-screen" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      <Sidebar userType="admin" onNavigate={onNavigate} currentView={View.ADMIN_PRICES} />
      <div className="flex-1 md:ml-64 md:rtl:mr-64 md:rtl:ml-0 transition-all">
        <TopBar userType="admin" onNavigate={onNavigate} />
        
        <main className="p-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-slate-900">{t.title}</h1>
            <p className="text-slate-500 mt-2">{t.subtitle}</p>
          </div>

          {loading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="w-10 h-10 animate-spin text-blue-600" />
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
               <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                  <div className="p-6">
                     <div className="flex justify-between items-center mb-4">
                        <h3 className="text-lg font-semibold text-slate-900">{t.clinicVisit}</h3>
                        <DollarSign className="w-5 h-5 text-blue-500" />
                     </div>
                     <p className="text-sm text-slate-500 mb-1">{t.currentPrice}</p>
                     <div className="flex items-baseline gap-1 mb-4" dir="ltr">
                        <span className="text-3xl font-bold text-slate-900">$</span>
                        <span className="text-3xl font-bold text-slate-900">{prices.clinic}</span>
                     </div>
                     
                     <div className="flex items-center gap-2 mb-4">
                        <div className="flex items-center px-2 py-0.5 bg-green-50 text-green-700 rounded-full text-xs font-semibold border border-green-200 rtl:flex-row-reverse">
                           <TrendingUp className="w-3 h-3 mr-1 rtl:mr-0 rtl:ml-1" />
                           <span dir="ltr">+10</span>
                        </div>
                        <span className="text-xs text-slate-500">{t.from} <span dir="ltr">$140</span></span>
                     </div>
                     
                     <input 
                      type="number" 
                      value={prices.clinic}
                      onChange={(e) => handlePriceChange('clinic', e.target.value)}
                      onKeyDown={(e) => ["e", "E", "+", "-"].includes(e.key) && e.preventDefault()}
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg mb-3 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 rtl:text-left ltr:text-left" dir="ltr" 
                     />
                     <button 
                      onClick={() => handleUpdatePrice('clinic', t.clinicVisit)}
                      className="w-full py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
                     >
                        {t.updatePrice}
                     </button>
                  </div>
               </div>

               <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                  <div className="p-6">
                     <div className="flex justify-between items-center mb-4">
                        <h3 className="text-lg font-semibold text-slate-900">{t.onlineCons}</h3>
                        <DollarSign className="w-5 h-5 text-purple-500" />
                     </div>
                     <p className="text-sm text-slate-500 mb-1">{t.currentPrice}</p>
                     <div className="flex items-baseline gap-1 mb-4" dir="ltr">
                        <span className="text-3xl font-bold text-slate-900">$</span>
                        <span className="text-3xl font-bold text-slate-900">{prices.online}</span>
                     </div>
                     
                     <div className="flex items-center gap-2 mb-4">
                        <div className="flex items-center px-2 py-0.5 bg-green-50 text-green-700 rounded-full text-xs font-semibold border border-green-200 rtl:flex-row-reverse">
                           <TrendingUp className="w-3 h-3 mr-1 rtl:mr-0 rtl:ml-1" />
                           <span dir="ltr">+10</span>
                        </div>
                        <span className="text-xs text-slate-500">{t.from} <span dir="ltr">$90</span></span>
                     </div>
                     
                     <input 
                      type="number" 
                      value={prices.online}
                      onChange={(e) => handlePriceChange('online', e.target.value)}
                      onKeyDown={(e) => ["e", "E", "+", "-"].includes(e.key) && e.preventDefault()}
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg mb-3 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 rtl:text-left ltr:text-left" dir="ltr" 
                     />
                     <button 
                      onClick={() => handleUpdatePrice('online', t.onlineCons)}
                      className="w-full py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
                     >
                        {t.updatePrice}
                     </button>
                  </div>
               </div>

               <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                  <div className="p-6">
                     <div className="flex justify-between items-center mb-4">
                        <h3 className="text-lg font-semibold text-slate-900">{t.homeVisit}</h3>
                        <DollarSign className="w-5 h-5 text-green-500" />
                     </div>
                     <p className="text-sm text-slate-500 mb-1">{t.currentPrice}</p>
                     <div className="flex items-baseline gap-1 mb-4" dir="ltr">
                        <span className="text-3xl font-bold text-slate-900">$</span>
                        <span className="text-3xl font-bold text-slate-900">{prices.home}</span>
                     </div>
                     
                     <div className="flex items-center gap-2 mb-4">
                        <div className="flex items-center px-2 py-0.5 bg-green-50 text-green-700 rounded-full text-xs font-semibold border border-green-200 rtl:flex-row-reverse">
                           <TrendingUp className="w-3 h-3 mr-1 rtl:mr-0 rtl:ml-1" />
                           <span dir="ltr">+20</span>
                        </div>
                        <span className="text-xs text-slate-500">{t.from} <span dir="ltr">$180</span></span>
                     </div>
                     
                     <input 
                      type="number" 
                      value={prices.home}
                      onChange={(e) => handlePriceChange('home', e.target.value)}
                      onKeyDown={(e) => ["e", "E", "+", "-"].includes(e.key) && e.preventDefault()}
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg mb-3 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 rtl:text-left ltr:text-left" dir="ltr" 
                     />
                     <button 
                      onClick={() => handleUpdatePrice('home', t.homeVisit)}
                      className="w-full py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
                     >
                        {t.updatePrice}
                     </button>
                  </div>
               </div>
            </div>
          )}

          <div className="bg-white rounded-xl border border-slate-200 p-8 shadow-sm mb-8">
             <h2 className="text-2xl font-semibold text-slate-900 mb-2">{t.applyPercentage}</h2>
             <p className="text-slate-500 mb-6">{t.increaseDesc}</p>
             
             <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end">
                <div>
                   <label className="block text-sm font-medium text-slate-700 mb-2">{t.increaseLabel}</label>
                   <input 
                    type="number" 
                    placeholder="10" 
                    value={increasePercent}
                    onChange={(e) => setIncreasePercent(e.target.value)}
                    onKeyDown={(e) => ["e", "E", "+", "-"].includes(e.key) && e.preventDefault()}
                    className="w-full px-4 py-2.5 bg-gray-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500" dir="ltr" 
                   />
                </div>
                <div>
                   <label className="block text-sm font-medium text-slate-700 mb-2">{t.reason}</label>
                   <input 
                    type="text" 
                    placeholder={t.inflation} 
                    value={increaseReason}
                    onChange={(e) => setIncreaseReason(e.target.value)}
                    className="w-full px-4 py-2.5 bg-gray-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500" 
                   />
                </div>
                <button 
                  onClick={handleApplyIncrease}
                  className="w-full py-2.5 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 transition-colors"
                >
                   {t.applyIncrease}
                </button>
             </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 mb-8">
             <div className="flex flex-col gap-1 mb-6">
                <h3 className="text-xl font-semibold text-slate-900">{t.historyTitle}</h3>
                <p className="text-sm text-slate-500">{t.historyDesc}</p>
             </div>
             
             <div className="overflow-x-auto">
                <table className="w-full text-left rtl:text-right text-sm">
                   <thead>
                      <tr className="border-b border-slate-200">
                         <th className="pb-3 pl-4 rtl:pl-0 rtl:pr-4 font-semibold text-slate-900">{t.service}</th>
                         <th className="pb-3 font-semibold text-slate-900">{t.prevPrice}</th>
                         <th className="pb-3 font-semibold text-slate-900">{t.newPrice}</th>
                         <th className="pb-3 font-semibold text-slate-900">{t.dateChanged}</th>
                         <th className="pb-3 font-semibold text-slate-900">{t.changedBy}</th>
                      </tr>
                   </thead>
                   <tbody>
                      {history.length > 0 ? history.map((item: any, idx: number) => (
                        <tr key={idx} className="border-b border-slate-200">
                           <td className="py-4 pl-4 rtl:pl-0 rtl:pr-4 font-medium text-slate-900">{item.service}</td>
                           <td className="py-4 text-slate-500" dir="ltr">${item.old > 0 ? item.old : '-'}</td>
                           <td className="py-4 text-green-600 font-semibold" dir="ltr">${item.new > 0 ? item.new : '-'}</td>
                           <td className="py-4 text-slate-500"><span className="rtl:dir-ltr">{item.date}</span></td>
                           <td className="py-4 text-slate-500">{item.by}</td>
                        </tr>
                      )) : (
                        <tr>
                          <td colSpan={5} className="py-4 text-center text-slate-500">No history available</td>
                        </tr>
                      )}
                   </tbody>
                </table>
             </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
             <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <h3 className="text-sm font-medium text-slate-500 mb-1">{t.monthlyRev}</h3>
                <div className="text-3xl font-bold text-green-600 rtl:dir-ltr">+$12,450</div>
                <p className="text-xs text-slate-500 mt-1">{t.fromRecent}</p>
             </div>
             <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <h3 className="text-sm font-medium text-slate-500 mb-1">{t.avgCost}</h3>
                <div className="text-3xl font-bold text-slate-900 rtl:dir-ltr">$130</div>
                <p className="text-xs text-slate-500 mt-1">{t.acrossAll}</p>
             </div>
             <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <h3 className="text-sm font-medium text-slate-500 mb-1">{t.priceComp}</h3>
                <div className="text-3xl font-bold text-blue-600 rtl:dir-ltr">85%</div>
                <p className="text-xs text-slate-500 mt-1">{t.marketComp}</p>
             </div>
          </div>

        </main>
      </div>
    </div>
  );
};

export default AdminPrices;
