
import React, { useState, useEffect } from 'react';
import Sidebar from './Sidebar';
import TopBar from './TopBar';
import { View } from '../types';
import { Check, CreditCard, RefreshCw, Calendar, Tag, AlertCircle, Plus, Trash2, Loader2, Download, X, ShieldCheck } from 'lucide-react';
import { api } from '../services/api';

interface Props {
  onNavigate: (view: View) => void;
}

const DoctorSubscription: React.FC<Props> = ({ onNavigate }) => {
  const [lang, setLang] = useState<'en' | 'ar'>(() => 
    (localStorage.getItem('medsync_lang') as 'en' | 'ar') || 'en'
  );

  const [currentPlan, setCurrentPlan] = useState<'Basic' | 'Premium' | 'Enterprise'>('Premium');
  const [subscription, setSubscription] = useState<any>({
    price: '$99',
    startDate: 'Dec 1, 2024',
    renewalDate: 'Jan 1, 2025',
    status: 'active'
  });

  const [paymentMethods, setPaymentMethods] = useState<any[]>([]);
  const [billingHistory, setBillingHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  // Modal States
  const [showAddCard, setShowAddCard] = useState(false);
  const [cardForm, setCardForm] = useState({ name: '', number: '', expiry: '', cvc: '' });
  const [planToProcess, setPlanToProcess] = useState<string | null>(null);
  const [methodToRemove, setMethodToRemove] = useState<number | null>(null);

  useEffect(() => {
    const handleLangChange = () => {
      setLang((localStorage.getItem('medsync_lang') as 'en' | 'ar') || 'en');
    };
    window.addEventListener('languageChange', handleLangChange);
    return () => window.removeEventListener('languageChange', handleLangChange);
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [sub, methods, bills] = await Promise.all([
            api.doctor.getSubscription(),
            api.doctor.getPaymentMethods(),
            api.doctor.getBillingHistory()
        ]);
        
        if (sub) {
            setSubscription(sub);
            setCurrentPlan(sub.plan);
        }
        setPaymentMethods(methods || []);
        setBillingHistory(bills || []);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleUpgradeClick = (plan: string) => {
    if (plan === currentPlan) return;
    setPlanToProcess(plan);
  };

  const confirmPlanChange = async () => {
    if (!planToProcess) return;
    setProcessing(true);
    try {
      const updatedSub = await api.doctor.updateSubscription(planToProcess);
      setSubscription(updatedSub);
      setCurrentPlan(updatedSub.plan);
      
      const bills = await api.doctor.getBillingHistory();
      setBillingHistory(bills);
      
      setPlanToProcess(null);
      alert(lang === 'en' ? 'Plan updated successfully!' : 'تم تحديث الخطة بنجاح!');
    } catch (e) {
      alert(lang === 'en' ? 'Failed to update plan' : 'فشل تحديث الخطة');
    } finally {
      setProcessing(false);
    }
  };

  const handleSaveCard = async () => {
    if (!cardForm.number || !cardForm.name || !cardForm.expiry || !cardForm.cvc) {
        alert(lang === 'en' ? 'Please fill all fields' : 'يرجى ملء جميع الحقول');
        return;
    }
    if (cardForm.number.length < 16) {
        alert(lang === 'en' ? 'Invalid card number' : 'رقم البطاقة غير صحيح');
        return;
    }

    setProcessing(true);
    try {
        const newCard = {
            id: Date.now(),
            type: cardForm.number.startsWith('4') ? 'Visa' : 'Mastercard',
            last4: cardForm.number.slice(-4),
            exp: cardForm.expiry,
            desc: `**** **** **** ${cardForm.number.slice(-4)}`,
            icon: 'CreditCard'
        };
        await api.doctor.addPaymentMethod(newCard);
        setPaymentMethods([...paymentMethods, newCard]);
        setShowAddCard(false);
        setCardForm({ name: '', number: '', expiry: '', cvc: '' });
        alert(lang === 'en' ? 'Payment method added successfully' : 'تم إضافة طريقة الدفع بنجاح');
    } catch (e) {
        alert('Failed to add card');
    } finally {
        setProcessing(false);
    }
  };

  const handleRemoveClick = (id: number) => {
    setMethodToRemove(id);
  };

  const confirmRemoveMethod = async () => {
    if (!methodToRemove) return;
    setProcessing(true);
    try {
        await api.doctor.removePaymentMethod(methodToRemove);
        setPaymentMethods(paymentMethods.filter(pm => pm.id !== methodToRemove));
        setMethodToRemove(null);
    } catch(e) {
        alert('Failed to remove method');
    } finally {
        setProcessing(false);
    }
  };

  const downloadFile = (filename: string, content: string) => {
    const element = document.createElement('a');
    const file = new Blob([content], {type: 'text/plain'});
    element.href = URL.createObjectURL(file);
    element.download = filename;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const handleDownloadInvoice = (invoiceId: string) => {
    setDownloadingId(invoiceId);
    setTimeout(() => {
        downloadFile(`${invoiceId}.txt`, `Invoice: ${invoiceId}\nDate: ${new Date().toDateString()}\nAmount: $99.00\nStatus: Paid`);
        setDownloadingId(null);
    }, 1500);
  };

  const handleCardInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      let { name, value } = e.target;
      if (name === 'number' || name === 'cvc') {
          value = value.replace(/\D/g, '');
      }
      if (name === 'expiry') {
          value = value.replace(/[^\d/]/g, '');
          if (value.length === 2 && cardForm.expiry.length === 1) value += '/';
      }
      setCardForm({ ...cardForm, [name]: value });
  };

  const t = {
    en: {
      title: 'Subscription & Billing',
      subtitle: 'Manage your subscription plan and payment methods',
      currentPlan: 'Current Plan',
      active: 'active',
      currSub: 'Your current subscription',
      price: 'Price',
      month: '/month',
      billingCycle: 'Billing Cycle',
      monthly: 'Monthly',
      started: 'Started',
      renewal: 'Renewal',
      features: 'Included Features',
      feat1: 'Unlimited patient consultations',
      feat2: 'Online consultation feature',
      feat3: 'Home visit scheduling',
      feat4: 'Patient history management',
      feat5: 'Advanced analytics',
      feat6: 'Priority support',
      feat7: 'Custom branding',
      feat8: 'Integration with external services',
      upgrade: 'Upgrade Plan',
      cancel: 'Cancel Subscription',
      otherPlans: 'Other Plans',
      basic: 'Basic',
      basicDesc: 'Perfect for new doctors',
      basicPrice: '$49',
      switchBasic: 'Switch to Basic',
      premium: 'Premium',
      premiumDesc: 'Most popular plan',
      premiumPrice: '$99',
      currentPlanBtn: 'Current Plan',
      enterprise: 'Enterprise',
      entDesc: 'For established clinics',
      entPrice: '$199',
      switchEnt: 'Switch to Enterprise',
      switchPrem: 'Switch to Premium',
      paymentMethod: 'Payment Method',
      expires: 'Expires',
      edit: 'Edit',
      remove: 'Remove',
      addMethod: 'Add Payment Method',
      billingHistory: 'Billing History',
      billingDesc: 'Your recent invoices and payment records',
      paid: 'paid',
      download: 'Download',
      downloading: 'Downloading...',
      renewalAlert: 'Subscription Renewal',
      renewalMsg: 'Your plan will be renewed automatically. If you wish to cancel or change your plan, please do so before the renewal date.',
      noMethods: 'No payment methods added.',
      upgrading: 'Updating...',
      addCardTitle: 'Add New Card',
      cardName: 'Cardholder Name',
      cardNumber: 'Card Number',
      expiry: 'Expiry (MM/YY)',
      cvc: 'CVC',
      saveCard: 'Save Card',
      cancelModal: 'Cancel',
      confirmChange: 'Confirm Plan Change',
      confirmChangeDesc: `Are you sure you want to switch to the ${planToProcess} plan?`,
      confirm: 'Confirm Change',
      downgradeWarning: 'Note: Downgrading may limit access to premium features.',
      secure: 'Secure Payment',
      removeTitle: 'Remove Payment Method',
      removeMessage: 'Are you sure you want to remove this card? This action cannot be undone.'
    },
    ar: {
      title: 'الاشتراك والفواتير',
      subtitle: 'إدارة خطة اشتراكك وطرق الدفع',
      currentPlan: 'الخطة الحالية',
      active: 'نشط',
      currSub: 'اشتراكك الحالي',
      price: 'السعر',
      month: '/شهرياً',
      billingCycle: 'دورة الفوترة',
      monthly: 'شهري',
      started: 'بدأ في',
      renewal: 'تجديد',
      features: 'الميزات المضمنة',
      feat1: 'استشارات غير محدودة للمرضى',
      feat2: 'ميزة الاستشارة عبر الإنترنت',
      feat3: 'جدولة الزيارات المنزلية',
      feat4: 'إدارة سجل المرضى',
      feat5: 'تحليلات متقدمة',
      feat6: 'دعم ذو أولوية',
      feat7: 'علامة تجارية مخصصة',
      feat8: 'التكامل مع خدمات خارجية',
      upgrade: 'ترقية الخطة',
      cancel: 'إلغاء الاشتراك',
      otherPlans: 'خطط أخرى',
      basic: 'أساسي',
      basicDesc: 'مثالي للأطباء الجدد',
      basicPrice: '$49',
      switchBasic: 'التبديل إلى الأساسي',
      premium: 'مميز',
      premiumDesc: 'الخطة الأكثر شعبية',
      premiumPrice: '$99',
      currentPlanBtn: 'الخطة الحالية',
      enterprise: 'مؤسسي',
      entDesc: 'للعيادات القائمة',
      entPrice: '$199',
      switchEnt: 'التبديل إلى المؤسسي',
      switchPrem: 'التبديل إلى المميز',
      paymentMethod: 'طريقة الدفع',
      expires: 'ينتهي',
      edit: 'تعديل',
      remove: 'إزالة',
      addMethod: 'إضافة طريقة دفع',
      billingHistory: 'سجل الفواتير',
      billingDesc: 'فواتيرك الحديثة وسجلات الدفع',
      paid: 'مدفوع',
      download: 'تنزيل',
      downloading: 'جاري التنزيل...',
      renewalAlert: 'تجديد الاشتراك',
      renewalMsg: 'سيتم تجديد خطتك تلقائياً. إذا كنت ترغب في إلغاء أو تغيير خطتك، يرجى القيام بذلك قبل تاريخ التجديد.',
      noMethods: 'لم تتم إضافة طرق دفع.',
      upgrading: 'جاري التحديث...',
      addCardTitle: 'إضافة بطاقة جديدة',
      cardName: 'اسم حامل البطاقة',
      cardNumber: 'رقم البطاقة',
      expiry: 'تاريخ الانتهاء',
      cvc: 'رمز الأمان (CVC)',
      saveCard: 'حفظ البطاقة',
      cancelModal: 'إلغاء',
      confirmChange: 'تأكيد تغيير الخطة',
      confirmChangeDesc: `هل أنت متأكد من التبديل إلى خطة ${planToProcess}؟`,
      confirm: 'تأكيد التغيير',
      downgradeWarning: 'ملاحظة: قد يؤدي التخفيض إلى تقييد الوصول للميزات المميزة.',
      secure: 'دفع آمن',
      removeTitle: 'إزالة طريقة الدفع',
      removeMessage: 'هل أنت متأكد من إزالة هذه البطاقة؟ لا يمكن التراجع عن هذا الإجراء.'
    }
  }[lang];

  const getPrice = (plan: string) => {
    switch(plan) {
      case 'Basic': return t.basicPrice;
      case 'Premium': return t.premiumPrice;
      case 'Enterprise': return t.entPrice;
      default: return t.premiumPrice;
    }
  };

  const getPlanName = (plan: string) => {
    switch(plan) {
      case 'Basic': return t.basic;
      case 'Premium': return t.premium;
      case 'Enterprise': return t.enterprise;
      default: return t.premium;
    }
  }

  const featuresList = [
    t.feat1, t.feat2, t.feat3, t.feat4,
    ...(currentPlan !== 'Basic' ? [t.feat5, t.feat6] : []),
    ...(currentPlan === 'Enterprise' ? [t.feat7, t.feat8] : [])
  ];

  const plans = [
    { 
      id: 'Basic', 
      title: t.basic, 
      desc: t.basicDesc, 
      price: t.basicPrice, 
      features: [t.feat1, t.feat2, t.feat4],
      btnText: t.switchBasic 
    },
    { 
      id: 'Premium', 
      title: t.premium, 
      desc: t.premiumDesc, 
      price: t.premiumPrice, 
      features: [t.feat1, t.feat2, t.feat3, t.feat4, t.feat5],
      btnText: t.switchPrem
    },
    { 
      id: 'Enterprise', 
      title: t.enterprise, 
      desc: t.entDesc, 
      price: t.entPrice, 
      features: [t.feat1, t.feat2, t.feat3, t.feat4, t.feat5, t.feat6],
      btnText: t.switchEnt
    }
  ];

  if (loading) {
      return (
        <div className="flex bg-gray-50 min-h-screen items-center justify-center">
            <Loader2 className="w-10 h-10 animate-spin text-blue-600" />
        </div>
      );
  }

  return (
    <div className="flex bg-gray-50 min-h-screen" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      <Sidebar userType="doctor" onNavigate={onNavigate} currentView={View.DOCTOR_SUBSCRIPTION} />
      <div className="flex-1 md:ml-64 md:rtl:mr-64 md:rtl:ml-0 transition-all">
        <TopBar userType="doctor" onNavigate={onNavigate} />
        
        <main className="p-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-slate-900">{t.title}</h1>
            <p className="text-slate-500 mt-2">{t.subtitle}</p>
          </div>

          <div className="bg-white rounded-xl border border-blue-200 shadow-sm mb-8 bg-gradient-to-br from-blue-50 to-cyan-50 overflow-hidden">
             <div className="p-8">
                <div className="flex justify-between items-start mb-6">
                   <div>
                      <div className="flex items-center gap-3 mb-2">
                         <h3 className="text-2xl font-bold text-slate-900">{getPlanName(currentPlan)}</h3>
                         <span className="px-3 py-1 bg-green-500 text-white text-xs font-bold rounded-full uppercase tracking-wide">{t.active}</span>
                      </div>
                      <p className="text-slate-500">{t.currSub}</p>
                   </div>
                </div>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8 pb-8 border-b border-blue-200/60">
                   <div>
                      <p className="text-xs font-medium text-slate-500 mb-1">{t.price}</p>
                      <p className="text-2xl font-bold text-slate-900 rtl:dir-ltr">{subscription.price}<span className="text-sm font-normal text-slate-500">{t.month}</span></p>
                   </div>
                   <div>
                      <p className="text-xs font-medium text-slate-500 mb-1">{t.billingCycle}</p>
                      <p className="font-semibold text-slate-900">{t.monthly}</p>
                   </div>
                   <div>
                      <p className="text-xs font-medium text-slate-500 mb-1">{t.started}</p>
                      <p className="font-semibold text-slate-900 rtl:dir-ltr">{subscription.startDate}</p>
                   </div>
                   <div>
                      <p className="text-xs font-medium text-slate-500 mb-1">{t.renewal}</p>
                      <p className="font-semibold text-slate-900 rtl:dir-ltr">{subscription.renewalDate}</p>
                   </div>
                </div>

                <div className="mb-8">
                   <h4 className="font-semibold text-slate-900 mb-4">{t.features}</h4>
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {featuresList.map((feat, idx) => (
                        <div key={idx} className="flex items-center gap-2 text-sm text-slate-700">
                          <Check className="w-4 h-4 text-green-600" /> {feat}
                        </div>
                      ))}
                   </div>
                </div>

                <div className="flex gap-4">
                   <button 
                     onClick={() => document.getElementById('other-plans')?.scrollIntoView({ behavior: 'smooth' })}
                     className="flex items-center gap-2 px-6 py-2.5 bg-white border border-slate-200 rounded-lg font-medium text-slate-700 hover:bg-slate-50 transition-colors shadow-sm"
                   >
                      <RefreshCw className="w-4 h-4" /> {t.upgrade}
                   </button>
                   <button 
                     onClick={() => handleUpgradeClick('Basic')}
                     disabled={currentPlan === 'Basic'}
                     className={`px-6 py-2.5 font-medium transition-colors text-sm rounded-lg ${currentPlan === 'Basic' ? 'text-gray-400 cursor-not-allowed' : 'text-slate-600 hover:text-red-600 hover:bg-red-50 border border-transparent hover:border-red-100'}`}
                   >
                      {t.cancel}
                   </button>
                </div>
             </div>
          </div>

          <div className="mb-12" id="other-plans">
             <h2 className="text-2xl font-bold text-slate-900 mb-6">{t.otherPlans}</h2>
             <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {plans.map((plan) => (
                  <div key={plan.id} className={`bg-white rounded-xl border ${currentPlan === plan.id ? 'border-2 border-blue-500 shadow-md' : 'border-slate-200 shadow-sm'} p-6 flex flex-col relative transition-all hover:shadow-lg`}>
                     {currentPlan === plan.id && <span className="absolute top-4 right-4 rtl:right-auto rtl:left-4 px-2 py-0.5 bg-blue-600 text-white text-[10px] font-bold uppercase rounded-full">{t.active}</span>}
                     <h3 className="text-lg font-bold text-slate-900">{plan.title}</h3>
                     <p className="text-sm text-slate-500 mb-4">{plan.desc}</p>
                     <div className="mb-6">
                        <span className="text-3xl font-bold text-slate-900 rtl:dir-ltr">{plan.price}</span><span className="text-slate-500 text-sm">{t.month}</span>
                     </div>
                     <div className="space-y-3 mb-8 flex-1">
                        {plan.features.map((feat, i) => (
                          <div key={i} className="flex items-start gap-2 text-sm text-slate-600">
                            <Check className="w-4 h-4 text-green-600 mt-0.5 shrink-0" /> {feat}
                          </div>
                        ))}
                     </div>
                     <button 
                        onClick={() => handleUpgradeClick(plan.id)}
                        disabled={currentPlan === plan.id}
                        className={`w-full py-2.5 rounded-lg font-medium transition-colors flex items-center justify-center gap-2 ${currentPlan === plan.id ? 'bg-gray-100 text-slate-400 cursor-default' : 'bg-blue-600 text-white hover:bg-blue-700 shadow-sm'}`}
                     >
                        {currentPlan === plan.id ? t.currentPlanBtn : plan.btnText}
                     </button>
                  </div>
                ))}
             </div>
          </div>

          <div className="mb-8">
             <h2 className="text-xl font-bold text-slate-900 mb-4">{t.paymentMethod}</h2>
             <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
                {paymentMethods.length > 0 ? paymentMethods.map(method => (
                  <div key={method.id} className="flex items-center justify-between bg-slate-50 p-4 rounded-xl border border-slate-100 mb-4 hover:border-slate-200 transition-colors">
                     <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center border border-slate-200 text-slate-400">
                           <CreditCard className="w-5 h-5" />
                        </div>
                        <div>
                           <p className="font-semibold text-slate-900">{method.type} ending in {method.last4}</p>
                           <p className="text-sm text-slate-500 rtl:dir-ltr">{t.expires} {method.exp}</p>
                        </div>
                     </div>
                     <div className="flex gap-2">
                        <button 
                          onClick={() => handleRemoveClick(method.id)}
                          className="px-3 py-1.5 bg-white border border-slate-200 text-red-600 rounded-lg text-xs font-medium hover:bg-red-50 transition-colors flex items-center gap-1"
                        >
                          <Trash2 className="w-3 h-3" /> {t.remove}
                        </button>
                     </div>
                  </div>
                )) : (
                    <div className="text-center py-4 text-slate-500">{t.noMethods}</div>
                )}
                
                <button 
                  onClick={() => setShowAddCard(true)}
                  className="w-full py-2.5 border border-dashed border-slate-300 text-slate-600 rounded-xl font-medium hover:bg-slate-50 transition-colors flex items-center justify-center gap-2"
                >
                   <Plus className="w-4 h-4" /> {t.addMethod}
                </button>
             </div>
          </div>

          <div>
             <h2 className="text-xl font-bold text-slate-900 mb-4">{t.billingHistory}</h2>
             <p className="text-slate-500 mb-4 text-sm">{t.billingDesc}</p>
             <div className="space-y-3">
                {billingHistory.map((bill: any) => (
                    <div key={bill.id} className="bg-white p-4 rounded-xl border border-slate-200 flex items-center justify-between hover:border-slate-300 transition-colors">
                        <div className="flex items-center gap-4">
                            <div className="p-2 bg-slate-100 rounded-lg text-slate-500"><Calendar className="w-5 h-5" /></div>
                            <div>
                                <p className="font-semibold text-slate-900 rtl:dir-ltr">{bill.date}</p>
                                <p className="text-xs text-slate-500">{bill.plan} - {bill.id}</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-6">
                            <span className="px-2 py-0.5 bg-green-600 text-white text-xs font-bold rounded-full uppercase">{t.paid}</span>
                            <span className="font-semibold text-slate-900 w-16 text-right rtl:dir-ltr">{bill.amount}</span>
                            <button 
                                onClick={() => handleDownloadInvoice(bill.id)}
                                disabled={downloadingId === bill.id}
                                className="text-sm font-medium text-slate-600 hover:text-blue-600 flex items-center gap-1 transition-colors"
                            >
                                {downloadingId === bill.id ? <Loader2 className="w-3 h-3 animate-spin" /> : <Download className="w-3 h-3" />}
                                {t.download}
                            </button>
                        </div>
                    </div>
                ))}
             </div>
          </div>

          <div className="mt-8 bg-yellow-50 border border-yellow-100 p-6 rounded-xl flex items-start gap-4">
             <AlertCircle className="w-5 h-5 text-yellow-600 mt-0.5 shrink-0" />
             <div>
                <h4 className="font-semibold text-yellow-900">{t.renewalAlert}</h4>
                <p className="text-sm text-yellow-800 mt-1">{t.renewalMsg}</p>
             </div>
          </div>

          {/* Add Card Modal */}
          {showAddCard && (
            <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in duration-200">
                <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl p-6 animate-in zoom-in-95 duration-200">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-xl font-bold text-slate-900">{t.addCardTitle}</h3>
                        <button onClick={() => setShowAddCard(false)} className="text-slate-400 hover:text-slate-600 transition-colors">
                            <X className="w-5 h-5" />
                        </button>
                    </div>
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">{t.cardName}</label>
                            <input 
                                type="text"
                                name="name"
                                value={cardForm.name}
                                onChange={handleCardInputChange}
                                className="w-full px-4 py-2 bg-gray-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                                placeholder="John Doe"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">{t.cardNumber}</label>
                            <div className="relative">
                                <input 
                                    type="text"
                                    name="number"
                                    value={cardForm.number}
                                    onChange={handleCardInputChange}
                                    maxLength={16}
                                    className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                                    placeholder="0000 0000 0000 0000"
                                />
                                <CreditCard className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">{t.expiry}</label>
                                <input 
                                    type="text"
                                    name="expiry"
                                    value={cardForm.expiry}
                                    onChange={handleCardInputChange}
                                    maxLength={5}
                                    className="w-full px-4 py-2 bg-gray-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                                    placeholder="MM/YY"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">{t.cvc}</label>
                                <input 
                                    type="text"
                                    name="cvc"
                                    value={cardForm.cvc}
                                    onChange={handleCardInputChange}
                                    maxLength={3}
                                    className="w-full px-4 py-2 bg-gray-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                                    placeholder="123"
                                />
                            </div>
                        </div>
                        
                        <div className="flex items-center gap-2 text-xs text-slate-500 mt-2 bg-slate-50 p-2 rounded">
                            <ShieldCheck className="w-3 h-3 text-green-600" /> {t.secure}
                        </div>

                        <div className="flex gap-3 mt-6">
                            <button onClick={() => setShowAddCard(false)} className="flex-1 py-2.5 border border-slate-200 text-slate-700 rounded-xl font-medium hover:bg-slate-50 transition-colors">
                                {t.cancelModal}
                            </button>
                            <button 
                                onClick={handleSaveCard}
                                disabled={processing}
                                className="flex-1 py-2.5 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 transition-colors flex items-center justify-center gap-2 shadow-sm"
                            >
                                {processing ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                                {t.saveCard}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
          )}

          {/* Confirm Plan Change Modal */}
          {planToProcess && (
            <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in duration-200">
                <div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl p-6 animate-in zoom-in-95 duration-200 text-center">
                    <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4 text-blue-600">
                        <RefreshCw className="w-6 h-6" />
                    </div>
                    <h3 className="text-xl font-bold text-slate-900 mb-2">{t.confirmChange}</h3>
                    <p className="text-slate-500 mb-6">{t.confirmChangeDesc}</p>
                    
                    {planToProcess === 'Basic' && (
                        <div className="bg-orange-50 border border-orange-100 rounded-lg p-3 mb-6 text-xs text-orange-800 text-left">
                            <AlertCircle className="w-3 h-3 inline mr-1 mb-0.5" />
                            {t.downgradeWarning}
                        </div>
                    )}

                    <div className="flex gap-3">
                        <button onClick={() => setPlanToProcess(null)} className="flex-1 py-2.5 border border-slate-200 text-slate-700 rounded-xl font-medium hover:bg-slate-50 transition-colors">
                            {t.cancelModal}
                        </button>
                        <button 
                            onClick={confirmPlanChange}
                            disabled={processing}
                            className="flex-1 py-2.5 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 transition-colors flex items-center justify-center gap-2 shadow-sm"
                        >
                            {processing ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                            {t.confirm}
                        </button>
                    </div>
                </div>
            </div>
          )}

          {/* Delete Confirmation Modal */}
          {methodToRemove && (
            <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in duration-200">
                <div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl p-6 animate-in zoom-in-95 duration-200 text-center">
                    <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4 text-red-600">
                        <Trash2 className="w-6 h-6" />
                    </div>
                    <h3 className="text-xl font-bold text-slate-900 mb-2">{t.removeTitle}</h3>
                    <p className="text-slate-500 mb-6">{t.removeMessage}</p>
                    
                    <div className="flex gap-3">
                        <button onClick={() => setMethodToRemove(null)} className="flex-1 py-2.5 border border-slate-200 text-slate-700 rounded-xl font-medium hover:bg-slate-50 transition-colors">
                            {t.cancelModal}
                        </button>
                        <button 
                            onClick={confirmRemoveMethod}
                            disabled={processing}
                            className="flex-1 py-2.5 bg-red-600 text-white rounded-xl font-medium hover:bg-red-700 transition-colors flex items-center justify-center gap-2 shadow-sm"
                        >
                            {processing ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                            {t.remove}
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

export default DoctorSubscription;
