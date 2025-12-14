
import React, { useState, useEffect } from 'react';
import Sidebar from './Sidebar';
import TopBar from './TopBar';
import { View } from '../types';
import { Search, ChevronDown, Star, MessageSquare, X, CheckCircle2, Loader2 } from 'lucide-react';
import { api } from '../services/api';

interface Props {
  onNavigate: (view: View) => void;
}

const AdminReviews: React.FC<Props> = ({ onNavigate }) => {
  const [lang, setLang] = useState<'en' | 'ar'>(() => 
    (localStorage.getItem('medsync_lang') as 'en' | 'ar') || 'en'
  );

  const [reviews, setReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('');
  const [filterRating, setFilterRating] = useState('');

  useEffect(() => {
    const handleLangChange = () => {
      setLang((localStorage.getItem('medsync_lang') as 'en' | 'ar') || 'en');
    };
    window.addEventListener('languageChange', handleLangChange);
    
    fetchReviews();

    return () => window.removeEventListener('languageChange', handleLangChange);
  }, []);

  const fetchReviews = async () => {
    setLoading(true);
    try {
      const data = await api.admin.getReviews();
      setReviews(data as any[]);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const t = {
    en: {
      title: 'Reviews & Complaints',
      subtitle: 'Manage and respond to user reviews and complaints',
      searchPlaceholder: 'Search reviews...',
      type: 'Type',
      rating: 'Rating',
      review: 'Review',
      complaint: 'Complaint',
      respond: 'Respond',
      resolve: 'Resolve',
      remove: 'Remove',
      avgRating: 'Average Rating',
      totalReviews: 'Total Reviews',
      activeComplaints: 'Active Complaints',
      resolutionRate: 'Resolution Rate',
      about: 'About',
      from: 'From',
      thisMonth: 'this month',
      awaiting: 'Awaiting resolution',
      within7Days: 'Within 7 days',
      reviewsLabel: 'reviews',
      allRatings: 'All Ratings',
      allTypes: 'All Types',
      resolved: 'Resolved',
      responded: 'Responded'
    },
    ar: {
      title: 'المراجعات والشكاوى',
      subtitle: 'إدارة والرد على مراجعات وشكاوى المستخدمين',
      searchPlaceholder: 'بحث في المراجعات...',
      type: 'النوع',
      rating: 'التقييم',
      review: 'مراجعة',
      complaint: 'شكوى',
      respond: 'رد',
      resolve: 'حل',
      remove: 'إزالة',
      avgRating: 'متوسط التقييم',
      totalReviews: 'إجمالي المراجعات',
      activeComplaints: 'شكاوى نشطة',
      resolutionRate: 'معدل الحل',
      about: 'عن',
      from: 'من',
      thisMonth: 'هذا الشهر',
      awaiting: 'بانتظار الحل',
      within7Days: 'خلال 7 أيام',
      reviewsLabel: 'مراجعات',
      allRatings: 'كل التقييمات',
      allTypes: 'كل الأنواع',
      resolved: 'تم الحل',
      responded: 'تم الرد'
    }
  }[lang];

  const handleRemove = async (id: number) => {
    if (confirm(lang === 'en' ? 'Delete this item?' : 'حذف هذا العنصر؟')) {
      try {
        await api.admin.deleteReview(id);
        fetchReviews();
      } catch (error) {
        alert("Failed to delete review");
      }
    }
  };

  const handleResolve = async (id: number) => {
    try {
        await api.admin.updateReview(id, { status: 'resolved' });
        fetchReviews();
        alert(lang === 'en' ? 'Item marked as resolved.' : 'تم تحديد العنصر كمحلول.');
    } catch (error) {
        alert("Failed to resolve item");
    }
  };

  const handleRespond = (id: number) => {
    const response = prompt(lang === 'en' ? 'Enter your response:' : 'أدخل ردك:');
    if (response) {
      // In a real app we'd save the response text too
      api.admin.updateReview(id, { status: 'responded' }).then(() => {
          fetchReviews();
          alert(lang === 'en' ? 'Response sent.' : 'تم إرسال الرد.');
      });
    }
  };

  const renderStars = (rating: number) => {
    return (
      <div className="flex gap-1 rtl:flex-row-reverse">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star 
            key={star} 
            className={`w-4 h-4 ${star <= rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`} 
          />
        ))}
      </div>
    );
  };

  const translateType = (type: string) => {
    if (type === 'Review') return t.review;
    if (type === 'Complaint') return t.complaint;
    return type;
  }

  const filteredReviews = reviews.filter((r: any) => 
    (r.user || r.name || 'Anonymous').toLowerCase().includes(searchTerm.toLowerCase()) &&
    (filterType ? r.type === filterType : true) &&
    (filterRating ? r.rating?.toString() === filterRating : true)
  );

  const calculateAvgRating = () => {
      const ratedReviews = reviews.filter(r => r.rating > 0);
      if (ratedReviews.length === 0) return 0;
      const sum = ratedReviews.reduce((acc, curr) => acc + curr.rating, 0);
      return (sum / ratedReviews.length).toFixed(1);
  };

  const avgRating = calculateAvgRating();
  const resolutionCount = reviews.filter(r => r.status === 'resolved' || r.status === 'responded').length;
  const resolutionRate = reviews.length > 0 ? Math.round((resolutionCount / reviews.length) * 100) : 0;

  return (
    <div className="flex bg-gray-50 min-h-screen" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      <Sidebar userType="admin" onNavigate={onNavigate} currentView={View.ADMIN_REVIEWS} />
      <div className="flex-1 md:ml-64 md:rtl:mr-64 md:rtl:ml-0 transition-all">
        <TopBar userType="admin" onNavigate={onNavigate} />
        
        <main className="p-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-slate-900">{t.title}</h1>
            <p className="text-slate-500 mt-2">{t.subtitle}</p>
          </div>

          {/* Filters */}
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
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="w-40 px-3 py-2 bg-gray-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 appearance-none"
              >
                <option value="">{t.allTypes}</option>
                <option value="Review">{t.review}</option>
                <option value="Complaint">{t.complaint}</option>
              </select>
              <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 rtl:right-auto rtl:left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
            <div className="relative">
              <select 
                value={filterRating}
                onChange={(e) => setFilterRating(e.target.value)}
                className="w-40 px-3 py-2 bg-gray-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 appearance-none"
              >
                <option value="">{t.allRatings}</option>
                <option value="5">5 Stars</option>
                <option value="4">4 Stars</option>
                <option value="3">3 Stars</option>
                <option value="2">2 Stars</option>
                <option value="1">1 Star</option>
              </select>
              <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 rtl:right-auto rtl:left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          {loading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="w-10 h-10 animate-spin text-blue-600" />
            </div>
          ) : (
            <div className="space-y-4">
              {filteredReviews.map((item: any) => (
                <div key={item.id} className={`bg-white border rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow ${item.type === 'Complaint' ? 'border-red-100 bg-red-50/30' : 'border-slate-200'} ${item.status === 'resolved' ? 'opacity-75' : ''}`}>
                  <div className="flex justify-between items-start mb-4">
                     <div className="flex items-center gap-4">
                        <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${item.userSeed || 'user'}`} alt={item.user || 'User'} className="w-10 h-10 rounded-full bg-slate-100 border border-slate-100" />
                        <div>
                           <div className="flex items-center gap-2">
                              <h3 className="font-semibold text-slate-900">{item.user || item.name || 'Anonymous'}</h3>
                              <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${item.type === 'Complaint' ? 'bg-red-100 text-red-800' : 'bg-blue-100 text-blue-800'}`}>
                                 {translateType(item.type)}
                              </span>
                              {item.status === 'resolved' && <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-green-100 text-green-800">{t.resolved}</span>}
                              {item.status === 'responded' && <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-600">{t.responded}</span>}
                           </div>
                           <p className="text-xs text-slate-500 mt-0.5">{t.about}: Dr. Michael Johnson</p>
                        </div>
                     </div>
                     <span className="text-xs text-slate-500 rtl:dir-ltr">{item.date}</span>
                  </div>

                  <div className="mb-4">
                     {renderStars(item.rating || 0)}
                     <p className="font-semibold text-slate-900 mt-2">{item.text}</p>
                     <p className="text-sm text-slate-500 mt-1">{item.detail}</p>
                  </div>

                  <div className="flex gap-3 pt-4 border-t border-slate-100/50">
                     <button 
                       onClick={() => handleRespond(item.id)}
                       className="flex items-center gap-2 px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
                     >
                        <MessageSquare className="w-4 h-4" />
                        {t.respond}
                     </button>
                     {item.type === 'Complaint' && item.status !== 'resolved' && (
                        <button 
                          onClick={() => handleResolve(item.id)}
                          className="flex items-center gap-2 px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-sm font-medium text-green-600 hover:bg-green-50 transition-colors"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          {t.resolve}
                        </button>
                     )}
                     <button 
                       onClick={() => handleRemove(item.id)}
                       className="flex items-center gap-2 px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 transition-colors"
                     >
                        <X className="w-4 h-4" />
                        {t.remove}
                     </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mt-8">
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
              <h3 className="text-sm font-medium text-slate-500 mb-1">{t.avgRating}</h3>
              <div className="flex items-center gap-2">
                 <div className="text-3xl font-bold text-slate-900 rtl:dir-ltr">{avgRating}</div>
                 <div className="flex rtl:flex-row-reverse">{renderStars(Math.round(Number(avgRating)))}</div>
              </div>
              <p className="text-xs text-slate-500 mt-1">{t.from} {reviews.length} {t.reviewsLabel}</p>
            </div>
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
              <h3 className="text-sm font-medium text-slate-500 mb-1">{t.totalReviews}</h3>
              <div className="text-3xl font-bold text-slate-900">{reviews.length}</div>
              <p className="text-xs text-slate-500 mt-1 rtl:dir-ltr">+2 {t.thisMonth}</p>
            </div>
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
              <h3 className="text-sm font-medium text-slate-500 mb-1">{t.activeComplaints}</h3>
              <div className="text-3xl font-bold text-red-600">{reviews.filter((r: any) => r.type === 'Complaint' && r.status === 'active').length}</div>
              <p className="text-xs text-slate-500 mt-1">{t.awaiting}</p>
            </div>
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
              <h3 className="text-sm font-medium text-slate-500 mb-1">{t.resolutionRate}</h3>
              <div className="text-3xl font-bold text-green-600 rtl:dir-ltr">{resolutionRate}%</div>
              <p className="text-xs text-slate-500 mt-1">{t.within7Days}</p>
            </div>
          </div>

        </main>
      </div>
    </div>
  );
};

export default AdminReviews;
