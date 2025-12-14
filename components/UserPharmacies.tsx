
import React, { useState, useEffect } from 'react';
import Sidebar from './Sidebar';
import TopBar from './TopBar';
import { View } from '../types';
import { Search, Store, MapPin, Clock, Truck, Star, Plus, ShoppingCart, Info, ShoppingBag, Trash2, CheckCircle2, Loader2, X } from 'lucide-react';
import { api } from '../services/api';

interface Props {
  onNavigate: (view: View) => void;
}

const UserPharmacies: React.FC<Props> = ({ onNavigate }) => {
  const [activeTab, setActiveTab] = useState<'network' | 'medicines' | 'cart'>('network');
  
  const [cart, setCart] = useState<any[]>(() => {
    const saved = localStorage.getItem('medsync_user_cart');
    return saved ? JSON.parse(saved) : [];
  });

  const [orderPlaced, setOrderPlaced] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [pharmacySearch, setPharmacySearch] = useState('');
  const [medicines, setMedicines] = useState<any[]>([]);
  const [pharmacies, setPharmacies] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPharmacy, setSelectedPharmacy] = useState<any>(null);
  
  const [showAddForm, setShowAddForm] = useState(false);
  const [newPharmacy, setNewPharmacy] = useState({ name: '', distance: '' });
  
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

  const fetchData = async () => {
    setLoading(true);
    try {
      const [meds, pharms] = await Promise.all([
        api.user.getMedicines(),
        api.user.getPharmacies()
      ]);
      setMedicines((meds as any[]) || []);
      setPharmacies((pharms as any[]) || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    localStorage.setItem('medsync_user_cart', JSON.stringify(cart));
  }, [cart]);

  const handleAddPharmacy = async () => {
    if (!newPharmacy.name || !newPharmacy.distance) {
        alert(lang === 'en' ? 'Please fill all fields' : 'يرجى ملء جميع الحقول');
        return;
    }
    try {
        const added = await api.user.addPharmacy({
            id: Date.now(),
            name: newPharmacy.name,
            distance: newPharmacy.distance,
            rating: 5.0,
            reviews: 0
        });
        setPharmacies([...pharmacies, added]);
        setShowAddForm(false);
        setNewPharmacy({ name: '', distance: '' });
    } catch (e) {
        alert("Failed to add pharmacy");
    }
  };

  const handleRemovePharmacy = async (id: number) => {
    if (confirm(lang === 'en' ? 'Are you sure you want to remove this pharmacy?' : 'هل أنت متأكد من حذف هذه الصيدلية؟')) {
        try {
            await api.user.removePharmacy(id);
            setPharmacies(pharmacies.filter(p => p.id !== id));
        } catch (e) {
            alert("Failed to remove pharmacy");
        }
    }
  };

  const handleBrowsePharmacy = (pharm: any) => {
      setSelectedPharmacy(pharm);
      setActiveTab('medicines');
  };

  const t = {
    en: {
      title: 'Pharmacy Network',
      subtitle: 'Order medicines with fast delivery and partner discounts',
      networkTab: 'Pharmacy Network',
      medsTab: 'Order Medicines',
      cartTab: 'Cart',
      searchPharm: 'Search pharmacies...',
      searchMeds: 'Search medicines...',
      location: 'Location',
      hours: 'Hours',
      delivery: 'Delivery',
      contact: 'Contact',
      reviews: 'reviews',
      mins: 'mins',
      off: 'OFF',
      browseOrder: 'Browse & Order',
      loyalty: 'Loyalty members get 10% off',
      partner: 'Partner pharmacy - 15% off all items',
      member: 'MedSync members - 8% discount',
      save: 'Save',
      addToCart: 'Add to Cart',
      cartEmpty: 'Your cart is empty',
      browseMeds: 'Browse Medicines',
      orderSum: 'Order Summary',
      subtotal: 'Subtotal',
      discount: 'Discount',
      free: 'Free',
      total: 'Total',
      checkout: 'Proceed to Checkout',
      processing: 'Processing...',
      success: 'Order Placed Successfully!',
      fastest: 'Fastest delivery in your area',
      verified: 'Licensed pharmacist verification',
      orderFrom: 'Order from',
      deliveryInfo: 'Delivery in 30 mins • 10% loyalty discount applied',
      removeItem: 'Remove',
      qty: 'Qty',
      noMeds: 'No medicines found',
      noPharms: 'No pharmacies found',
      addPharm: 'Add Pharmacy',
      pharmName: 'Pharmacy Name',
      enterDist: 'Distance (e.g. 0.5 km)',
      add: 'Add',
      cancel: 'Cancel',
      allPharmacies: 'All Pharmacies'
    },
    ar: {
      title: 'شبكة الصيدليات',
      subtitle: 'اطلب الأدوية مع توصيل سريع وخصومات الشركاء',
      networkTab: 'شبكة الصيدليات',
      medsTab: 'طلب الأدوية',
      cartTab: 'سلة التسوق',
      searchPharm: 'ابحث عن الصيدليات...',
      searchMeds: 'ابحث عن الأدوية...',
      location: 'الموقع',
      hours: 'ساعات العمل',
      delivery: 'توصيل',
      contact: 'اتصال',
      reviews: 'مراجعة',
      mins: 'دقيقة',
      off: 'خصم',
      browseOrder: 'تصفح واطلب',
      loyalty: 'أعضاء الولاء يحصلون على خصم 10%',
      partner: 'صيدلية شريكة - خصم 15% على جميع العناصر',
      member: 'أعضاء ميد سينك - خصم 8%',
      save: 'وفر',
      addToCart: 'أضف للسلة',
      cartEmpty: 'سلة التسوق فارغة',
      browseMeds: 'تصفح الأدوية',
      orderSum: 'ملخص الطلب',
      subtotal: 'المجموع الفرعي',
      discount: 'خصم',
      free: 'مجاني',
      total: 'الإجمالي',
      checkout: 'إتمام الشراء',
      processing: 'جاري المعالجة...',
      success: 'تم الطلب بنجاح!',
      fastest: 'أسرع توصيل في منطقتك',
      verified: 'تم التحقق من قبل صيدلي مرخص',
      orderFrom: 'الطلب من',
      deliveryInfo: 'التوصيل خلال 30 دقيقة • تم تطبيق خصم الولاء 10%',
      removeItem: 'إزالة',
      qty: 'الكمية',
      noMeds: 'لم يتم العثور على أدوية',
      noPharms: 'لم يتم العثور على صيدليات',
      addPharm: 'إضافة صيدلية',
      pharmName: 'اسم الصيدلية',
      enterDist: 'المسافة (مثال: 0.5 كم)',
      add: 'إضافة',
      cancel: 'إلغاء',
      allPharmacies: 'كل الصيدليات'
    }
  }[lang];

  const filteredMedicines = medicines.filter(med => 
    (med.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    (med.brand || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredPharmacies = pharmacies.filter(p =>
    (p.name || '').toLowerCase().includes(pharmacySearch.toLowerCase())
  );

  const addToCart = (med: any) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === med.id);
      if (existing) {
        return prev.map(item => item.id === med.id ? { ...item, qty: item.qty + 1 } : item);
      }
      return [...prev, { ...med, qty: 1 }];
    });
  };

  const removeFromCart = (id: number) => {
    setCart(prev => prev.filter(item => item.id !== id));
  };

  const updateQty = (id: number, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.id === id) {
        const newQty = Math.max(1, item.qty + delta);
        return { ...item, qty: newQty };
      }
      return item;
    }));
  };

  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
  const discountAmount = Math.round(subtotal * 0.1); 
  const total = subtotal - discountAmount;

  const handleCheckout = async () => {
    setLoading(true); 
    try {
      // Create payment record
      await api.user.createPayment({
        title: `Pharmacy Order${selectedPharmacy ? ' - ' + selectedPharmacy.name : ''}`,
        amount: total,
        date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
      });
      
      // Create order
      await api.user.createPharmacyOrder({
          items: cart,
          total: total,
          date: new Date().toLocaleDateString()
      });
      
      setOrderPlaced(true);
      setCart([]);
      setTimeout(() => {
        setOrderPlaced(false);
        setActiveTab('medicines');
      }, 3000);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex bg-gray-50 min-h-screen" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      <Sidebar userType="user" onNavigate={onNavigate} currentView={View.USER_PHARMACIES} />
      <div className="flex-1 md:ml-64 md:rtl:mr-64 md:rtl:ml-0 transition-all">
        <TopBar userType="user" onNavigate={onNavigate} />
        
        <main className="p-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-slate-900">{t.title}</h1>
            <p className="text-lg text-slate-500 mt-2">{t.subtitle}</p>
          </div>

          <div className="flex gap-2 border-b border-slate-200 mb-8 text-sm font-medium text-slate-600">
             <button 
                onClick={() => setActiveTab('network')}
                className={`px-6 py-3 rounded-t-lg transition-colors ${activeTab === 'network' ? 'bg-blue-600 text-white shadow-sm' : 'hover:bg-slate-50 text-slate-600'}`}
             >
                {t.networkTab}
             </button>
             <button 
                onClick={() => setActiveTab('medicines')}
                className={`px-6 py-3 rounded-t-lg transition-colors ${activeTab === 'medicines' ? 'bg-blue-600 text-white shadow-sm' : 'hover:bg-slate-50 text-slate-600'}`}
             >
                {t.medsTab}
             </button>
             <button 
                onClick={() => setActiveTab('cart')}
                className={`px-6 py-3 rounded-t-lg transition-colors ${activeTab === 'cart' ? 'bg-blue-600 text-white shadow-sm' : 'hover:bg-slate-50 text-slate-600'}`}
             >
                {t.cartTab} ({cart.reduce((acc, item) => acc + item.qty, 0)})
             </button>
          </div>

          {loading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="w-10 h-10 animate-spin text-blue-600" />
            </div>
          ) : (
            <>
              {activeTab === 'network' && (
                <>
                  <div className="flex flex-col md:flex-row gap-4 mb-6">
                      <div className="relative flex-1">
                        <Search className="w-5 h-5 text-slate-400 absolute left-3 rtl:right-3 rtl:left-auto top-3.5" />
                        <input 
                          type="text" 
                          placeholder={t.searchPharm} 
                          value={pharmacySearch}
                          onChange={(e) => setPharmacySearch(e.target.value)}
                          className="w-full pl-10 rtl:pr-10 rtl:pl-4 pr-4 py-3 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all" 
                        />
                      </div>
                      <button 
                        onClick={() => setShowAddForm(!showAddForm)}
                        className="px-6 py-3 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 transition-colors flex items-center justify-center gap-2 whitespace-nowrap"
                      >
                        <Plus className="w-5 h-5" /> {t.addPharm}
                      </button>
                  </div>

                  {showAddForm && (
                    <div className="bg-white p-6 rounded-xl border border-blue-200 shadow-sm mb-6 animate-in fade-in slide-in-from-top-2">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="font-bold text-slate-900">{t.addPharm}</h3>
                            <button onClick={() => setShowAddForm(false)}><X className="w-5 h-5 text-slate-400" /></button>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                            <input 
                                type="text" 
                                placeholder={t.pharmName}
                                value={newPharmacy.name}
                                onChange={(e) => setNewPharmacy({...newPharmacy, name: e.target.value})}
                                className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                            />
                            <input 
                                type="text" 
                                placeholder={t.enterDist}
                                value={newPharmacy.distance}
                                onChange={(e) => setNewPharmacy({...newPharmacy, distance: e.target.value})}
                                className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                            />
                        </div>
                        <div className="flex justify-end gap-3">
                            <button onClick={() => setShowAddForm(false)} className="px-4 py-2 text-slate-600 hover:bg-slate-50 rounded-lg transition-colors">{t.cancel}</button>
                            <button onClick={handleAddPharmacy} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">{t.add}</button>
                        </div>
                    </div>
                  )}

                  <div className="space-y-6">
                     {filteredPharmacies.length > 0 ? filteredPharmacies.map((pharm, idx) => (
                         <div key={idx} className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 hover:shadow-md transition-shadow relative group">
                            <button 
                                onClick={() => handleRemovePharmacy(pharm.id)}
                                className="absolute top-4 right-4 rtl:right-auto rtl:left-4 p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                            >
                                <Trash2 className="w-5 h-5" />
                            </button>
                            <div className="flex justify-between items-start mb-4 pr-10 rtl:pr-0 rtl:pl-10">
                               <div className="flex gap-4">
                                  <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600">
                                     <Store className="w-6 h-6" />
                                  </div>
                                  <div>
                                     <h3 className="text-xl font-bold text-slate-900">{pharm.name}</h3>
                                     <div className="flex items-center gap-2 mt-1 text-sm">
                                        <div className="flex items-center text-amber-400">
                                           <Star className="w-4 h-4 fill-current" />
                                           <span className="font-semibold text-slate-900 ml-1 rtl:ml-0 rtl:mr-1">4.8</span>
                                        </div>
                                        <span className="text-slate-500">({pharm.reviews || 100} {t.reviews})</span>
                                     </div>
                                  </div>
                               </div>
                               <div className="text-right rtl:text-left">
                                  <span className="px-3 py-1 bg-green-100 text-green-700 text-xs font-bold rounded-full mb-1 inline-block rtl:dir-ltr">10% {t.off}</span>
                                  <p className="text-xs text-slate-500">{t.loyalty}</p>
                               </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm text-slate-500 border-t border-slate-100 pt-4 mb-4">
                               <div className="flex items-center gap-2">
                                  <MapPin className="w-4 h-4" />
                                  <div>
                                     <p className="text-xs text-slate-400">{t.location}</p>
                                     <p className="font-semibold text-slate-900 rtl:dir-ltr">{pharm.distance || '0.5 km'}</p>
                                  </div>
                               </div>
                               <div className="flex items-center gap-2">
                                  <Clock className="w-4 h-4" />
                                  <div>
                                     <p className="text-xs text-slate-400">{t.hours}</p>
                                     <p className="font-semibold text-slate-900 rtl:dir-ltr">09:00 AM - 10:00 PM</p>
                                  </div>
                               </div>
                               <div className="flex items-center gap-2">
                                  <Truck className="w-4 h-4" />
                                  <div>
                                     <p className="text-xs text-slate-400">{t.delivery}</p>
                                     <p className="font-semibold text-slate-900 rtl:dir-ltr">30 {t.mins}</p>
                                  </div>
                               </div>
                               <div className="flex items-center gap-2">
                                  <div>
                                     <p className="text-xs text-slate-400">{t.contact}</p>
                                     <p className="font-semibold text-slate-900 rtl:dir-ltr">+20 100 1234567</p>
                                  </div>
                               </div>
                            </div>

                            <button 
                                onClick={() => handleBrowsePharmacy(pharm)}
                                className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-xl transition-colors"
                            >
                               {t.browseOrder}
                            </button>
                         </div>
                     )) : <div className="text-center py-12 text-slate-500">{t.noPharms}</div>}
                  </div>
                </>
              )}

              {activeTab === 'medicines' && (
                <>
                  <div className="flex items-center justify-between mb-4">
                      {selectedPharmacy && (
                          <div className="flex items-center gap-2 text-sm text-slate-600 bg-blue-50 px-3 py-1.5 rounded-lg border border-blue-100">
                              <Store className="w-4 h-4 text-blue-600" />
                              <span>Ordering from: <span className="font-bold text-blue-700">{selectedPharmacy.name}</span></span>
                              <button onClick={() => setSelectedPharmacy(null)} className="ml-2 hover:text-red-500"><X className="w-3 h-3" /></button>
                          </div>
                      )}
                  </div>

                  <div className="relative mb-6">
                     <Search className="w-5 h-5 text-slate-400 absolute left-3 rtl:right-3 rtl:left-auto top-3.5" />
                     <input 
                        type="text" 
                        placeholder={t.searchMeds} 
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-10 rtl:pr-10 rtl:pl-4 pr-4 py-3 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all" 
                     />
                  </div>

                  <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 mb-6 flex items-start gap-3">
                     <Info className="w-5 h-5 text-blue-600 mt-0.5" />
                     <div>
                        <p className="text-sm font-semibold text-blue-900">{t.orderFrom} {selectedPharmacy ? selectedPharmacy.name : t.allPharmacies}</p>
                        <p className="text-xs text-blue-700">{t.deliveryInfo}</p>
                     </div>
                  </div>

                  {filteredMedicines.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                       {filteredMedicines.map((med) => (
                          <div key={med.id} className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition-shadow">
                             <div className="flex justify-between items-start mb-4">
                                <div className={`w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center text-2xl`}>
                                   💊
                                </div>
                                <div className="bg-red-100 text-red-700 text-xs font-bold px-2 py-1 rounded-full rtl:dir-ltr">
                                   {t.save} {med.save || 5} EGP
                                </div>
                             </div>
                             
                             <h3 className="font-bold text-slate-900 text-lg mb-1">{med.name}</h3>
                             <p className="text-sm text-slate-500 mb-4">{med.brand}</p>
                             
                             <div className="flex items-center gap-2 mb-4 rtl:dir-ltr">
                                <span className="text-slate-400 text-sm line-through">{med.originalPrice || med.price + 5} EGP</span>
                                <span className="text-blue-600 text-xl font-bold">{med.price} EGP</span>
                             </div>

                             <button 
                                onClick={() => addToCart(med)}
                                className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg flex items-center justify-center gap-2 transition-colors shadow-sm shadow-blue-600/20 active:scale-95"
                             >
                                <Plus className="w-4 h-4" /> {t.addToCart}
                             </button>
                          </div>
                       ))}
                    </div>
                  ) : (
                    <div className="text-center py-12 text-slate-500">
                       <p>{t.noMeds}</p>
                    </div>
                  )}
                </>
              )}

              {activeTab === 'cart' && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-8">
                  <div className="lg:col-span-2">
                     {cart.length === 0 && !orderPlaced ? (
                       <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-8 text-center flex flex-col items-center justify-center min-h-[300px]">
                          <div className="mb-4">
                             <ShoppingCart className="w-16 h-16 text-slate-200" />
                          </div>
                          <p className="text-slate-500 mb-6 text-lg">{t.cartEmpty}</p>
                          <button 
                             onClick={() => setActiveTab('medicines')}
                             className="px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-xl transition-colors shadow-sm"
                          >
                             {t.browseMeds}
                          </button>
                       </div>
                     ) : orderPlaced ? (
                        <div className="bg-green-50 rounded-xl border border-green-100 shadow-sm p-8 text-center flex flex-col items-center justify-center min-h-[300px]">
                          <div className="mb-4 bg-green-100 p-4 rounded-full">
                             <CheckCircle2 className="w-12 h-12 text-green-600" />
                          </div>
                          <h3 className="text-2xl font-bold text-green-900 mb-2">{t.success}</h3>
                          <p className="text-green-700">{t.deliveryInfo}</p>
                       </div>
                     ) : (
                       <div className="space-y-4">
                          {cart.map((item) => (
                            <div key={item.id} className="bg-white rounded-xl border border-slate-200 p-4 flex items-center gap-4">
                               <div className={`w-16 h-16 bg-blue-100 rounded-lg flex items-center justify-center text-2xl shrink-0`}>
                                  💊
                                </div>
                               <div className="flex-1">
                                  <h4 className="font-bold text-slate-900">{item.name}</h4>
                                  <p className="text-sm text-slate-500">{item.brand}</p>
                                  <div className="flex items-center gap-4 mt-2">
                                     <div className="flex items-center border border-slate-200 rounded-lg overflow-hidden">
                                        <button onClick={() => updateQty(item.id, -1)} className="px-3 py-1 hover:bg-slate-50 text-slate-600">-</button>
                                        <span className="px-3 py-1 border-x border-slate-200 text-sm font-medium">{item.qty}</span>
                                        <button onClick={() => updateQty(item.id, 1)} className="px-3 py-1 hover:bg-slate-50 text-slate-600">+</button>
                                     </div>
                                     <button onClick={() => removeFromCart(item.id)} className="text-red-500 hover:bg-red-50 p-1.5 rounded-lg transition-colors">
                                        <Trash2 className="w-4 h-4" />
                                     </button>
                                  </div>
                               </div>
                               <div className="text-right">
                                  <p className="font-bold text-blue-600 text-lg rtl:dir-ltr">{item.price * item.qty} EGP</p>
                                  <p className="text-xs text-slate-400 rtl:dir-ltr">{item.price} EGP / unit</p>
                               </div>
                            </div>
                          ))}
                       </div>
                     )}
                  </div>

                  <div className="lg:col-span-1">
                     <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 sticky top-24">
                        <h3 className="text-2xl font-bold text-slate-900 mb-6">{t.orderSum}</h3>
                        
                        <div className="space-y-3 mb-4">
                           <div className="flex justify-between text-sm">
                              <span className="text-slate-500">{t.subtotal}</span>
                              <span className="font-semibold text-slate-900 rtl:dir-ltr">{subtotal} EGP</span>
                           </div>
                           <div className="flex justify-between text-sm">
                              <span className="text-slate-500">{t.discount} (10%)</span>
                              <span className="font-semibold text-green-600 rtl:dir-ltr">-{discountAmount} EGP</span>
                           </div>
                           <div className="flex justify-between text-sm">
                              <span className="text-slate-500">{t.delivery}</span>
                              <span className="font-semibold text-slate-900">{t.free}</span>
                           </div>
                        </div>

                        <div className="border-t border-slate-100 pt-4 mb-4">
                            <div className="flex justify-between items-center">
                               <span className="font-bold text-slate-900">{t.total}</span>
                               <span className="text-2xl font-bold text-blue-600 rtl:dir-ltr">{total} EGP</span>
                            </div>
                        </div>

                        <button 
                          onClick={handleCheckout}
                          disabled={cart.length === 0}
                          className={`w-full py-3 text-white font-bold rounded-xl flex items-center justify-center gap-2 transition-colors ${
                            cart.length === 0 ? 'bg-slate-300 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700 shadow-lg shadow-blue-600/20'
                          }`}
                        >
                           <ShoppingCart className="w-5 h-5" /> {t.checkout}
                        </button>

                        <div className="mt-4 bg-green-50 border border-green-100 rounded-xl p-3 space-y-1">
                           <p className="text-xs text-green-700">✓ {t.fastest}</p>
                           <p className="text-xs text-green-700">✓ {t.verified}</p>
                        </div>
                     </div>
                  </div>
                </div>
              )}
            </>
          )}

        </main>
      </div>
    </div>
  );
};

export default UserPharmacies;
