import React, { useState, useEffect } from 'react';
import Sidebar from './Sidebar';
import TopBar from './TopBar';
import { View } from '../types';
import { Star, MessageSquare, Heart, X, Send, ChevronDown, Loader2 } from 'lucide-react';
import { api } from '../services/api';

interface Props {
  onNavigate: (view: View) => void;
}

const UserReviews: React.FC<Props> = ({ onNavigate }) => {
  const [showWriteReview, setShowWriteReview] = useState(false);
  const [rating, setRating] = useState(0);
  const [reviewText, setReviewText] = useState('');
  const [filterRating, setFilterRating] = useState<number | 'All'>('All');
  const [reviewsList, setReviewsList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [lang, setLang] = useState<'en' | 'ar'>(() => 
    (localStorage.getItem('medsync_lang') as 'en' | 'ar') || 'en'
  );

  useEffect(() => {
    const handleLangChange = () => {
      setLang((localStorage.getItem('medsync_lang') as 'en' | 'ar') || 'en');
    };
    window.addEventListener('languageChange', handleLangChange);
    return () => window.removeEventListener('languageChange', handleLangChange);
  }, []);

  useEffect(() => {
    const fetchReviews = async () => {
      setLoading(true);
      try {
        const data = await api.admin.getReviews();
        setReviewsList((data as any[]) || []);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchReviews();
  }, []);

  const t = {
    en: {
      title: 'Patient Reviews & Feedback',
      subtitle: 'Share your experience and help others find the right healthcare provider',
      shareExp: 'Share Your Experience',
      helpOthers: 'Help other patients by leaving a review',
      writeReview: 'Write a Review',
      basedOn: 'Based on',
      reviews: 'reviews',
      recentReviews: 'Recent Reviews',
      reply: 'Reply',
      submit: 'Submit Review',
      selectRating: 'Select Rating',
      yourReview: 'Your Review',
      reviewPlaceholder: 'Describe your experience...',
      thanks: 'Thanks for your feedback!',
      close: 'Close',
      cancel: 'Cancel',
      filterBy: 'Filter by Rating',
      all: 'All Ratings',
      stars: 'Stars',
      noReviews: 'No reviews found for this filter.'
    },
    ar: {
      title: 'مراجعات وآراء المرضى',
      subtitle: 'شارك تجربتك وساعد الآخرين في العثور على مقدم الرعاية الصحية المناسب',
      shareExp: 'شارك تجربتك',
      helpOthers: 'ساعد المرضى الآخرين بترك مراجعة',
      writeReview: 'اكتب مراجعة',
      basedOn: 'بناءً على',
      reviews: 'مراجعة',
      recentReviews: 'المراجعات الأخيرة',
      reply: 'رد',
      submit: 'إرسال المراجعة',
      selectRating: 'اختر التقييم',
      yourReview: 'مراجعتك',
      reviewPlaceholder: 'صف تجربتك...',
      thanks: 'شكراً لملاحظاتك!',
      close: 'إغلاق',
      cancel: 'إلغاء',
      filterBy: 'تصفية حسب التقييم',
      all: 'كل التقييمات',
      stars: 'نجوم',
      noReviews: 'لم يتم العثور على مراجعات لهذا التصنيف.'
    }
  }[lang];

  const handleSubmitReview = async () => {
    if (rating === 0) {
      alert(lang === 'en' ? 'Please select a rating' : 'يرجى اختيار تقييم');
      return;
    }
    if (!reviewText.trim()) {
      alert(lang === 'en' ? 'Please write a review' : 'يرجى كتابة مراجعة');
      return;
    }

    try {
      await api.user.postReview({
        rating,
        text: reviewText,
        date: new Date().toLocaleDateString('en-US')
      });
      setShowWriteReview(false);
      setRating(0);
      setReviewText('');
      alert(t.thanks);
      
      const data = await api.admin.getReviews();
      setReviewsList((data as any[]) || []);
    } catch (e) {
      alert('Failed to submit review');
    }
  };

  const filteredReviews = reviewsList.filter(r => 
    filterRating === 'All' || r.rating === filterRating
  );

  return (
    <div className="flex bg-gray-50 min-h-screen" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      <Sidebar userType="user" onNavigate={onNavigate} currentView={View.USER_REVIEWS} />
      <div className="flex-1 md:ml-64 md:rtl:mr-64 md:rtl:ml-0 transition-all">
        <TopBar userType="user" onNavigate={onNavigate} />
        
        <main className="p-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-slate-900">{t.title}</h1>
            <p className="text-lg text-slate-500 mt-2">{t.subtitle}</p>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-xl p-6 mb-8 flex flex-col sm:flex-row items-center justify-between gap-4">
             <div>
                <h2 className="text-2xl font-bold text-slate-900">{t.shareExp}</h2>
                <p className="text-slate-500">{t.helpOthers}</p>
             </div>
             <button 
                onClick={() => setShowWriteReview(true)}
                className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-xl transition-colors whitespace-nowrap"
             >
                {t.writeReview}
             </button>
          </div>

          {showWriteReview && (
            <div className="bg-white border border-slate-200 rounded-xl p-6 mb-8 shadow-lg animate-in fade-in slide-in-from-top-4 duration-300">
              <div className="flex justify-between items-start mb-4">
                <h3 className="text-xl font-bold text-slate-900">{t.writeReview}</h3>
                <button onClick={() => setShowWriteReview(false)} className="text-slate-400 hover:text-slate-600">
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <div className="mb-4">
                <p className="text-sm font-semibold text-slate-700 mb-2">{t.selectRating}</p>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button key={star} onClick={() => setRating(star)} className="focus:outline-none transition-transform hover:scale-110">
                      <Star 
                        className={`w-8 h-8 ${star <= rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}`} 
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div className="mb-4">
                <label className="block text-sm font-semibold text-slate-700 mb-2">{t.yourReview}</label>
                <textarea 
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                  className="w-full p-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 min-h-[100px]"
                  placeholder={t.reviewPlaceholder}
                ></textarea>
              </div>

              <div className="flex justify-end gap-3">
                <button 
                  onClick={() => setShowWriteReview(false)}
                  className="px-4 py-2 border border-slate-200 rounded-lg text-slate-700 font-medium hover:bg-slate-50 transition-colors"
                >
                  {t.cancel}
                </button>
                <button 
                  onClick={handleSubmitReview}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors flex items-center gap-2"
                >
                  <Send className="w-4 h-4 rtl:ml-2 rtl:mr-0" /> {t.submit}
                </button>
              </div>
            </div>
          )}

          <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
            <h2 className="text-2xl font-bold text-slate-900">{t.recentReviews}</h2>
            <div className="relative">
              <select 
                value={filterRating} 
                onChange={(e) => setFilterRating(e.target.value === 'All' ? 'All' : Number(e.target.value))}
                className="appearance-none bg-white border border-slate-200 text-slate-700 py-2 pl-4 pr-10 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 cursor-pointer rtl:pr-4 rtl:pl-10"
              >
                <option value="All">{t.all}</option>
                <option value="5">5 {t.stars}</option>
                <option value="4">4 {t.stars}</option>
                <option value="3">3 {t.stars}</option>
                <option value="2">2 {t.stars}</option>
                <option value="1">1 {t.stars}</option>
              </select>
              <div className="absolute inset-y-0 right-0 flex items-center px-2 pointer-events-none rtl:right-auto rtl:left-0">
                <ChevronDown className="w-4 h-4 text-slate-500" />
              </div>
            </div>
          </div>

          {loading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="w-10 h-10 animate-spin text-blue-600" />
            </div>
          ) : (
            <div className="space-y-6">
               {filteredReviews.length > 0 ? filteredReviews.map((review) => (
                  <div key={review.id} className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm animate-in fade-in slide-in-from-bottom-2 duration-300">
                    <div className="flex justify-between items-start mb-4">
                       <div className="flex items-center gap-4">
                          <div className="w-10 h-10 bg-blue-100/50 rounded-full flex items-center justify-center text-blue-600 font-bold">{review.user ? review.user[0] : 'U'}</div>
                          <div>
                             <h4 className="font-bold text-slate-900">{review.user || review.name}</h4>
                             <p className="text-xs text-slate-500 rtl:dir-ltr">{review.date}</p>
                          </div>
                       </div>
                       <div className="flex text-amber-400">
                          {[1, 2, 3, 4, 5].map((s) => (
                             <Star key={s} className={`w-4 h-4 ${s <= review.rating ? 'fill-current' : 'text-slate-300'}`} />
                          ))}
                       </div>
                    </div>
                    <p className="text-sm font-semibold text-blue-600 mb-2">{review.type}</p>
                    <p className="text-slate-600 text-sm mb-4">{review.text}</p>
                    <div className="flex gap-6 pt-4 border-t border-slate-100">
                       <button className="flex items-center gap-2 text-sm text-slate-400 font-medium hover:text-red-500 transition-colors">
                          <Heart className="w-4 h-4 fill-current" /> {review.likes || 0}
                       </button>
                       <button className="flex items-center gap-2 text-sm text-slate-600 font-medium hover:text-slate-900">
                          <MessageSquare className="w-4 h-4" /> {t.reply}
                       </button>
                    </div>
                  </div>
               )) : (
                 <div className="text-center py-12 bg-white rounded-xl border border-slate-200 text-slate-500">
                   {t.noReviews}
                 </div>
               )}
            </div>
          )}

        </main>
      </div>
    </div>
  );
};

export default UserReviews;