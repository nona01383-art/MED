
import React, { useState, useEffect } from 'react';
import Sidebar from './Sidebar';
import TopBar from './TopBar';
import { View } from '../types';
import { 
  Watch, 
  Activity, 
  Check,
  Zap,
  Scale,
  Plus,
  TrendingUp
} from 'lucide-react';
import { api } from '../services/api';

interface Props {
  onNavigate: (view: View) => void;
}

const UserWearables: React.FC<Props> = ({ onNavigate }) => {
  const [activeTab, setActiveTab] = useState<'devices' | 'data' | 'available'>('devices');
  const [lang, setLang] = useState<'en' | 'ar'>(() => 
    (localStorage.getItem('medsync_lang') as 'en' | 'ar') || 'en'
  );

  const [connectedDevices, setConnectedDevices] = useState<any[]>([]);
  const [availableDevices, setAvailableDevices] = useState<any[]>([]);
  const [metrics, setMetrics] = useState<any>(null);

  const fetchWearables = async () => {
    try {
        const data = await api.user.getWearables();
        if (data && Array.isArray(data)) {
            const mapped = data.map((d: any) => ({
                ...d,
                icon: d.type === 'Smartwatch' ? Watch : d.type === 'Smart Scale' ? Scale : Activity,
                iconColor: 'text-blue-500' // Ensure color property exists or use default
            }));
            setConnectedDevices(mapped);
        }
    } catch (e) {
        console.error(e);
    }
  };

  const fetchAvailable = async () => {
      try {
          const data = await api.user.getAvailableWearables();
          if (data && Array.isArray(data)) {
              // Map icon string to component if needed, though in mock it sends 'Watch' string
              const mapped = data.map((d: any) => ({
                  ...d,
                  IconComponent: d.icon === 'Watch' ? Watch : d.icon === 'Scale' ? Scale : Activity
              }));
              setAvailableDevices(mapped);
          }
      } catch (e) {
          console.error(e);
      }
  };

  const fetchMetrics = async () => {
      try {
          const data = await api.user.getWearableMetrics();
          setMetrics(data);
      } catch (e) {
          console.error(e);
      }
  };

  useEffect(() => {
    fetchWearables();
    fetchAvailable();
    fetchMetrics();
    
    // Poll for real-time metrics updates (simulating step count increasing)
    const interval = setInterval(fetchMetrics, 5000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleLangChange = () => {
      setLang((localStorage.getItem('medsync_lang') as 'en' | 'ar') || 'en');
    };
    window.addEventListener('languageChange', handleLangChange);
    return () => window.removeEventListener('languageChange', handleLangChange);
  }, []);

  const handleDisconnect = async (id: string) => {
    if (confirm(lang === 'en' ? 'Disconnect this device?' : 'فصل هذا الجهاز؟')) {
      await api.user.disconnectWearable(id);
      fetchWearables();
    }
  };

  const handleConnect = async (name: string, type: string) => {
    const newDevice = {
        id: `dev-${Date.now()}`,
        name: name,
        type: type,
        lastSync: 'Connected just now',
        battery: 100,
        status: 'connected'
    };
    
    await api.user.connectWearable(newDevice);
    alert(lang === 'en' ? 'Device connected successfully!' : 'تم توصيل الجهاز بنجاح!');
    await fetchWearables();
    setActiveTab('devices');
  };

  const t = {
    en: {
      title: 'Connected Health Devices',
      subtitle: 'Connect and sync wearables to track your health metrics',
      myDevices: 'My Devices',
      healthData: 'Health Data',
      availDevices: 'Available Devices',
      connectedDevices: 'Connected Devices',
      connectNewTitle: 'Connect New Device',
      connected: 'Connected',
      lastSync: 'Last sync:',
      battery: 'Battery',
      metrics: 'Metrics',
      tracked: 'tracked',
      trackedMetrics: 'Tracked Metrics:',
      syncNow: 'Sync Now',
      disconnect: 'Disconnect',
      connectDevice: 'Connect Device',
      features: 'Features:',
      syncTitle: 'Sync Your Health Data',
      syncDesc: 'Connect your wearable devices to automatically sync health metrics like heart rate, steps, sleep, and more to your MedSync profile.',
      syncDesc2: 'Share this data with your doctors for better health insights and personalized recommendations.',
      today: 'Today',
      steps: 'Steps',
      target: 'Target:',
      ofTarget: '% of target',
      heartRate: 'Heart Rate',
      sleep: 'Sleep',
      workouts: 'Workouts',
      noDevices: 'No devices connected'
    },
    ar: {
      title: 'الأجهزة الصحية المتصلة',
      subtitle: 'قم بتوصيل ومزامنة الأجهزة القابلة للارتداء لتتبع مقاييس صحتك',
      myDevices: 'أجهزتي',
      healthData: 'البيانات الصحية',
      availDevices: 'الأجهزة المتاحة',
      connectedDevices: 'الأجهزة المتصلة',
      connectNewTitle: 'توصيل الجهاز الجديد',
      connected: 'متصل',
      lastSync: 'آخر مزامنة:',
      battery: 'البطارية',
      metrics: 'المقاييس',
      tracked: 'يتم تتبعها',
      trackedMetrics: 'المقاييس المتتبعة:',
      syncNow: 'مزامنة الآن',
      disconnect: 'فصل',
      connectDevice: 'توصيل الجهاز',
      features: 'الميزات:',
      syncTitle: 'مزامنة بياناتك الصحية',
      syncDesc: 'قم بتوصيل أجهزتك القابلة للارتداء لمزامنة المقاييس الصحية تلقائياً مثل معدل ضربات القلب والخطوات والنوم والمزيد إلى ملفك الشخصي.',
      syncDesc2: 'شارك هذه البيانات مع أطبائك للحصول على رؤى صحية أفضل وتوصيات مخصصة.',
      today: 'اليوم',
      steps: 'الخطوات',
      target: 'الهدف:',
      ofTarget: '% من الهدف',
      heartRate: 'معدل ضربات القلب',
      sleep: 'النوم',
      workouts: 'التمارين',
      noDevices: 'لا توجد أجهزة متصلة'
    }
  }[lang];

  return (
    <div className="flex bg-gray-50 min-h-screen" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      <Sidebar userType="user" onNavigate={onNavigate} currentView={View.USER_WEARABLES} />
      <div className="flex-1 md:ml-64 md:rtl:mr-64 md:rtl:ml-0 transition-all">
        <TopBar userType="user" onNavigate={onNavigate} />
        
        <main className="p-8">
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-slate-900 leading-tight">{t.title}</h1>
            <p className="text-lg text-slate-500 mt-2">{t.subtitle}</p>
          </div>

          <div className="flex flex-wrap gap-2 mb-8 border-b border-slate-200 pb-2">
             <button 
                onClick={() => setActiveTab('devices')}
                className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${activeTab === 'devices' ? 'bg-blue-500 text-white' : 'text-slate-600 hover:bg-slate-100'}`}
             >
                {t.myDevices}
             </button>
             <button 
                onClick={() => setActiveTab('data')}
                className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${activeTab === 'data' ? 'bg-blue-500 text-white' : 'text-slate-600 hover:bg-slate-100'}`}
             >
                {t.healthData}
             </button>
             <button 
                onClick={() => setActiveTab('available')}
                className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${activeTab === 'available' ? 'bg-blue-500 text-white' : 'text-slate-600 hover:bg-slate-100'}`}
             >
                {t.availDevices}
             </button>
          </div>

          {activeTab === 'devices' && (
             <div className="space-y-6">
                <h2 className="text-2xl font-bold text-slate-900 mb-4">{t.connectedDevices}</h2>
                
                {connectedDevices.length > 0 ? (
                    connectedDevices.map((device: any) => (
                        <div key={device.id} className="bg-white rounded-xl border border-slate-200 shadow-sm transition-all hover:shadow-md">
                            <div className="p-6">
                                <div className="flex flex-col md:flex-row justify-between items-start mb-6">
                                    <div className="flex gap-4">
                                        <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center shrink-0">
                                            <device.icon className={`w-6 h-6 ${device.iconColor || 'text-blue-500'}`} />
                                        </div>
                                        <div>
                                            <h3 className="text-lg font-bold text-slate-900">{device.name}</h3>
                                            <p className="text-slate-500 text-sm">{device.type}</p>
                                        </div>
                                    </div>
                                    <div className="text-right mt-4 md:mt-0 flex flex-col items-end">
                                        <div className="flex items-center gap-2 mb-1">
                                            <span className="w-3 h-3 bg-green-500 rounded-full"></span>
                                            <span className="text-sm font-semibold text-green-600">{t.connected}</span>
                                        </div>
                                        <p className="text-xs text-slate-400">{t.lastSync} {device.lastSync}</p>
                                    </div>
                                </div>
                                
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-4 border-y border-slate-100 mb-4">
                                    <div>
                                        <p className="text-xs text-slate-500 mb-1">{t.battery}</p>
                                        <div className="flex items-center gap-3">
                                            <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                                                <div className="h-full rounded-full bg-green-500" style={{width: `${device.battery}%`}}></div>
                                            </div>
                                            <span className="text-sm font-bold text-slate-900">{device.battery}%</span>
                                        </div>
                                    </div>
                                    <div>
                                        <p className="text-xs text-slate-500 mb-2">{t.metrics}</p>
                                        <p className="text-sm font-semibold text-slate-900">4 {t.tracked}</p>
                                    </div>
                                </div>

                                <div className="mb-4">
                                    <p className="text-xs text-slate-500 mb-2 font-semibold">{t.trackedMetrics}</p>
                                    <div className="flex flex-wrap gap-2">
                                        <span className="px-3 py-1 bg-blue-50 text-blue-600 text-xs font-medium rounded-full">{t.heartRate}</span>
                                        <span className="px-3 py-1 bg-blue-50 text-blue-600 text-xs font-medium rounded-full">{t.steps}</span>
                                        <span className="px-3 py-1 bg-blue-50 text-blue-600 text-xs font-medium rounded-full">{t.sleep}</span>
                                        <span className="px-3 py-1 bg-blue-50 text-blue-600 text-xs font-medium rounded-full">{t.workouts}</span>
                                    </div>
                                </div>

                                <div className="flex gap-4">
                                    <button className="flex-1 py-2.5 bg-gray-50 hover:bg-gray-100 border border-slate-200 text-slate-700 rounded-xl text-sm font-medium transition-colors">
                                        {t.syncNow}
                                    </button>
                                    <button 
                                      onClick={() => handleDisconnect(device.id)}
                                      className="flex-1 py-2.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl text-sm font-medium transition-colors"
                                    >
                                        {t.disconnect}
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))
                ) : (
                    <div className="bg-white rounded-xl border border-slate-200 p-12 text-center text-slate-500">
                        <Watch className="w-12 h-12 mx-auto mb-4 text-slate-300" />
                        <p>{t.noDevices}</p>
                    </div>
                )}
             </div>
          )}

          {activeTab === 'available' && (
             <div>
                <h2 className="text-2xl font-bold text-slate-900 mb-6">{t.connectNewTitle}</h2>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                    {availableDevices.map((device) => (
                        <div key={device.id} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow flex flex-col h-full">
                            <div className="flex items-start gap-4 mb-4">
                                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${device.bg}`}>
                                    <device.IconComponent className={`w-6 h-6 ${device.iconColor}`} />
                                </div>
                                <div>
                                    <h3 className="font-bold text-slate-900 text-lg">{device.name}</h3>
                                    <p className="text-sm text-slate-500">{device.type}</p>
                                </div>
                            </div>
                            <div className="mb-6 flex-grow">
                                <p className="text-xs font-semibold text-slate-500 mb-2">{t.features}</p>
                                <ul className="space-y-1">
                                    {device.features.map((feat: string, idx: number) => (
                                        <li key={idx} className="flex items-center gap-2 text-sm text-slate-600">
                                            <Check className="w-3 h-3 text-blue-500" /> {feat}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                            <button 
                            onClick={() => handleConnect(device.name, device.type)}
                            className="w-full py-2.5 bg-blue-600 text-white font-medium rounded-xl hover:bg-blue-700 transition-colors flex items-center justify-center gap-2 shadow-sm"
                            >
                                <Plus className="w-4 h-4" /> {t.connectDevice}
                            </button>
                        </div>
                    ))}
                </div>

                <div className="bg-blue-50 border border-blue-100 rounded-xl p-6 flex items-start gap-4">
                    <div className="mt-1">
                        <Zap className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                        <h3 className="text-lg font-bold text-slate-900 mb-1">{t.syncTitle}</h3>
                        <p className="text-sm text-blue-900 leading-relaxed">
                            {t.syncDesc}
                            <br className="mt-2 block" />
                            {t.syncDesc2}
                        </p>
                    </div>
                </div>
             </div>
          )}

          {activeTab === 'data' && (
             <div className="space-y-8">
                <div>
                    <h2 className="text-2xl font-bold text-slate-900 mb-4">{t.today}</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                            <div className="flex justify-between items-start mb-4">
                                <div>
                                    <p className="text-sm text-slate-500 mb-1">{t.steps}</p>
                                    <h3 className="text-3xl font-bold text-slate-900 rtl:dir-ltr">{metrics?.steps || '0'}</h3>
                                    <p className="text-xs text-slate-400 mt-1">{t.target} {metrics?.stepsTarget || '10,000'}</p>
                                </div>
                                <TrendingUp className="w-6 h-6 text-green-600" />
                            </div>
                            <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden mb-2">
                                <div className="bg-gradient-to-r from-blue-500 to-green-500 h-full rounded-full rtl:bg-gradient-to-l" style={{ width: `${(metrics?.steps / metrics?.stepsTarget) * 100 || 0}%` }}></div>
                            </div>
                            <p className="text-xs text-slate-500 rtl:dir-ltr">{Math.round((metrics?.steps / metrics?.stepsTarget) * 100) || 0}% {t.ofTarget}</p>
                        </div>

                        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                            <div className="flex justify-between items-start mb-4">
                                <div>
                                    <p className="text-sm text-slate-500 mb-1">{t.heartRate}</p>
                                    <h3 className="text-3xl font-bold text-slate-900 rtl:dir-ltr">{metrics?.heartRate || '0'}</h3>
                                    <p className="text-xs text-slate-400 mt-1">{t.target} {metrics?.heartRateTarget}</p>
                                </div>
                                <TrendingUp className="w-6 h-6 text-green-600" />
                            </div>
                            <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden mb-2">
                                <div className="bg-gradient-to-r from-blue-500 to-green-500 h-full rounded-full rtl:bg-gradient-to-l" style={{ width: '100%' }}></div>
                            </div>
                            <p className="text-xs text-slate-500 rtl:dir-ltr">100% {t.ofTarget}</p>
                        </div>
                    </div>
                </div>
             </div>
          )}

        </main>
      </div>
    </div>
  );
};

export default UserWearables;
