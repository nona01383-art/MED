
import React, { useState, useEffect } from 'react';
import Sidebar from './Sidebar';
import TopBar from './TopBar';
import { View } from '../types';
import { Lock, Shield, Database, Eye, CheckCircle2, Download, AlertCircle, Loader2 } from 'lucide-react';
import { api } from '../services/api';

interface Props {
  onNavigate: (view: View) => void;
}

const AdminSecurity: React.FC<Props> = ({ onNavigate }) => {
  const [lang, setLang] = useState<'en' | 'ar'>(() => 
    (localStorage.getItem('medsync_lang') as 'en' | 'ar') || 'en'
  );

  const initialSettings = {
    twoFactor: true,
    ipWhitelist: false,
    sessionTimeout: true
  };

  const [settings, setSettings] = useState(initialSettings);

  const [backups, setBackups] = useState<any[]>([]);
  const [complianceList, setComplianceList] = useState<any[]>([]);
  const [stats, setStats] = useState<any>({ score: 0, backupsStored: 0, incidents: 0, lastScanDate: '' });
  const [loading, setLoading] = useState(true);
  const [isBackingUp, setIsBackingUp] = useState(false);

  useEffect(() => {
    const handleLangChange = () => {
      setLang((localStorage.getItem('medsync_lang') as 'en' | 'ar') || 'en');
    };
    window.addEventListener('languageChange', handleLangChange);
    
    fetchData();

    return () => window.removeEventListener('languageChange', handleLangChange);
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [backupsData, complianceData, statsData, securitySettings] = await Promise.all([
          api.admin.getSecurityBackups(),
          api.admin.getComplianceStatus(),
          api.admin.getSecurityStats(),
          api.admin.getSecuritySettings()
      ]);
      setBackups(backupsData as any[]);
      setComplianceList(complianceData as any[]);
      setStats(statsData);
      if (securitySettings) {
          setSettings(securitySettings);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const t = {
    en: {
      title: 'Security & Data Protection',
      subtitle: 'Monitor security measures and data backup systems',
      encryption: 'Data Encryption',
      encryptionDesc: 'All user data is encrypted with AES-256',
      ssl: 'SSL/TLS Certificate',
      sslDesc: 'Valid through December 2025',
      backup: 'Database Backup',
      backupDesc: 'Daily automated backups to secure cloud storage',
      logs: 'Access Logs',
      logsDesc: 'All admin access monitored and logged',
      active: 'Active',
      lastChecked: 'Last checked',
      compliance: 'Compliance Status',
      complianceDesc: 'Regulatory compliance and standards adherence',
      compliant: 'Compliant',
      backupSection: 'Database Backup',
      backupSectionDesc: 'Automated daily backups with redundancy',
      backupNow: 'Backup Now',
      settings: 'Security Settings',
      settingsDesc: 'Configure security policies and options',
      twoFactor: 'Two-Factor Authentication',
      twoFactorDesc: 'Required for all admin accounts',
      enabled: 'Enabled',
      disabled: 'Disabled',
      ipWhitelist: 'IP Whitelisting',
      ipWhitelistDesc: 'Restrict admin access by IP address',
      configure: 'Configure',
      sessionTimeout: 'Session Timeout',
      sessionTimeoutDesc: 'Auto-logout after 30 minutes of inactivity',
      edit: 'Edit',
      dataRetention: 'Data Retention Policy',
      dataRetentionDesc: 'User data retained for 5 years after account deletion',
      viewPolicy: 'View Policy',
      recentActivity: 'Recent Security Activity',
      score: 'Overall Security Score',
      posture: 'Excellent security posture',
      backupsStored: 'Data Backups',
      totalStored: 'Total backups stored',
      incidents: 'Security Incidents',
      thisMonth: 'This month',
      completed: 'completed',
      cloudStorage: 'Cloud Storage',
      backingUp: 'Backing Up...'
    },
    ar: {
      title: 'الأمان وحماية البيانات',
      subtitle: 'مراقبة تدابير الأمان وأنظمة النسخ الاحتياطي للبيانات',
      encryption: 'تشفير البيانات',
      encryptionDesc: 'جميع بيانات المستخدم مشفرة بتقنية AES-256',
      ssl: 'شهادة SSL/TLS',
      sslDesc: 'صالحة حتى ديسمبر 2025',
      backup: 'نسخ احتياطي لقاعدة البيانات',
      backupDesc: 'نسخ احتياطي يومي آلي للتخزين السحابي الآمن',
      logs: 'سجلات الوصول',
      logsDesc: 'يتم مراقبة وتسجيل جميع عمليات وصول المسؤولين',
      active: 'نشط',
      lastChecked: 'آخر فحص',
      compliance: 'حالة الامتثال',
      complianceDesc: 'الامتثال التنظيمي والالتزام بالمعايير',
      compliant: 'متوافق',
      backupSection: 'نسخ احتياطي لقاعدة البيانات',
      backupSectionDesc: 'نسخ احتياطي يومي آلي مع التكرار',
      backupNow: 'نسخ احتياطي الآن',
      settings: 'إعدادات الأمان',
      settingsDesc: 'تكوين سياسات وخيارات الأمان',
      twoFactor: 'المصادقة الثنائية',
      twoFactorDesc: 'مطلوبة لجميع حسابات المسؤولين',
      enabled: 'مفعل',
      disabled: 'معطل',
      ipWhitelist: 'القائمة البيضاء لعناوين IP',
      ipWhitelistDesc: 'تقييد وصول المسؤولين حسب عنوان IP',
      configure: 'تكوين',
      sessionTimeout: 'انتهاء مهلة الجلسة',
      sessionTimeoutDesc: 'تسجيل خروج تلقائي بعد 30 دقيقة من الخمول',
      edit: 'تعديل',
      dataRetention: 'سياسة الاحتفاظ بالبيانات',
      dataRetentionDesc: 'يتم الاحتفاظ ببيانات المستخدم لمدة 5 سنوات بعد حذف الحساب',
      viewPolicy: 'عرض السياسة',
      recentActivity: 'نشاط الأمان الأخير',
      score: 'نقاط الأمان العامة',
      posture: 'وضع أمني ممتاز',
      backupsStored: 'النسخ الاحتياطية للبيانات',
      totalStored: 'إجمالي النسخ المخزنة',
      incidents: 'حوادث أمنية',
      thisMonth: 'هذا الشهر',
      completed: 'مكتمل',
      cloudStorage: 'تخزين سحابي',
      backingUp: 'جاري النسخ...'
    }
  }[lang];

  const handleToggle = async (key: keyof typeof settings) => {
    const newSettings = { ...settings, [key]: !settings[key] };
    setSettings(newSettings);
    await api.admin.updateSecuritySettings(newSettings);
  };

  const handleBackup = async () => {
    setIsBackingUp(true);
    const newBackup = {
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      type: 'Cloud Storage',
      status: 'completed',
      size: '2.5 GB'
    };
    
    try {
        await api.admin.createBackup(newBackup);
        // Refresh list
        const updated = await api.admin.getSecurityBackups();
        setBackups(updated);
        alert(lang === 'en' ? 'Backup completed successfully!' : 'تم النسخ الاحتياطي بنجاح!');
    } catch (e) {
        console.error(e);
        alert("Backup failed");
    } finally {
        setIsBackingUp(false);
    }
  };

  const handleViewCert = (name: string) => {
      alert(lang === 'en' ? `Viewing certificate for ${name}` : `عرض الشهادة لـ ${name}`);
  }

  const translateStatus = (status: string) => {
    if (status === 'completed') return t.completed;
    return status;
  }

  const translateType = (type: string) => {
    if (type === 'Cloud Storage') return t.cloudStorage;
    return type;
  }

  const securityConfigs = [
    { key: 'twoFactor', label: t.twoFactor, desc: t.twoFactorDesc, hasAction: false },
    { key: 'ipWhitelist', label: t.ipWhitelist, desc: t.ipWhitelistDesc, hasAction: true, actionLabel: t.configure },
    { key: 'sessionTimeout', label: t.sessionTimeout, desc: t.sessionTimeoutDesc, hasAction: true, actionLabel: t.edit }
  ];

  return (
    <div className="flex bg-gray-50 min-h-screen" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      <Sidebar userType="admin" onNavigate={onNavigate} currentView={View.ADMIN_SECURITY} />
      <div className="flex-1 md:ml-64 md:rtl:mr-64 md:rtl:ml-0 transition-all">
        <TopBar userType="admin" onNavigate={onNavigate} />
        
        <main className="p-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-slate-900">{t.title}</h1>
            <p className="text-slate-500 mt-2">{t.subtitle}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            {/* Data Encryption */}
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
               <div className="flex justify-between items-start mb-4">
                  <div>
                     <h3 className="text-lg font-semibold text-slate-900">{t.encryption}</h3>
                     <p className="text-sm text-slate-500 mt-1">{t.encryptionDesc}</p>
                  </div>
                  <Lock className="w-5 h-5 text-green-600 rtl:flip" />
               </div>
               <div className="flex justify-between items-center pt-4 border-t border-slate-100">
                  <span className="flex items-center gap-1 px-2 py-0.5 bg-green-100 text-green-800 rounded text-xs font-semibold">
                     <CheckCircle2 className="w-3 h-3" /> {t.active}
                  </span>
                  <span className="text-xs text-slate-500 rtl:dir-ltr">{t.lastChecked}: {stats.lastScanDate}</span>
               </div>
            </div>

             {/* SSL/TLS Certificate */}
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
               <div className="flex justify-between items-start mb-4">
                  <div>
                     <h3 className="text-lg font-semibold text-slate-900">{t.ssl}</h3>
                     <p className="text-sm text-slate-500 mt-1">{t.sslDesc}</p>
                  </div>
                  <Shield className="w-5 h-5 text-green-600" />
               </div>
               <div className="flex justify-between items-center pt-4 border-t border-slate-100">
                  <span className="flex items-center gap-1 px-2 py-0.5 bg-green-100 text-green-800 rounded text-xs font-semibold">
                     <CheckCircle2 className="w-3 h-3" /> {t.active}
                  </span>
                  <span className="text-xs text-slate-500 rtl:dir-ltr">{t.lastChecked}: {stats.lastScanDate}</span>
               </div>
            </div>

             {/* Database Backup */}
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
               <div className="flex justify-between items-start mb-4">
                  <div>
                     <h3 className="text-lg font-semibold text-slate-900">{t.backup}</h3>
                     <p className="text-sm text-slate-500 mt-1">{t.backupDesc}</p>
                  </div>
                  <Database className="w-5 h-5 text-green-600" />
               </div>
               <div className="flex justify-between items-center pt-4 border-t border-slate-100">
                  <span className="flex items-center gap-1 px-2 py-0.5 bg-green-100 text-green-800 rounded text-xs font-semibold">
                     <CheckCircle2 className="w-3 h-3" /> {t.active}
                  </span>
                  <span className="text-xs text-slate-500 rtl:dir-ltr">{t.lastChecked}: {stats.lastScanDate}</span>
               </div>
            </div>

             {/* Access Logs */}
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
               <div className="flex justify-between items-start mb-4">
                  <div>
                     <h3 className="text-lg font-semibold text-slate-900">{t.logs}</h3>
                     <p className="text-sm text-slate-500 mt-1">{t.logsDesc}</p>
                  </div>
                  <Eye className="w-5 h-5 text-green-600" />
               </div>
               <div className="flex justify-between items-center pt-4 border-t border-slate-100">
                  <span className="flex items-center gap-1 px-2 py-0.5 bg-green-100 text-green-800 rounded text-xs font-semibold">
                     <CheckCircle2 className="w-3 h-3" /> {t.active}
                  </span>
                  <span className="text-xs text-slate-500">{t.lastChecked}: {stats.lastScanDate}</span>
               </div>
            </div>
          </div>

          {/* Compliance Status */}
          <div className="bg-white p-8 rounded-xl border border-slate-200 shadow-sm mb-8">
             <h2 className="text-xl font-semibold text-slate-900 mb-2">{t.compliance}</h2>
             <p className="text-slate-500 mb-6">{t.complianceDesc}</p>
             
             {loading ? <Loader2 className="w-8 h-8 animate-spin mx-auto text-blue-600" /> : (
                 <div className="space-y-4">
                    {complianceList.length > 0 ? complianceList.map((item, idx) => (
                        <div 
                            key={idx}
                            onClick={() => handleViewCert(item.title)}
                            className="flex items-center justify-between pb-4 border-b border-slate-100 cursor-pointer hover:bg-slate-50 rounded-lg px-2 transition-colors last:border-0"
                        >
                        <div>
                            <p className="font-semibold text-slate-900">{item.title}</p>
                            <p className="text-xs text-slate-500">{item.desc}</p>
                        </div>
                        <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-xs font-semibold">{t.compliant}</span>
                        </div>
                    )) : (
                        <div className="text-center text-slate-500">No compliance data available.</div>
                    )}
                 </div>
             )}
          </div>

          {/* Database Backup Section */}
          <div className="bg-white p-8 rounded-xl border border-slate-200 shadow-sm mb-8">
             <div className="flex justify-between items-center mb-6">
                <div>
                   <h2 className="text-xl font-semibold text-slate-900">{t.backupSection}</h2>
                   <p className="text-slate-500 mt-1">{t.backupSectionDesc}</p>
                </div>
                <button 
                  onClick={handleBackup}
                  disabled={isBackingUp}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
                >
                   {isBackingUp ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4 rtl:ml-2 rtl:mr-0" />}
                   {isBackingUp ? t.backingUp : t.backupNow}
                </button>
             </div>
             
             {loading ? (
                <div className="flex justify-center py-8">
                  <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
                </div>
             ) : (
                <div className="space-y-4">
                    {backups.map((backup: any, i: number) => (
                    <div key={i} className="flex items-center justify-between p-4 border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors">
                        <div className="flex items-center gap-4">
                            <div className="p-2 bg-blue-100 rounded-lg"><Database className="w-5 h-5 text-blue-600" /></div>
                            <div>
                                <p className="font-medium text-slate-900 rtl:dir-ltr">{backup.date}</p>
                                <p className="text-sm text-slate-500">{translateType(backup.type)}</p>
                            </div>
                        </div>
                        <div className="text-right">
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-green-700 bg-green-100 px-2 py-0.5 rounded-full mb-1">
                                <CheckCircle2 className="w-3 h-3" /> {translateStatus(backup.status)}
                            </span>
                            <p className="text-xs text-slate-500">{backup.size}</p>
                        </div>
                    </div>
                    ))}
                </div>
             )}
          </div>

          {/* Security Settings */}
          <div className="bg-white p-8 rounded-xl border border-slate-200 shadow-sm mb-8">
             <h2 className="text-xl font-semibold text-slate-900 mb-4">{t.settings}</h2>
             <p className="text-slate-500 mb-6">{t.settingsDesc}</p>
             
             <div className="space-y-6">
                {securityConfigs.map((config, idx) => (
                  <div key={config.key} className={`flex justify-between items-center pb-4 ${idx !== securityConfigs.length - 1 ? 'border-b border-slate-100' : ''}`}>
                     <div>
                        <p className="font-medium text-slate-900">{config.label}</p>
                        <p className="text-sm text-slate-500">{config.desc}</p>
                     </div>
                     <div className="flex gap-2">
                       <button 
                        onClick={() => handleToggle(config.key as keyof typeof settings)}
                        className={`px-4 py-1.5 rounded-lg text-sm font-medium ${settings[config.key as keyof typeof settings] ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'}`}
                       >
                        {settings[config.key as keyof typeof settings] ? t.enabled : t.disabled}
                       </button>
                       {config.hasAction && (
                         <button className="px-4 py-1.5 border border-slate-200 text-slate-700 rounded-lg text-sm font-medium hover:bg-slate-50 transition-colors">
                           {config.actionLabel}
                         </button>
                       )}
                     </div>
                  </div>
                ))}
                
                <div className="flex justify-between items-center pt-4 border-t border-slate-100">
                   <div>
                      <p className="font-medium text-slate-900">{t.dataRetention}</p>
                      <p className="text-sm text-slate-500">{t.dataRetentionDesc}</p>
                   </div>
                   <button className="px-4 py-1.5 border border-slate-200 text-slate-700 rounded-lg text-sm font-medium hover:bg-slate-50 transition-colors">{t.viewPolicy}</button>
                </div>
             </div>
          </div>

          {/* Recent Security Activity */}
          <div className="bg-blue-50 border border-blue-100 p-6 rounded-xl mb-8">
             <div className="flex items-center gap-2 mb-4">
                <AlertCircle className="w-5 h-5 text-blue-600" />
                <h3 className="font-semibold text-slate-900">{t.recentActivity}</h3>
             </div>
             <div className="space-y-3 text-sm">
                <p className="text-blue-900 font-medium">✓ Security audit completed <span className="block text-xs text-blue-700 font-normal mt-0.5 rtl:dir-ltr">Nov 15, 2024 - All systems passed with flying colors</span></p>
                <p className="text-blue-900 font-medium">✓ SSL certificate renewed <span className="block text-xs text-blue-700 font-normal mt-0.5 rtl:dir-ltr">Dec 1, 2024 - Valid through December 2025</span></p>
                <p className="text-blue-900 font-medium">✓ Database backup tested <span className="block text-xs text-blue-700 font-normal mt-0.5 rtl:dir-ltr">Dec 18, 2024 - Restoration test successful</span></p>
             </div>
          </div>

          {/* Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
             <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <h3 className="text-sm font-medium text-slate-500 mb-1">{t.score}</h3>
                <div className="flex items-baseline gap-1">
                   <span className="text-3xl font-bold text-green-600 rtl:dir-ltr">{stats.score}</span>
                   <span className="text-xs text-slate-500 rtl:dir-ltr">/100</span>
                </div>
                <p className="text-xs text-slate-500 mt-1">{t.posture}</p>
             </div>
             <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <h3 className="text-sm font-medium text-slate-500 mb-1">{t.backupsStored}</h3>
                <div className="text-3xl font-bold text-slate-900">{stats.backupsStored}</div>
                <p className="text-xs text-slate-500 mt-1">{t.totalStored}</p>
             </div>
             <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <h3 className="text-sm font-medium text-slate-500 mb-1">{t.incidents}</h3>
                <div className="text-3xl font-bold text-green-600">{stats.incidents}</div>
                <p className="text-xs text-slate-500 mt-1">{t.thisMonth}</p>
             </div>
          </div>

        </main>
      </div>
    </div>
  );
};

export default AdminSecurity;
