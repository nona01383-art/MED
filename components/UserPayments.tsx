
import React, { useState, useEffect } from 'react';
import Sidebar from './Sidebar';
import TopBar from './TopBar';
import { View } from '../types';
import { Shield, Check, Download, CreditCard, Smartphone, Wallet, QrCode, Camera, TrendingUp, Plus, CheckCircle2, Loader2, Trash2 } from 'lucide-react';
import { api } from '../services/api';

interface Props {
  onNavigate: (view: View) => void;
}

const UserPayments: React.FC<Props> = ({ onNavigate }) => {
  const [activeTab, setActiveTab] = useState<'pending' | 'history' | 'methods' | 'qr'>('pending');
  const [lang, setLang] = useState<'en' | 'ar'>(() => 
    (localStorage.getItem('medsync_lang') as 'en' | 'ar') || 'en'
  );

  const [qrAmount, setQrAmount] = useState('');
  const [qrDesc, setQrDesc] = useState('');
  const [qrGenerated, setQrGenerated] = useState(false);
  const [scanning, setScanning] = useState(false);

  const [historyFilter, setHistoryFilter] = useState<'All' | 'Completed' | 'Refunded'>('All');

  const [pendingItems, setPendingItems] = useState<any[]>([]);
  const [historyItems, setHistoryItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const [paymentMethods, setPaymentMethods] = useState<any[]>([]);

  useEffect(() => {
    const handleLangChange = () => {
      setLang((localStorage.getItem('medsync_lang') as 'en' | 'ar') || 'en');
    };
    window.addEventListener('languageChange', handleLangChange);
    
    fetchPayments();

    return () => window.removeEventListener('languageChange', handleLangChange);
  }, []);

  const fetchPayments = async () => {
    setLoading(true);
    try {
      const data: any = await api.user.getPayments();
      setPendingItems(data?.pending || []);
      setHistoryItems(data?.history || []);
      setPaymentMethods(data?.methods || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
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

  const handlePay = async (id: string) => {
    setProcessingId(id);
    try {
        const success = await api.user.payBill(id);
        if (success) {
            alert(lang === 'en' ? 'Payment processed successfully!' : 'تمت عملية الدفع بنجاح!');
            fetchPayments();
        } else {
            alert(lang === 'en' ? 'Payment failed.' : 'فشلت عملية الدفع.');
        }
    } catch (error) {
        console.error("Payment error:", error);
    } finally {
        setProcessingId(null);
    }
  };

  const handlePayLater = async (id: string) => {
    setActionLoading(`paylater-${id}`);
    try {
        await api.user.schedulePaymentReminder(id);
        alert(lang === 'en' ? 'A reminder has been set for this payment.' : 'تم ضبط تذكير لهذه الدفعة.');
    } catch (e) {
        alert('Failed to set reminder');
    } finally {
        setActionLoading(null);
    }
  };

  const handleAddMethod = async () => {
    const cardNumber = prompt(lang === 'en' ? 'Enter card number (last 4 digits):' : 'أدخل رقم البطاقة (آخر 4 أرقام):');
    const cardType = prompt(lang === 'en' ? 'Card type (Visa/Mastercard):' : 'نوع البطاقة (فيزا/ماستركارد):', 'Visa');
    
    if (cardNumber && cardNumber.length === 4) {
      const newMethod = {
        id: Date.now(),
        type: cardType || 'Card',
        desc: `**** **** **** ${cardNumber}`,
        icon: 'CreditCard',
        color: 'text-blue-600',
        last4: cardNumber,
        exp: '12/28'
      };
      
      try {
        await api.user.addPaymentMethod(newMethod);
        fetchPayments();
        alert(lang === 'en' ? 'New payment method added!' : 'تم إضافة طريقة دفع جديدة!');
      } catch (e) {
        console.error(e);
        alert("Failed to add payment method");
      }
    }
  };

  const handleRemoveMethod = async (id: number) => {
    if (confirm(lang === 'en' ? 'Are you sure you want to remove this payment method?' : 'هل أنت متأكد من إزالة طريقة الدفع هذه؟')) {
        try {
            await api.user.removePaymentMethod(id);
            fetchPayments();
        } catch (e) {
            console.error(e);
            alert("Failed to remove payment method");
        }
    }
  };

  const handleDownloadReceipt = async (id: string) => {
    setActionLoading(`download-${id}`);
    try {
        const content = await api.user.generateReceipt(id);
        downloadFile(`receipt-${id}.txt`, content);
        alert(lang === 'en' ? 'Receipt downloaded successfully!' : 'تم تنزيل الإيصال بنجاح!');
    } catch (e) {
        alert('Failed to download receipt');
    } finally {
        setActionLoading(null);
    }
  };

  const handleRequestRefund = (id: string) => {
    if (confirm(lang === 'en' ? 'Are you sure you want to request a refund?' : 'هل أنت متأكد أنك تريد طلب استرداد؟')) {
      setHistoryItems(prev => prev.map(item => item.id === id ? { ...item, status: 'Refund Requested' } : item));
      alert(lang === 'en' ? 'Refund requested successfully' : 'تم طلب الاسترداد بنجاح');
    }
  };

  const handleViewRefund = (id: string) => {
    setActionLoading(`refund-${id}`);
    setTimeout(() => {
        setActionLoading(null);
        alert(lang === 'en' ? 'Refund Status: Processing (2-5 business days)' : 'حالة الاسترداد: قيد المعالجة (2-5 أيام عمل)');
    }, 1000);
  };

  const handleGenerateQR = () => {
    if (!qrAmount) {
      alert(lang === 'en' ? 'Please enter an amount' : 'الرجاء إدخال المبلغ');
      return;
    }
    setQrGenerated(true);
  };

  const handleScanQR = async () => {
    setScanning(true);
    // Simulate API delay and processing
    setTimeout(async () => {
        // Create a mock pending payment with random amount to simulate diverse transactions
        const amount = Math.floor(Math.random() * 450) + 50; // Random between 50 and 500
        const mockPayment = {
            title: `QR Payment: Pharmacy #${Math.floor(Math.random() * 1000)}`,
            amount: amount,
            date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
        };
        
        try {
            await api.user.createPayment(mockPayment);
            // Immediately mark as paid by fetching latest list and paying the newest
            const payments = await api.user.getPayments();
            if (payments.pending.length > 0) {
               await api.user.payBill(payments.pending[0].id);
            }
            
            await fetchPayments();
            setScanning(false);
            alert(lang === 'en' ? `QR Code Scanned! Payment of ${amount} EGP processed.` : `تم مسح رمز QR! تمت معالجة دفعة بقيمة ${amount} جنيه.`);
            setActiveTab('history');
        } catch (e) {
            setScanning(false);
            alert("Payment failed");
        }
    }, 2000);
  };

  const t = {
    en: {
      title: 'Payments & Billing',
      subtitle: 'Manage payments with secure e-payment options and money-back guarantee',
      guarantee: 'Money-back Guarantee',
      guaranteeText: 'Not satisfied with your consultation or service? We offer 100% refund for canceled or unfulfilled services within 24 hours.',
      learnMore: 'Learn More About Our Guarantee',
      pending: 'Pending Payments',
      history: 'Payment History',
      methods: 'Payment Methods',
      qr: 'QR Payment',
      amountDue: 'Amount Due',
      payLater: 'Pay Later',
      payNow: 'Pay Now',
      completed: 'Completed',
      refunded: 'Refunded',
      refundRequested: 'Refund Requested',
      receipt: 'Receipt',
      requestRefund: 'Request Refund',
      viewRefund: 'View Refund',
      addNew: 'Add New Method',
      saved: 'Saved',
      genQR: 'Generate QR Code',
      scanQR: 'Scan QR Code',
      amount: 'Amount',
      desc: 'Description',
      qrPlaceholder: 'QR Code will appear here',
      scanText: 'Click to scan QR code',
      startCamera: 'Start Camera',
      scanning: 'Scanning...',
      supported: 'Supported Methods',
      processing: 'Processing...',
      downloading: 'Downloading...',
      paid: 'Paid',
      noPending: 'No pending payments',
      addMethodDesc: 'This is a simulation. In a real app, a secure form would appear here.',
      generate: 'Generate',
      regenerate: 'Generate New Code',
      qrReady: 'Scan to Pay',
      filter: 'Filter',
      all: 'All',
      reset: 'Reset',
      edit: 'Edit',
      remove: 'Remove'
    },
    ar: {
      title: 'المدفوعات والفواتير',
      subtitle: 'إدارة المدفوعات بخيارات دفع إلكترونية آمنة وضمان استعادة الأموال',
      guarantee: 'ضمان استعادة الأموال',
      guaranteeText: 'غير راضٍ عن استشارتك أو الخدمة؟ نقدم استرداداً بنسبة 100% للخدمات الملغاة أو غير المنفذة خلال 24 ساعة.',
      learnMore: 'تعرف على المزيد عن ضماننا',
      pending: 'مدفوعات معلقة',
      history: 'سجل المدفوعات',
      methods: 'طرق الدفع',
      qr: 'دفع QR',
      amountDue: 'المبلغ المستحق',
      payLater: 'دفع لاحقاً',
      payNow: 'ادفع الآن',
      completed: 'مكتمل',
      refunded: 'تم الاسترداد',
      refundRequested: 'تم طلب الاسترداد',
      receipt: 'إيصال',
      requestRefund: 'طلب استرداد',
      viewRefund: 'عرض الاسترداد',
      addNew: 'إضافة طريقة جديدة',
      saved: 'محفوظ',
      genQR: 'إنشاء رمز QR',
      scanQR: 'مسح رمز QR',
      amount: 'المبلغ',
      desc: 'الوصف',
      qrPlaceholder: 'سيظهر رمز QR هنا',
      scanText: 'انقر لمسح رمز QR',
      startCamera: 'تشغيل الكاميرا',
      scanning: 'جاري المسح...',
      supported: 'الطرق المدعومة',
      processing: 'جاري الدفع...',
      downloading: 'جاري التنزيل...',
      paid: 'مدفوع',
      noPending: 'لا توجد مدفوعات معلقة',
      addMethodDesc: 'هذه محاكاة. في تطبيق حقيقي، سيظهر نموذج آمن هنا.',
      generate: 'إنشاء',
      regenerate: 'إنشاء رمز جديد',
      qrReady: 'امسح للدفع',
      filter: 'تصفية',
      all: 'الكل',
      reset: 'إعادة تعيين',
      edit: 'تعديل',
      remove: 'إزالة'
    }
  }[lang];

  const translateStatus = (status: string) => {
    if (status === 'Completed') return t.completed;
    if (status === 'Refunded') return t.refunded;
    if (status === 'Refund Requested') return t.refundRequested;
    if (status === 'Paid') return t.paid;
    return status;
  }

  const filteredHistory = historyItems.filter(item => {
    if (historyFilter === 'All') return true;
    if (historyFilter === 'Completed') return item.status === 'Completed' || item.status === 'Paid';
    if (historyFilter === 'Refunded') return item.status === 'Refunded' || item.status === 'Refund Requested';
    return true;
  });

  return (
    <div className="flex bg-gray-50 min-h-screen" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      <Sidebar userType="user" onNavigate={onNavigate} currentView={View.USER_PAYMENTS} />
      <div className="flex-1 md:ml-64 md:rtl:mr-64 md:rtl:ml-0 transition-all">
        <TopBar userType="user" onNavigate={onNavigate} />
        
        <main className="p-8">
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-slate-900">{t.title}</h1>
            <p className="text-lg text-slate-500 mt-2">{t.subtitle}</p>
          </div>

          <div className="bg-green-50 border border-green-100 rounded-xl p-8 mb-8">
             <div className="flex items-start gap-4">
                <Shield className="w-6 h-6 text-green-600 mt-1 shrink-0" />
                <div>
                   <h2 className="text-lg font-bold text-green-900 mb-2">{t.guarantee}</h2>
                   <p className="text-green-800 mb-4 max-w-3xl">{t.guaranteeText}</p>
                   <button className="bg-green-600 hover:bg-green-700 text-white px-6 py-2.5 rounded-lg font-bold text-sm transition-colors shadow-sm shadow-green-600/20">
                      {t.learnMore}
                   </button>
                </div>
             </div>
          </div>

          <div className="flex flex-wrap gap-2 border-b border-slate-200 mb-8 text-sm font-medium text-slate-600">
             <button 
                onClick={() => setActiveTab('pending')}
                className={`px-6 py-3 rounded-t-lg transition-colors ${activeTab === 'pending' ? 'bg-blue-600 text-white' : 'hover:bg-slate-50'}`}
             >
                {t.pending} ({pendingItems.length})
             </button>
             <button 
                onClick={() => setActiveTab('history')}
                className={`px-6 py-3 rounded-t-lg transition-colors ${activeTab === 'history' ? 'bg-blue-600 text-white' : 'hover:bg-slate-50'}`}
             >
                {t.history}
             </button>
             <button 
                onClick={() => setActiveTab('methods')}
                className={`px-6 py-3 rounded-t-lg transition-colors ${activeTab === 'methods' ? 'bg-blue-600 text-white' : 'hover:bg-slate-50'}`}
             >
                {t.methods}
             </button>
             <button 
                onClick={() => setActiveTab('qr')}
                className={`px-6 py-3 rounded-t-lg transition-colors ${activeTab === 'qr' ? 'bg-blue-600 text-white' : 'hover:bg-slate-50'}`}
             >
                {t.qr}
             </button>
          </div>

          {loading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="w-10 h-10 animate-spin text-blue-600" />
            </div>
          ) : (
            <>
              {activeTab === 'pending' && (
                <div>
                  <h2 className="text-2xl font-bold text-slate-900 mb-6">{t.pending}</h2>
                  {pendingItems.length === 0 ? (
                    <div className="bg-white rounded-xl border border-slate-200 p-12 text-center text-slate-500">
                        <CheckCircle2 className="w-12 h-12 mx-auto mb-4 text-green-500" />
                        <p className="text-lg">{t.noPending}</p>
                    </div>
                  ) : (
                    <div className="space-y-6">
                        {pendingItems.map(item => (
                          <div key={item.id} className="bg-white rounded-xl border border-slate-200 p-8 shadow-sm transition-all hover:shadow-md">
                            <div className="flex justify-between items-start mb-2">
                                <div>
                                  <h3 className="text-lg font-bold text-slate-900">{item.title}</h3>
                                  <p className="text-sm text-slate-500 mt-1 rtl:dir-ltr">{item.date}</p>
                                </div>
                                <span className="px-4 py-1 bg-yellow-100 text-yellow-800 text-xs font-bold rounded-full">Pending</span>
                            </div>
                            
                            <div className="bg-blue-50 rounded-xl p-4 mb-6 mt-4 flex items-center gap-3 text-sm text-blue-700">
                                <Check className="w-4 h-4 text-blue-600" />
                                This payment is covered by our money-back guarantee
                            </div>

                            <div className="flex items-center justify-between border-t border-slate-100 pt-6">
                                <div>
                                  <p className="text-xs text-slate-500 mb-1">{t.amountDue}</p>
                                  <p className="text-3xl font-bold text-slate-900 rtl:dir-ltr">${item.amount}</p>
                                </div>
                                <div className="flex gap-3">
                                  <button 
                                    onClick={() => handlePayLater(item.id)}
                                    disabled={actionLoading === `paylater-${item.id}`}
                                    className="px-6 py-2.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 font-medium rounded-lg transition-colors min-w-[100px] flex items-center justify-center"
                                  >
                                    {actionLoading === `paylater-${item.id}` ? <Loader2 className="w-4 h-4 animate-spin" /> : t.payLater}
                                  </button>
                                  <button 
                                      onClick={() => handlePay(item.id)}
                                      disabled={processingId === item.id}
                                      className={`px-8 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors shadow-sm shadow-blue-600/20 flex items-center gap-2 min-w-[120px] justify-center ${processingId === item.id ? 'opacity-70 cursor-wait' : ''}`}
                                  >
                                      {processingId === item.id ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                                      {t.payNow}
                                  </button>
                                </div>
                            </div>
                          </div>
                        ))}
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'history' && (
                <div>
                    <div className="flex items-center justify-between mb-6">
                      <h2 className="text-2xl font-bold text-slate-900">{t.history}</h2>
                      <div className="flex gap-2">
                        <button 
                          onClick={() => setHistoryFilter('All')}
                          className={`px-3 py-1.5 rounded-lg text-sm font-medium ${historyFilter === 'All' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-slate-600 hover:bg-gray-200'}`}
                        >
                          {t.all}
                        </button>
                        <button 
                          onClick={() => setHistoryFilter('Completed')}
                          className={`px-3 py-1.5 rounded-lg text-sm font-medium ${historyFilter === 'Completed' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-slate-600 hover:bg-gray-200'}`}
                        >
                          {t.completed}
                        </button>
                        <button 
                          onClick={() => setHistoryFilter('Refunded')}
                          className={`px-3 py-1.5 rounded-lg text-sm font-medium ${historyFilter === 'Refunded' ? 'bg-orange-100 text-orange-700' : 'bg-gray-100 text-slate-600 hover:bg-gray-200'}`}
                        >
                          {t.refunded}
                        </button>
                      </div>
                    </div>

                    <div className="space-y-4">
                      {filteredHistory.length > 0 ? filteredHistory.map(item => (
                          <div key={item.id} className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
                            <div className="flex flex-col md:flex-row justify-between items-start mb-4">
                                <div>
                                  <h3 className="text-lg font-bold text-slate-900">{item.title}</h3>
                                  <p className="text-sm text-slate-500 mt-1 rtl:dir-ltr">{item.date} • {item.method || 'Credit Card'}</p>
                                </div>
                                <div className="text-right rtl:text-left mt-2 md:mt-0">
                                  <p className="text-2xl font-bold text-slate-900 rtl:dir-ltr">${item.amount}</p>
                                  <span className={`inline-block px-3 py-1 text-xs font-bold rounded-full mt-1 ${
                                    item.status === 'Completed' || item.status === 'Paid' ? 'bg-green-100 text-green-700' : 
                                    item.status === 'Refunded' || item.status === 'Refund Requested' ? 'bg-orange-100 text-orange-700' : 'bg-blue-100 text-blue-700'
                                  }`}>
                                    {translateStatus(item.status)}
                                  </span>
                                </div>
                            </div>
                            {item.status === 'Refunded' && (
                              <div className="bg-orange-50 border border-orange-100 rounded-xl p-3 mb-4 text-sm text-orange-800">
                                  {t.refunded}: ${item.amount}
                              </div>
                            )}
                            <div className="flex gap-2">
                                <button 
                                  onClick={() => handleDownloadReceipt(item.id)}
                                  disabled={actionLoading === `download-${item.id}`}
                                  className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-gray-50 border border-slate-200 text-slate-700 rounded-lg font-medium text-sm hover:bg-slate-100 transition-colors"
                                >
                                  {actionLoading === `download-${item.id}` ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
                                  {actionLoading === `download-${item.id}` ? t.downloading : t.receipt}
                                </button>
                                {item.status === 'Completed' || item.status === 'Paid' ? (
                                  <button onClick={() => handleRequestRefund(item.id)} className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-gray-50 border border-slate-200 text-slate-700 rounded-lg font-medium text-sm hover:bg-slate-100 transition-colors">
                                    {t.requestRefund}
                                  </button>
                                ) : item.status === 'Refunded' || item.status === 'Refund Requested' ? (
                                  <button 
                                    onClick={() => handleViewRefund(item.id)}
                                    disabled={actionLoading === `refund-${item.id}`}
                                    className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-gray-50 border border-slate-200 text-slate-700 rounded-lg font-medium text-sm hover:bg-slate-100 transition-colors"
                                  >
                                    {actionLoading === `refund-${item.id}` ? <Loader2 className="w-4 h-4 animate-spin" /> : t.viewRefund}
                                  </button>
                                ) : null}
                            </div>
                          </div>
                      )) : (
                        <div className="text-center py-12 text-slate-500 bg-white rounded-xl border border-slate-200">No payment history found.</div>
                      )}
                    </div>
                </div>
              )}

              {activeTab === 'methods' && (
                <div>
                    <div className="flex items-center justify-between mb-6">
                      <h2 className="text-2xl font-bold text-slate-900">{t.methods}</h2>
                      <button 
                        onClick={handleAddMethod}
                        className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
                      >
                          <Plus className="w-4 h-4" />
                          {t.addNew}
                      </button>
                    </div>

                    <div className="space-y-4">
                      {paymentMethods.length > 0 ? paymentMethods.map(method => (
                          <div key={method.id} className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 cursor-pointer hover:shadow-md transition-shadow">
                            <div className="flex justify-between items-start">
                                <div className="flex items-start gap-4">
                                  <div className="w-12 h-12 bg-blue-50/50 rounded-xl flex items-center justify-center text-blue-600 border border-blue-100">
                                      <CreditCard className="w-6 h-6" />
                                  </div>
                                  <div>
                                      <h3 className="text-lg font-bold text-slate-900">{method.type}</h3>
                                      <p className="text-sm text-slate-500">{method.desc}</p>
                                  </div>
                                </div>
                                <div className="flex flex-col items-end gap-2">
                                    <span className="px-3 py-1 bg-green-100 text-green-700 text-xs font-bold rounded-full">{t.saved}</span>
                                    <button 
                                      onClick={(e) => { e.stopPropagation(); handleRemoveMethod(method.id); }}
                                      className="text-red-500 hover:text-red-700 text-xs flex items-center gap-1"
                                    >
                                        <Trash2 className="w-3 h-3" /> {t.remove}
                                    </button>
                                </div>
                            </div>
                          </div>
                      )) : (
                        <div className="text-center py-8 text-slate-500">No payment methods saved.</div>
                      )}
                      
                      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 cursor-pointer hover:shadow-md transition-shadow">
                          <div className="flex justify-between items-start">
                            <div className="flex items-start gap-4">
                                <div className="w-12 h-12 bg-blue-50/50 rounded-xl flex items-center justify-center text-blue-600 border border-blue-100">
                                  <TrendingUp className="w-6 h-6" />
                                </div>
                                <div>
                                  <h3 className="text-lg font-bold text-slate-900">InstaPay</h3>
                                  <p className="text-sm text-slate-500">Instant bank transfer</p>
                                </div>
                            </div>
                          </div>
                      </div>
                    </div>
                </div>
              )}

              {activeTab === 'qr' && (
                <div>
                    <h2 className="text-2xl font-bold text-slate-900 mb-6">{t.qr}</h2>
                    
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
                          <h3 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
                            <QrCode className="w-5 h-5" /> {t.genQR}
                          </h3>
                          
                          <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-2">{t.amount}</label>
                                <div className="flex gap-2">
                                  <input 
                                    type="number" 
                                    value={qrAmount}
                                    onChange={(e) => { setQrAmount(e.target.value); setQrGenerated(false); }}
                                    placeholder="Enter amount" 
                                    className="w-full px-4 py-2.5 bg-gray-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500" 
                                    onKeyDown={(e) => ["e", "E", "+", "-"].includes(e.key) && e.preventDefault()}
                                  />
                                  <span className="flex items-center px-4 bg-slate-100 border border-slate-200 rounded-xl font-medium text-slate-600">EGP</span>
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-2">{t.desc}</label>
                                <input 
                                  type="text" 
                                  value={qrDesc}
                                  onChange={(e) => setQrDesc(e.target.value)}
                                  placeholder="Payment description" 
                                  className="w-full px-4 py-2.5 bg-gray-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500" 
                                />
                            </div>
                          </div>

                          <div className="mt-6 p-6 border-2 border-dashed border-slate-200 rounded-xl bg-slate-50 flex flex-col items-center justify-center text-center h-64 relative">
                            {qrGenerated ? (
                              <>
                                <QrCode className="w-32 h-32 text-slate-800" />
                                <p className="mt-4 font-bold text-slate-900">{qrAmount} EGP</p>
                                <p className="text-xs text-slate-500">{t.qrReady}</p>
                              </>
                            ) : (
                              <>
                                <div className="w-20 h-20 bg-white rounded-xl shadow-sm mb-4 flex items-center justify-center text-3xl">
                                    <span className="text-3xl">📱</span>
                                </div>
                                <p className="text-sm text-slate-500">{t.qrPlaceholder}</p>
                              </>
                            )}
                          </div>

                          <button 
                            onClick={handleGenerateQR}
                            className="w-full mt-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-xl transition-colors"
                          >
                            {qrGenerated ? t.regenerate : t.generate}
                          </button>
                      </div>

                      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
                          <h3 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
                            <Smartphone className="w-5 h-5" /> {t.scanQR}
                          </h3>
                          <p className="text-sm text-slate-500 mb-6">Ask for payment via QR code from doctors or service providers</p>

                          <div 
                            onClick={handleScanQR}
                            className="h-64 bg-slate-100 rounded-xl border-2 border-dashed border-slate-300 flex flex-col items-center justify-center p-6 text-center cursor-pointer hover:bg-slate-50 transition-colors"
                          >
                            {scanning ? (
                                <div className="flex flex-col items-center">
                                    <Loader2 className="w-12 h-12 text-blue-600 animate-spin mb-4" />
                                    <p className="text-blue-600 font-medium">{t.scanning}</p>
                                </div>
                            ) : (
                                <>
                                    <div className="w-24 h-24 bg-gradient-to-br from-gray-200 to-gray-300 rounded-xl mb-4 flex items-center justify-center">
                                        <QrCode className="w-12 h-12 text-slate-500 opacity-50" />
                                    </div>
                                    <p className="text-slate-500 text-sm">{t.scanText}</p>
                                </>
                            )}
                          </div>

                          <div className="mt-6 p-4 bg-blue-50 border border-blue-100 rounded-xl">
                            <p className="text-xs font-bold text-blue-700 mb-1">{t.supported}</p>
                            <p className="text-sm text-blue-600">Vodafone Cash, Fawry, InstaPay, CBE, Ahly, CIB</p>
                          </div>

                          <button 
                            onClick={handleScanQR}
                            disabled={scanning}
                            className="w-full mt-6 py-2.5 bg-gray-50 hover:bg-gray-100 border border-slate-200 text-slate-700 font-medium rounded-xl transition-colors flex items-center justify-center gap-2"
                          >
                            <Camera className="w-4 h-4" /> {t.startCamera}
                          </button>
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

export default UserPayments;
