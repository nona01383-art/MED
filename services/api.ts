
// services/api.ts

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// Helper for dynamic dates
const getShiftedDate = (days: number) => {
    const d = new Date();
    d.setDate(d.getDate() + days);
    return d.toISOString().split('T')[0];
};

const TODAY = getShiftedDate(0);
const TOMORROW = getShiftedDate(1);
const YESTERDAY = getShiftedDate(-1);
const NEXT_WEEK = getShiftedDate(7);
const LAST_WEEK = getShiftedDate(-7);

// Storage Keys
const KEYS = {
  DOCTORS: 'medsync_doctors',
  USERS: 'medsync_users',
  DOC_HOME_VISITS: 'medsync_doc_home_visits',
  DOC_REQUESTS: 'medsync_doc_requests',
  DOC_APPOINTMENTS: 'medsync_doc_appointments',
  DOC_PROFILE: 'medsync_doc_profile',
  DOC_FOLLOWUPS: 'medsync_doc_followups',
  DOC_PAYMENT_METHODS: 'medsync_doc_payment_methods',
  DOC_SUB: 'medsync_doc_sub',
  DOC_CONS_HISTORY: 'medsync_doc_cons_history',
  USER_APPOINTMENTS: 'medsync_user_appointments',
  USER_PAYMENTS: 'medsync_user_payments',
  USER_PHARMACIES: 'medsync_user_pharmacies',
  USER_MEDICATIONS: 'medsync_user_medications',
  USER_REFILLS: 'medsync_user_refills',
  USER_REMINDERS: 'medsync_user_reminders',
  USER_RECORDS: 'medsync_user_records',
  USER_BOOKED_LABS: 'medsync_user_booked_labs',
  USER_WEARABLES: 'medsync_user_wearables',
  USER_NOTIF_SETTINGS: 'medsync_user_notifications',
  ADMIN_NOTIFS: 'medsync_admin_notifs',
  ADMIN_PRICES: 'medsync_admin_prices',
  ADMIN_PRICE_HISTORY: 'medsync_admin_price_history',
  ADMIN_BACKUPS: 'medsync_admin_backups',
  ADMIN_SUBS_LIST: 'medsync_admin_subs_list',
  ADMIN_SEC_SETTINGS: 'medsync_admin_security_settings',
  SYSTEM_REVIEWS: 'medsync_system_reviews',
  GLOBAL_NOTIFS: 'medsync_global_notifs',
  USER_POINTS: 'medsync_user_points',
  CHATS: 'medsync_chats',
  MESSAGES: 'medsync_messages',
  GLOBAL_ACTIVITY: 'medsync_global_activity'
};

// Persistence Helpers
const load = (key: string, defaults: any) => {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaults;
  } catch {
    return defaults;
  }
};

const save = (key: string, data: any) => {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (e) {
    console.error("Storage Error", e);
  }
};

// -- DEFAULT DATA --

const defaultDoctors = [
  { id: 1, name: 'Dr. Sarah Johnson', specialization: 'Cardiologist', experience: '15 years', rating: 4.9, reviews: 120, location: 'Cairo Medical Center', availability: 'Available Today', nextAvailable: '10:00 AM', price: 300, pricing: { clinic: '300', online: '200', home: '500' }, imagePath: '', seed: 'sarah', email: 'sarah@medsync.com', status: 'active', joinDate: 'Jan 2023', revenue: '$15,000', patients: 120, license: 'LIC-001' },
  { id: 2, name: 'Dr. Michael Chen', specialization: 'Dermatologist', experience: '10 years', rating: 4.8, reviews: 85, location: 'Maadi Clinic', availability: 'Available Tomorrow', nextAvailable: '02:00 PM', price: 250, pricing: { clinic: '250', online: '150', home: '400' }, imagePath: '', seed: 'michael', email: 'michael@medsync.com', status: 'active', joinDate: 'Feb 2023', revenue: '$12,500', patients: 85, license: 'LIC-002' },
  { id: 3, name: 'Dr. Emily Davis', specialization: 'General Practitioner', experience: '8 years', rating: 4.7, reviews: 200, location: 'New Cairo Hospital', availability: 'Available Today', nextAvailable: '11:00 AM', price: 150, pricing: { clinic: '150', online: '100', home: '300' }, imagePath: '', seed: 'emily', email: 'emily@medsync.com', status: 'active', joinDate: 'Mar 2023', revenue: '$9,800', patients: 200, license: 'LIC-003' },
  { id: 4, name: 'Dr. James Wilson', specialization: 'Orthopedic Surgeon', experience: '20 years', rating: 4.9, reviews: 150, location: 'Giza Specialized Hospital', availability: 'Available Next Week', nextAvailable: 'Nov 25', price: 400, pricing: { clinic: '400', online: '300', home: '600' }, imagePath: '', seed: 'james', email: 'james@medsync.com', status: 'active', joinDate: 'Apr 2023', revenue: '$22,000', patients: 150, license: 'LIC-004' }
];

const defaultUsers = [
  { id: 1, name: 'John Doe', email: 'john.doe@example.com', phone: '+201001234567', age: 35, address: '123 Medical Street', city: 'Cairo', status: 'active', joinDate: 'Jan 15, 2023', appointments: 5, lastActive: '2 hours ago', seed: 'john', dob: 'January 15, 1989', emergencyName: 'Sarah Doe', emergencyPhone: '+20 100 9876543', image: '' }
];

const defaultDocHomeVisits = [
    { id: 1, name: 'Mahmoud Saeed', address: '15 Nile St, Zamalek', date: TODAY, time: '04:00 PM', status: 'scheduled', distance: '3.5', seed: 'mahmoud', mapPosition: { top: '35%', left: '45%' } },
    { id: 2, name: 'Soha Ali', address: '9 El-Tahrir Sq', date: TOMORROW, time: '11:00 AM', status: 'pending', distance: '1.2', seed: 'soha', mapPosition: { top: '55%', left: '25%' } },
    { id: 3, name: 'Omar Khaled', address: '123 Pyramids Rd', date: NEXT_WEEK, time: '02:00 PM', status: 'completed', distance: '5.0', seed: 'omar', mapPosition: { top: '25%', left: '75%' } }
];

const defaultDocRequests = [
    { id: 1, name: 'Hassan Mostafa', type: 'Clinic Visit', time: `Tomorrow, 10:00 AM`, sent: '1 hour ago', note: 'First time visit', status: 'pending' },
    { id: 2, name: 'Laila Ahmed', type: 'Online Consultation', time: `Today, 02:00 PM`, sent: '2 hours ago', note: 'Follow up', status: 'pending' }
];

const defaultDocAppts = [
  { id: 1, name: 'Ahmed Ali', time: '09:00 AM', type: 'Clinic Visit', date: TODAY, status: 'confirmed', seed: 'ahmed' },
  { id: 2, name: 'Mona Lisa', time: '10:30 AM', type: 'Online Consultation', date: TODAY, status: 'confirmed', seed: 'mona' },
  { id: 3, name: 'Omar Khaled', time: '01:00 PM', type: 'Home Visit', date: TOMORROW, status: 'pending', seed: 'omar' }
];

const defaultDocProfile = {
    profile: {
        name: 'Dr. Ayman Sadek', specialization: 'Cardiology', email: 'ayman@medsync.com', phone: '+20123456789',
        experience: '15 years', clinicName: 'Heart Care Center', location: 'Maadi, Cairo',
        bio: 'Experienced Cardiologist with a focus on preventive care.',
        image: 'https://api.dicebear.com/7.x/avataaars/svg?seed=ayman',
        languages: 'Arabic, English, French', certifications: 'MD, PhD',
        rating: 4.9, reviewCount: 312
    },
    pricing: { clinic: '300', online: '200', home: '500' }
};

const defaultDocFollowUps = [
    { id: 1, name: 'Sarah Wilson', type: 'Post-Surgery Check', date: NEXT_WEEK, time: '09:00 AM', discount: 'Free', seed: 'sarah', origDate: TODAY, status: 'scheduled', notes: 'Check incision healing.' },
    { id: 2, name: 'Emma Davis', type: 'General Health', date: LAST_WEEK, time: '1:00 PM', discount: 'Free', seed: 'emma', origDate: getShiftedDate(-14), status: 'completed', notes: 'Patient fully recovered. Vitals normal.' }
];

const defaultDocPayMethods = [
    { id: 1, type: 'Visa', last4: '1234', exp: '10/26', desc: '**** 1234', icon: 'CreditCard' }
];

const defaultDocSub = { plan: 'Premium', price: '$99', startDate: 'Jan 1, 2024', renewalDate: 'Jan 1, 2025', status: 'active' };

const defaultDocConsHistory = [
    { id: 101, name: 'Nadia Fouad', type: 'video', time: 'Yesterday, 2:00 PM', duration: '25:00', notes: 'Patient complained of headache.', seed: 'nadia' }
];

const defaultUserAppts = [
  { id: 1, doctor: 'Dr. Sarah Johnson', role: 'Cardiologist', date: TODAY, time: '10:00 AM', type: 'video', status: 'confirmed', seed: 'sarah', pSeed: 'john', dSeed: 'sarah' },
  { id: 2, doctor: 'Dr. Michael Chen', role: 'Dermatologist', date: TOMORROW, time: '02:00 PM', type: 'in-person', status: 'pending', seed: 'michael', pSeed: 'john', dSeed: 'michael' }
];

const defaultUserPayments = {
    pending: [
        { id: 'pay-1', title: 'Consultation: Dr. Michael', date: TOMORROW, amount: 250 }
    ],
    history: [
        { id: 'hist-1', title: 'Lab Test: CBC', date: LAST_WEEK, amount: 200, status: 'Paid', method: 'Visa ending 4242' }
    ],
    methods: [
        { id: 1, type: 'Visa', last4: '4242', exp: '12/25', desc: '**** **** **** 4242', icon: 'CreditCard' }
    ]
};

const defaultUserPharmacies = [
    { id: 1, name: 'Al-Ahram Pharmacy', distance: '0.5 km', rating: 4.8, reviews: 120 },
    { id: 2, name: 'Seif Pharmacy', distance: '1.2 km', rating: 4.5, reviews: 85 }
];

const defaultUserMedications = [
    { id: 'p1', name: 'Lisinopril', dosage: '10mg', frequency: 'Once daily', since: 'Jan 2023', prescribedBy: 'Dr. Sarah', refills: 2, instructions: 'Take with food in the morning.', sideEffects: 'Dizziness, cough', drugInteractions: 'NSAIDs', adherence: 85, refillId: 'r1', info: 'Blood pressure', status: 'Active' }
];

const defaultUserRefills = [
    { id: 'r1', name: 'Lisinopril', info: '10mg - Monthly supply', status: 'Eligible', eligible: true, last: LAST_WEEK, next: NEXT_WEEK }
];

const defaultUserReminders = [
    { id: 1, name: 'Lisinopril', time: '09:00 AM', freq: 'Daily', method: 'Push Notification', enabled: true }
];

const defaultUserRecords = {
    documents: [
        { id: 1, name: 'Blood Test Report.pdf', date: LAST_WEEK, size: '2.4 MB', type: 'Lab Report' },
        { id: 2, name: 'X-Ray Scan.jpg', date: getShiftedDate(-30), size: '5.1 MB', type: 'Imaging' }
    ],
    records: [
        { id: 1, type: 'General Checkup', doctor: 'Dr. Sarah Johnson', date: getShiftedDate(-10), note: 'Patient in good health. BP slightly elevated.' }
    ],
    labResults: [
        { 
            id: 1, name: 'Complete Blood Count', date: LAST_WEEK, lab: 'Cairo Lab', status: 'Normal',
            details: [
                { label: 'Hemoglobin', value: '14.5 g/dL', range: '13.5-17.5', status: 'Normal' },
                { label: 'WBC', value: '7.5 K/uL', range: '4.5-11.0', status: 'Normal' }
            ]
        }
    ]
};

const defaultUserBookedLabs = [
    { id: 101, name: 'Lipid Profile', date: NEXT_WEEK, lab: 'MedSync Lab', status: 'Confirmed', time: '09:00 AM' }
];

const defaultUserWearables = [
    { id: 'dev-1', name: 'Apple Watch Series 8', type: 'Smartwatch', lastSync: '10 mins ago', battery: 85, status: 'connected' }
];

const defaultUserNotificationSettings = {
    appointments: true,
    medications: true,
    labResults: true,
    promos: false,
    newsletter: false
};

const defaultAdminNotifs = [
  { id: 1, title: 'System Maintenance', message: 'Scheduled maintenance on Sunday.', date: TODAY, status: 'Sent', target: 'All Users', stats: '1200 reads' }
];

const defaultAdminPrices = { clinic: 150, online: 100, home: 200 };

const defaultAdminPriceHistory = [
    { service: 'Clinic Visit', old: 120, new: 150, date: getShiftedDate(-45), by: 'Admin' }
];

const defaultAdminBackups = [
    { id: 1, date: YESTERDAY, type: 'Cloud Storage', status: 'completed', size: '2.1 GB' }
];

const defaultAdminSubsList = [
    { id: 1, doctor: 'Dr. Sarah', plan: 'Premium', price: '$99', status: 'active', started: 'Jan 1, 2024', renews: 'Jan 1, 2025', daysLeft: 200, seed: 'sarah', email: 'sarah@example.com' }
];

const defaultAdminSecuritySettings = {
    twoFactor: true,
    ipWhitelist: false,
    sessionTimeout: true
};

const defaultReviews = [
  { id: 1, user: 'Alice Smith', name: 'Alice Smith', rating: 5, text: 'Great experience with Dr. Sarah!', date: '2 days ago', type: 'Review', userSeed: 'alice', detail: 'Professional and attentive.', status: 'resolved' },
  { id: 2, user: 'Bob Jones', name: 'Bob Jones', rating: 4, text: 'Good service but waiting time was long.', date: '1 week ago', type: 'Review', userSeed: 'bob', detail: 'Clinic was busy.', status: 'responded' },
  { id: 3, user: 'Charlie Brown', name: 'Charlie Brown', rating: 2, text: 'Receptionist was rude.', date: '3 weeks ago', type: 'Complaint', userSeed: 'charlie', detail: 'Issue with booking confirmation.', status: 'active' }
];

const defaultGlobalNotifs = [
  { id: 1, text: 'New appointment request from Sarah', time: '2m ago', type: 'appointment', unread: true },
  { id: 2, text: 'Prescription renewal approved', time: '1h ago', type: 'prescription', unread: true },
  { id: 3, text: 'Lab results ready for viewing', time: '5h ago', type: 'lab', unread: false }
];

const defaultActivityLog = [
    { id: 1, type: 'userSignup', user: 'Sarah Johnson', time: '2', unit: 'm', bg: 'bg-blue-50', desc: 'New User Registration' },
    { id: 2, type: 'doctorSignup', user: 'Dr. Emily', time: '15', unit: 'm', bg: 'bg-green-50', desc: 'New Doctor Verification' },
    { id: 3, type: 'booking', user: 'Emma -> Dr. Michael', time: '28', unit: 'm', bg: 'bg-purple-50', desc: 'Online Consultation Booked' },
];

// -- STATE INITIALIZATION --

let globalDoctors = load(KEYS.DOCTORS, defaultDoctors);
let globalUsers = load(KEYS.USERS, defaultUsers);
let doctorHomeVisits = load(KEYS.DOC_HOME_VISITS, defaultDocHomeVisits);
let doctorRequests = load(KEYS.DOC_REQUESTS, defaultDocRequests);
let doctorAppointments = load(KEYS.DOC_APPOINTMENTS, defaultDocAppts);
let doctorProfile = load(KEYS.DOC_PROFILE, defaultDocProfile);
let doctorFollowUps = load(KEYS.DOC_FOLLOWUPS, defaultDocFollowUps);
let doctorPaymentMethods = load(KEYS.DOC_PAYMENT_METHODS, defaultDocPayMethods);
let doctorSubscription = load(KEYS.DOC_SUB, defaultDocSub);
let doctorConsultationHistory = load(KEYS.DOC_CONS_HISTORY, defaultDocConsHistory);
let userAppointments = load(KEYS.USER_APPOINTMENTS, defaultUserAppts);
let userPayments = load(KEYS.USER_PAYMENTS, defaultUserPayments);
let userPharmacies = load(KEYS.USER_PHARMACIES, defaultUserPharmacies);
let userMedications = load(KEYS.USER_MEDICATIONS, defaultUserMedications);
let userRefills = load(KEYS.USER_REFILLS, defaultUserRefills);
let userReminders = load(KEYS.USER_REMINDERS, defaultUserReminders);
let userHealthRecords = load(KEYS.USER_RECORDS, defaultUserRecords);
let userBookedLabs = load(KEYS.USER_BOOKED_LABS, defaultUserBookedLabs);
let userWearables = load(KEYS.USER_WEARABLES, defaultUserWearables);
let userNotificationSettings = load(KEYS.USER_NOTIF_SETTINGS, defaultUserNotificationSettings);
let adminNotifications = load(KEYS.ADMIN_NOTIFS, defaultAdminNotifs);
let adminPrices = load(KEYS.ADMIN_PRICES, defaultAdminPrices);
let adminPriceHistory = load(KEYS.ADMIN_PRICE_HISTORY, defaultAdminPriceHistory);
let adminBackups = load(KEYS.ADMIN_BACKUPS, defaultAdminBackups);
let adminSubscriptionsList = load(KEYS.ADMIN_SUBS_LIST, defaultAdminSubsList);
let adminSecuritySettings = load(KEYS.ADMIN_SEC_SETTINGS, defaultAdminSecuritySettings);
let systemReviews = load(KEYS.SYSTEM_REVIEWS, defaultReviews);
let globalNotifications = load(KEYS.GLOBAL_NOTIFS, defaultGlobalNotifs);
let userPoints = load(KEYS.USER_POINTS, 1250);
let globalActivityLog = load(KEYS.GLOBAL_ACTIVITY, defaultActivityLog);
let chatStorage = load(KEYS.CHATS, {});
let messagesStorage = load(KEYS.MESSAGES, []);

const logActivity = (type: string, user: string, desc: string) => {
    const activity = { id: Date.now(), type, user, time: '1', unit: 's', bg: 'bg-blue-50', desc };
    globalActivityLog.unshift(activity);
    save(KEYS.GLOBAL_ACTIVITY, globalActivityLog);
};

export const api = {
  auth: {
    login: async (email: string, pass: string, role: string) => {
      await delay(1000);
      
      let user = null;
      if (role === 'doctor') {
          const found = globalDoctors.find((d: any) => d.email === email) || (email === 'doctor@medsync.com' ? doctorProfile.profile : null);
          if (found) user = { ...found, role: 'doctor' };
      } else if (role === 'user') {
          const found = globalUsers.find((u: any) => u.email === email) || (email === 'user@medsync.com' ? globalUsers[0] : null);
          if (found) user = { ...found, role: 'user' };
      } else if (role === 'admin') {
          if (email === 'admin@medsync.com') user = { name: 'Admin', email, role: 'admin' };
      }

      if (user || email === 'demo@medsync.com') { // Backdoor for demo
         return { token: 'mock-jwt-token', user: user || { email, role, name: 'Demo User' } };
      }
      return { token: 'mock-jwt-token', user: { email, role, name: role === 'doctor' ? doctorProfile.profile.name : 'John Doe' } };
    },
    register: async (data: any, role: string) => {
      await delay(1000);
      if (role === 'doctor') {
          const newDoc = { 
              id: Date.now(), 
              ...data, 
              rating: 5.0, 
              reviews: 0, 
              location: data.clinic || 'New Clinic',
              availability: 'Available', 
              nextAvailable: 'Tomorrow', 
              price: 200,
              pricing: { clinic: '200', online: '150', home: '400' },
              imagePath: '',
              seed: data.name,
              status: 'active',
              joinDate: new Date().toLocaleDateString(),
              revenue: '$0',
              patients: 0
          };
          globalDoctors.unshift(newDoc);
          save(KEYS.DOCTORS, globalDoctors);
          logActivity('doctorSignup', data.name, 'New Doctor Registration');
      } else if (role === 'user') {
          const newUser = {
              id: Date.now(),
              ...data,
              status: 'active',
              joinDate: new Date().toLocaleDateString(),
              appointments: 0,
              lastActive: 'Just now',
              seed: data.name
          };
          globalUsers.unshift(newUser);
          save(KEYS.USERS, globalUsers);
          logActivity('userSignup', data.name, 'New User Registration');
      }
      return { token: 'mock-jwt-token', user: { ...data, role } };
    },
    forgotPassword: async (email: string) => {
        await delay(1500);
        return true;
    }
  },
  user: {
    getDashboardMetrics: async () => {
      await delay(800);
      const vitals = await api.user.getVitals();
      const wearableMetrics = await api.user.getWearableMetrics(); // Link to wearable data
      
      return {
        appointments: userAppointments.filter((a: any) => a.status === 'confirmed').length,
        consultations: userAppointments.filter((a: any) => (a.type === 'video' || a.type === 'Online Consultation') && a.status === 'confirmed').length,
        records: userHealthRecords.records.length + userHealthRecords.documents.length,
        doctors: new Set(userAppointments.map((a: any) => a.doctor)).size,
        healthStats: { 
            bp: vitals.conditions.includes('Hypertension') ? '140/90' : '120/80', 
            hr: wearableMetrics.heartRate.toString(), // Dynamic heart rate
            bpStatus: vitals.conditions.includes('Hypertension') ? 'High' : 'Normal', 
            hrStatus: 'Normal' 
        },
        points: userPoints
      };
    },
    getRewardHistory: async () => {
        await delay(500);
        return [
            { id: 1, type: 'booking', points: '+50', date: TODAY },
            { id: 2, type: 'booking', points: '+50', date: LAST_WEEK },
            { id: 3, type: 'review', points: '+20', date: getShiftedDate(-10) }
        ];
    },
    redeemPoints: async (amount: number) => {
        await delay(500);
        if (userPoints >= amount) {
            userPoints -= amount;
            save(KEYS.USER_POINTS, userPoints);
            logActivity('rewards', 'User', `Redeemed ${amount} points`);
            return true;
        }
        return false;
    },
    getAppointments: async () => {
      await delay(800);
      return [...userAppointments];
    },
    getNotifications: async () => {
      await delay(500);
      return [...globalNotifications];
    },
    markAllNotificationsRead: async () => {
      await delay(300);
      globalNotifications = globalNotifications.map((n: any) => ({ ...n, unread: false }));
      save(KEYS.GLOBAL_NOTIFS, globalNotifications);
      return [...globalNotifications];
    },
    markNotificationRead: async (id: number) => {
      await delay(300);
      globalNotifications = globalNotifications.map((n: any) => n.id === id ? { ...n, unread: false } : n);
      save(KEYS.GLOBAL_NOTIFS, globalNotifications);
      return [...globalNotifications];
    },
    getDoctors: async () => {
      await delay(800);
      return [...globalDoctors];
    },
    bookAppointment: async (appt: any) => {
      await delay(1000);
      const dSeed = appt.seed || 'doc';
      const patientName = appt.patientName || 'John Doe';
      const pSeed = appt.pSeed || 'john';

      userAppointments.unshift({ ...appt, doctor: appt.doctor, pSeed: pSeed, dSeed: dSeed });
      save(KEYS.USER_APPOINTMENTS, userAppointments);
      
      const docApptType = appt.type === 'video' ? 'Online Consultation' : (appt.type === 'in-person' ? 'Clinic Visit' : appt.type);
      
      const docAppt = {
          id: appt.id,
          name: patientName, 
          time: appt.time,
          type: docApptType,
          date: appt.date,
          status: 'confirmed',
          seed: pSeed
      };
      
      // Add to doctor appointments
      doctorAppointments.unshift(docAppt);
      save(KEYS.DOC_APPOINTMENTS, doctorAppointments);
      
      // If it's a home visit, also add to doctor home visits map data
      if (docApptType === 'Home Visit') {
          doctorHomeVisits.unshift({
              id: appt.id,
              name: patientName,
              address: '123 Medical St, Cairo',
              date: appt.date,
              time: appt.time,
              status: 'scheduled',
              distance: '5.2',
              seed: pSeed,
              mapPosition: { 
                  top: `${Math.floor(Math.random() * 60) + 20}%`, 
                  left: `${Math.floor(Math.random() * 60) + 20}%` 
              }
          });
          save(KEYS.DOC_HOME_VISITS, doctorHomeVisits);
      }
      
      const doc = globalDoctors.find(d => d.name === appt.doctor);
      // Determine price based on consultation type
      let price = 200;
      if (doc && doc.pricing) {
          if (appt.type === 'video' || appt.type === 'Online Consultation') price = parseInt(doc.pricing.online);
          else if (appt.type === 'Home Visit') price = parseInt(doc.pricing.home);
          else price = parseInt(doc.pricing.clinic);
      } else if (doc) {
          price = doc.price;
      }

      userPayments.pending.unshift({
          id: `pay-apt-${appt.id}`,
          title: `Appointment: ${appt.doctor}`,
          date: appt.date,
          amount: price
      });
      save(KEYS.USER_PAYMENTS, userPayments);

      globalNotifications.unshift({
          id: Date.now(),
          text: `New appointment: ${docApptType} with ${patientName}`,
          time: 'Just now',
          type: 'appointment',
          unread: true
      });
      save(KEYS.GLOBAL_NOTIFS, globalNotifications);
      
      logActivity('booking', patientName, `Booked ${docApptType} with ${appt.doctor}`);

      return { success: true, id: appt.id };
    },
    cancelAppointment: async (id: number) => {
      await delay(800);
      userAppointments = userAppointments.map((a: any) => a.id === id ? { ...a, status: 'cancelled' } : a);
      save(KEYS.USER_APPOINTMENTS, userAppointments);
      // Sync with doctor
      doctorAppointments = doctorAppointments.map((a: any) => a.id === id ? { ...a, status: 'cancelled' } : a);
      save(KEYS.DOC_APPOINTMENTS, doctorAppointments);
      
      // Also update home visits if applicable
      doctorHomeVisits = doctorHomeVisits.map((v: any) => v.id === id ? { ...v, status: 'cancelled' } : v);
      save(KEYS.DOC_HOME_VISITS, doctorHomeVisits);
      
      logActivity('booking', 'User', 'Cancelled appointment');
      return { success: true };
    },
    updateAppointment: async (id: number, data: any) => {
        await delay(800);
        userAppointments = userAppointments.map((a: any) => a.id === id ? { ...a, ...data } : a);
        save(KEYS.USER_APPOINTMENTS, userAppointments);
        // Sync with doctor
        doctorAppointments = doctorAppointments.map((a: any) => a.id === id ? { ...a, ...data } : a);
        save(KEYS.DOC_APPOINTMENTS, doctorAppointments);
        // Sync home visits
        doctorHomeVisits = doctorHomeVisits.map((v: any) => v.id === id ? { ...v, ...data } : v);
        save(KEYS.DOC_HOME_VISITS, doctorHomeVisits);
        
        return { success: true };
    },
    getPrescriptions: async () => {
        await delay(800);
        return {
            active: userMedications,
            history: [
                { id: 'p2', name: 'Amoxicillin', details: '500mg - 3x daily', duration: '7 days', endedOn: 'Oct 15, 2023', reason: 'Infection', prescribedBy: 'Dr. Emily', status: 'Completed' }
            ],
            refills: userRefills,
            reminders: userReminders
        };
    },
    requestRefill: async (id: string) => {
        await delay(1000);
        userRefills = userRefills.map((r: any) => r.id === id ? { ...r, status: 'Requested' } : r);
        save(KEYS.USER_REFILLS, userRefills);
        logActivity('refill', 'John Doe', 'Requested prescription refill');
        return true; 
    },
    updateReminders: async (newReminders: any[]) => {
        await delay(500);
        userReminders = newReminders;
        save(KEYS.USER_REMINDERS, userReminders);
        return true; 
    },
    getHealthRecords: async () => {
        await delay(1000);
        return { ...userHealthRecords, medications: userMedications };
    },
    getVitals: async () => {
        await delay(500);
        const user = globalUsers[0] || defaultUsers[0];
        return {
            id: 'MED-12345',
            name: user.name,
            age: user.age,
            bloodType: 'O+',
            height: '180 cm',
            weight: '75 kg',
            bmi: '23.1',
            allergies: 'Penicillin',
            allergyList: ['Penicillin', 'Peanuts'],
            conditions: ['Hypertension']
        };
    },
    uploadDocument: async (doc: any) => {
        await delay(1500);
        userHealthRecords.documents.unshift(doc);
        save(KEYS.USER_RECORDS, userHealthRecords);
        logActivity('upload', 'John Doe', `Uploaded document: ${doc.name}`);
        return true; 
    },
    getLabTests: async () => {
        await delay(800);
        return [
            { id: 1, name: 'Complete Blood Count (CBC)', type: 'General Health', desc: 'Detailed analysis of blood cells.', price: 200, time: '24 hours', labName: 'Al-Borg Lab' },
            { id: 2, name: 'Thyroid Function Test', type: 'Endocrine', desc: 'Check thyroid hormone levels.', price: 350, time: '48 hours', labName: 'Al-Mokhtabar' }
        ];
    },
    getBookedLabs: async () => {
        await delay(500);
        return [...userBookedLabs];
    },
    getLabResults: async () => {
        await delay(500);
        return userHealthRecords.labResults;
    },
    bookLabTest: async (booking: any) => {
        await delay(1000);
        userBookedLabs.unshift(booking);
        save(KEYS.USER_BOOKED_LABS, userBookedLabs);
        logActivity('lab', 'John Doe', `Booked lab test: ${booking.name}`);
        return true; 
    },
    createPayment: async (payment: any) => {
        await delay(800);
        userPayments.pending.unshift({
            id: `pay-${Date.now()}`,
            title: payment.title,
            date: payment.date || new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
            amount: payment.amount
        });
        save(KEYS.USER_PAYMENTS, userPayments);
        return true; 
    },
    getPayments: async () => {
        await delay(800);
        return userPayments;
    },
    payBill: async (id: string) => {
        await delay(2000);
        const bill = userPayments.pending.find((p: any) => p.id === id);
        if (bill) {
            userPayments.pending = userPayments.pending.filter((p: any) => p.id !== id);
            userPayments.history.unshift({
                id: bill.id,
                title: bill.title,
                date: new Date().toLocaleDateString(),
                amount: bill.amount,
                status: 'Paid',
                method: userPayments.methods[0]?.type ? `${userPayments.methods[0].type} ending ${userPayments.methods[0].last4}` : 'Cash'
            });
            save(KEYS.USER_PAYMENTS, userPayments);
            logActivity('payment', 'John Doe', `Paid bill: ${bill.title}`);
            return true;
        }
        return false;
    },
    addPaymentMethod: async (method: any) => {
        await delay(1500);
        userPayments.methods.push(method);
        save(KEYS.USER_PAYMENTS, userPayments);
        return true; 
    },
    removePaymentMethod: async (id: number) => {
        await delay(1000);
        userPayments.methods = userPayments.methods.filter((m: any) => m.id !== id);
        save(KEYS.USER_PAYMENTS, userPayments);
        return true; 
    },
    getMedicines: async () => {
        await delay(800);
        return [
            { id: 1, name: 'Panadol Extra', brand: 'GSK', price: 45, originalPrice: 50, save: 5 },
            { id: 2, name: 'Augmentin 1g', brand: 'GSK', price: 90, originalPrice: 100, save: 10 },
            { id: 3, name: 'Concor 5mg', brand: 'Merck', price: 60, originalPrice: 65, save: 5 }
        ];
    },
    getPharmacies: async () => {
        await delay(800);
        return userPharmacies;
    },
    addPharmacy: async (pharmacy: any) => {
        await delay(800);
        userPharmacies.push(pharmacy);
        save(KEYS.USER_PHARMACIES, userPharmacies);
        return pharmacy; 
    },
    removePharmacy: async (id: number) => {
        await delay(500);
        userPharmacies = userPharmacies.filter((p: any) => p.id !== id);
        save(KEYS.USER_PHARMACIES, userPharmacies);
        return true; 
    },
    createPharmacyOrder: async (order: any) => { 
        await delay(2000); 
        logActivity('pharmacy', 'John Doe', 'Placed pharmacy order');
        return true; 
    },
    postReview: async (review: any) => {
        await delay(1000);
        systemReviews.unshift({
            id: Date.now(),
            user: 'John Doe',
            name: 'John Doe',
            rating: review.rating,
            text: review.text,
            date: review.date,
            type: 'Review',
            userSeed: 'john',
            detail: 'New review',
            status: 'active'
        });
        save(KEYS.SYSTEM_REVIEWS, systemReviews);
        logActivity('review', 'John Doe', 'Posted a review');
        return true; 
    },
    getEmergencyServices: async () => {
        await delay(500);
        return [
            { name: 'Cairo International Hospital', type: 'General Hospital', rating: 4.7, distance: '2.5 km', eta: '10 mins', beds: '15' },
            { name: 'Al-Salam Hospital', type: 'Specialized Center', rating: 4.5, distance: '4.0 km', eta: '18 mins', beds: '8' }
        ];
    },
    getEmergencyContacts: async () => {
        await delay(300);
        return [
            { id: 1, name: 'Emergency Police', label: 'Police', number: '122' },
            { id: 2, name: 'Fire Department', label: 'Fire', number: '180' },
            { id: 3, name: 'Ambulance Service', label: 'Ambulance', number: '123' }
        ];
    },
    getAmbulances: async () => {
        await delay(500);
        return [
            { name: 'Unit 101', type: 'Public Ambulance', time: '8', distance: '3.2', available: 'Yes' },
            { name: 'Care Express', type: 'Private Ambulance', time: '15', distance: '5.0', available: 'Yes' }
        ];
    },
    getWearables: async () => {
        await delay(800);
        return userWearables;
    },
    getAvailableWearables: async () => {
        await delay(600);
        return [
            { id: 'av-1', name: 'Garmin Vivosmart 5', type: 'Smart Band', icon: 'Watch', iconColor: 'text-purple-600', bg: 'bg-purple-100', features: ['Health Monitoring', 'Stress tracking', 'Sleep analysis'] },
            { id: 'av-2', name: 'Samsung Galaxy Watch 6', type: 'Smartwatch', icon: 'Watch', iconColor: 'text-blue-600', bg: 'bg-blue-100', features: ['ECG monitoring', 'Blood pressure', 'Body composition'] },
            { id: 'av-3', name: 'Withings Body+', type: 'Smart Scale', icon: 'Scale', iconColor: 'text-orange-600', bg: 'bg-orange-100', features: ['Weight tracking', 'Body composition', 'BMI'] }
        ];
    },
    getWearableMetrics: async () => {
        await delay(500);
        const now = new Date();
        const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
        const diff = Date.now() - startOfDay;
        // Simulate steps: increasing throughout the day based on elapsed time + random seed
        const steps = Math.min(10000, Math.floor(diff / 5000) + 500); 
        return { 
            steps: steps, 
            stepsTarget: 10000, 
            heartRate: 70 + Math.floor(Math.random() * 15), 
            heartRateTarget: '60-100', 
            sleep: '7h 20m' 
        };
    },
    disconnectWearable: async (id: string) => {
        await delay(500);
        userWearables = userWearables.filter((w: any) => w.id !== id);
        save(KEYS.USER_WEARABLES, userWearables);
        return true; 
    },
    connectWearable: async (device: any) => {
        await delay(1500);
        userWearables.push(device);
        save(KEYS.USER_WEARABLES, userWearables);
        logActivity('device', 'John Doe', `Connected device: ${device.name}`);
        return true; 
    },
    getBookedHomeVisits: async () => {
        await delay(800);
        // Filter appointments for 'Home Visit'
        return userAppointments.filter((a: any) => a.type === 'Home Visit').map((a: any) => ({
            id: a.id,
            name: a.doctor,
            address: '123 Home St', // Mock address since user appt doesn't have it
            date: a.date,
            time: a.time,
            status: a.status
        }));
    },
    updateHomeVisit: async (id: number, data: any) => { 
        await delay(800); 
        userAppointments = userAppointments.map((a: any) => a.id === id ? { ...a, ...data } : a);
        save(KEYS.USER_APPOINTMENTS, userAppointments);
        doctorHomeVisits = doctorHomeVisits.map((v: any) => v.id === id ? { ...v, ...data } : v);
        save(KEYS.DOC_HOME_VISITS, doctorHomeVisits);
        return true; 
    },
    cancelHomeVisit: async (id: number) => { 
        await delay(800); 
        userAppointments = userAppointments.map((a: any) => a.id === id ? { ...a, status: 'cancelled' } : a);
        save(KEYS.USER_APPOINTMENTS, userAppointments);
        doctorHomeVisits = doctorHomeVisits.map((v: any) => v.id === id ? { ...v, status: 'cancelled' } : v);
        save(KEYS.DOC_HOME_VISITS, doctorHomeVisits);
        return true; 
    },
    getTrackingInfo: async () => {
        await delay(500);
        // Check for active appointment today
        const today = new Date().toISOString().split('T')[0];
        const active = userAppointments.find((a: any) => (a.status === 'confirmed' || a.status === 'pending') && a.date === today);
        
        if (active) {
            // Dynamic simulation based on time elapsed in current session
            const now = Date.now();
            const sessionKey = `track_start_${active.id}`;
            let startTime = parseInt(sessionStorage.getItem(sessionKey) || '0');
            
            if (!startTime) {
                startTime = now;
                sessionStorage.setItem(sessionKey, startTime.toString());
            }
            
            const elapsedSeconds = (now - startTime) / 1000;
            // Simulate 15 min journey (900 seconds)
            const totalDuration = 900; 
            const progress = Math.min(1, elapsedSeconds / totalDuration);
            const remaining = Math.max(0, totalDuration - elapsedSeconds);
            const etaMins = Math.ceil(remaining / 60);
            
            // Distance decreases from 5km to 0
            const startDist = 5.0;
            const currentDist = (startDist * (1 - progress)).toFixed(1);

            return {
                doctorName: active.doctor,
                specialty: active.role || 'Specialist',
                status: etaMins < 1 ? 'Arrived' : 'On the way',
                eta: etaMins < 1 ? 'Arrived' : `${etaMins} mins`,
                distance: `${currentDist} km away`,
                phone: '+20 100 1234567',
                appointmentTime: active.time,
                address: '123 Main Street, Apt 4B',
                note: 'Carrying necessary medical equipment',
                vehicle: 'Blue Toyota Camry - License: CAI-2024',
                mapPositions: {
                    user: { top: '30%', left: '33%' },
                    doctor: { top: '65%', left: '67%' },
                    path: { x1: '33%', y1: '30%', x2: '67%', y2: '65%' }
                }
            };
        }
        return null;
    },
    getAvailableSlots: async (doctorId: number, date: string) => {
        await delay(500);
        // Find doctor to get context if needed
        const doc = globalDoctors.find((d: any) => d.id === doctorId);
        const docName = doc ? doc.name : '';

        // Filter taken slots for this specific doctor and date
        // Check `userAppointments` for any entry with this doctor name and date.
        // We use userAppointments as the single source of truth for bookings in this simulation.
        
        const takenTimes = userAppointments
            .filter((a: any) => (a.doctor === docName) && a.date === date && a.status !== 'cancelled')
            .map((a: any) => a.time);
            
        const allSlots = ["09:00 AM", "10:00 AM", "11:00 AM", "01:00 PM", "02:00 PM", "03:00 PM", "04:00 PM", "05:00 PM"];
        
        return allSlots.filter(slot => !takenTimes.includes(slot));
    },
    getHealthHistoryEvents: async () => {
        await delay(600);
        return [
            { date: 'Oct 30', title: 'Lab test results uploaded' },
            { date: 'Oct 25', title: 'Follow-up appointment completed' },
            { date: 'Oct 20', title: 'Prescription updated' },
            { date: 'Oct 15', title: 'Medical records reviewed' },
            { date: 'Oct 1', title: 'Annual checkup completed' }
        ];
    },
    getUserStats: async () => {
        await delay(500);
        return {
            appointments: userAppointments.length,
            consultations: userAppointments.filter((a: any) => a.type === 'video').length,
            bloodType: 'O+',
            gender: 'Male'
        };
    },
    generateReport: async (id: number) => {
        await delay(1500);
        return `Medical Report\nAppointment ID: ${id}\nDate: ${new Date().toLocaleDateString()}\nStatus: Completed\n\nNotes: Patient attended the session. Vitals recorded.`;
    },
    generateReceipt: async (id: string) => {
        await delay(1500);
        return `Receipt ID: ${id}\nDate: ${new Date().toDateString()}\nAmount Paid: $150.00\nStatus: Paid\n\nThank you for using MedSync.`;
    },
    generatePrescription: async (id: string) => {
        await delay(1500);
        return `Prescription ID: ${id}\nDate: ${new Date().toDateString()}\n\nMedication details included.`;
    },
    getProfile: async () => {
        await delay(600);
        return globalUsers[0] || defaultUsers[0];
    },
    updateProfile: async (data: any) => {
        await delay(1000);
        if (globalUsers.length > 0) {
            globalUsers[0] = { ...globalUsers[0], ...data };
            save(KEYS.USERS, globalUsers);
        }
        return true;
    },
    getNotificationSettings: async () => {
        await delay(500);
        return userNotificationSettings;
    },
    updateNotifications: async (settings: any) => {
        await delay(800);
        userNotificationSettings = settings;
        save(KEYS.USER_NOTIF_SETTINGS, userNotificationSettings);
        return true;
    },
    schedulePaymentReminder: async (id: string) => {
        await delay(500);
        // Create a local notification for feedback
        globalNotifications.unshift({
            id: Date.now(),
            text: `Payment reminder set for transaction #${id}`,
            time: 'Just now',
            type: 'system',
            unread: true
        });
        save(KEYS.GLOBAL_NOTIFS, globalNotifications);
        return true;
    },
    getSymptoms: async () => {
        await delay(300);
        return {
            en: ["Headache", "Fever", "Cough", "Chest Pain", "Stomach Pain", "Back Pain", "Allergies", "Skin Rash", "Heart Issues", "Diabetes", "High Blood Pressure", "Thyroid"],
            ar: ["صداع", "حمى", "سعال", "ألم في الصدر", "ألم في المعدة", "ألم في الظهر", "حساسية", "طفح جلدي", "مشاكل القلب", "سكري", "ضغط دم مرتفع", "غدة درقية"]
        };
    },
    getSafetyTips: async () => {
        await delay(300);
        return {
            en: [
                'Always inform emergency services of your medical conditions and allergies',
                'Keep emergency contact numbers saved in your phone',
                'Your MedSync profile is shared with emergency responders for quick access to your health records',
                'In critical situations, always call 123 for ambulance or 122 for police'
            ],
            ar: [
                'أبلغ دائماً خدمات الطوارئ بحالاتك الطبية وحساسيتك',
                'احتفظ بأرقام الطوارئ محفوظة في هاتفك',
                'تتم مشاركة ملفك الشخصي في ميد سينك مع المستجيبين للطوارئ للوصول السريع لسجلاتك الصحية',
                'في الحالات الحرجة، اتصل دائماً بـ 123 للإسعاف أو 122 للشرطة'
            ]
        };
    },
    triggerSOS: async () => {
        await delay(1000);
        globalNotifications.unshift({
            id: Date.now(),
            text: 'Emergency SOS Triggered by User John Doe',
            time: 'Just now',
            type: 'security',
            unread: true
        });
        save(KEYS.GLOBAL_NOTIFS, globalNotifications);
        logActivity('sos', 'John Doe', 'SOS Triggered');
        return true;
    },
    saveChatMessage: async (id: number | string, message: any) => {
        await delay(100);
        const chats = chatStorage[id] || [];
        chats.push(message);
        chatStorage[id] = chats;
        save(KEYS.CHATS, chatStorage);
        return true;
    },
    sendMessageToDoctor: async (message: string) => {
        await delay(1000);
        // Simulate sending a message to the active doctor
        messagesStorage.push({ to: 'Doctor', message, date: new Date().toLocaleString() });
        save(KEYS.MESSAGES, messagesStorage);
        return true;
    }
  },
  doctor: {
    getDashboardMetrics: async () => {
      await delay(800);
      
      const allAppts = [...doctorAppointments];
      const confirmedAppts = allAppts.filter((a: any) => a.status === 'confirmed' || a.status === 'completed');
      
      // Calculate breakdown based on appointment type
      let clinicRev = 0, onlineRev = 0, homeRev = 0;
      
      confirmedAppts.forEach((a:any) => {
          if (a.type === 'Online Consultation' || a.type === 'video') onlineRev += 200;
          else if (a.type === 'Home Visit') homeRev += 500;
          else clinicRev += 300;
      });

      const revenue = clinicRev + onlineRev + homeRev; 
      
      return {
        totalPatients: new Set(allAppts.map((a: any) => a.name)).size + 120, // +120 existing
        revenue: revenue,
        revenueBreakdown: { clinic: clinicRev, online: onlineRev, home: homeRev },
        appointmentsToday: allAppts.filter((a: any) => a.date === new Date().toISOString().split('T')[0]).length, 
        consultationHours: Math.floor(doctorConsultationHistory.length * 0.5) + 120, // Approx 30 mins per session
        pendingAppointments: doctorRequests.length
      };
    },
    getAppointments: async () => {
      await delay(800);
      return [...doctorAppointments];
    },
    getRecentActivity: async () => {
      await delay(500);
      return [
        ...globalActivityLog.slice(0, 5),
        { id: 99, type: 'payment', user: 'Hoda Ezzat', time: '4', unit: 'hours' }
      ];
    },
    getNotifications: async () => {
        await delay(500);
        return [...globalNotifications]; 
    },
    markAllNotificationsRead: async () => {
        await delay(300);
        globalNotifications = globalNotifications.map((n: any) => ({ ...n, unread: false }));
        save(KEYS.GLOBAL_NOTIFS, globalNotifications);
        return [...globalNotifications];
    },
    markNotificationRead: async (id: number) => {
        await delay(300);
        globalNotifications = globalNotifications.map((n: any) => n.id === id ? { ...n, unread: false } : n);
        save(KEYS.GLOBAL_NOTIFS, globalNotifications);
        return [...globalNotifications];
    },
    getProfile: async () => {
        await delay(800);
        return { ...doctorProfile };
    },
    updateProfile: async (data: any) => { 
        await delay(1000); 
        doctorProfile = { ...doctorProfile, ...data };
        save(KEYS.DOC_PROFILE, doctorProfile);
        
        // SYNC: Update globalDoctors list if the main doctor changes details
        const docIndex = globalDoctors.findIndex(d => d.email === doctorProfile.profile.email);
        if (docIndex !== -1) {
            globalDoctors[docIndex] = { 
                ...globalDoctors[docIndex], 
                name: data.profile?.name || globalDoctors[docIndex].name,
                specialization: data.profile?.specialization || globalDoctors[docIndex].specialization,
                location: data.profile?.location || globalDoctors[docIndex].location,
                pricing: data.pricing ? { ...data.pricing } : globalDoctors[docIndex].pricing,
                // If pricing updated, update the display price too (e.g. to clinic price)
                price: data.pricing?.clinic ? parseInt(data.pricing.clinic) : globalDoctors[docIndex].price,
                image: data.profile?.image || globalDoctors[docIndex].image
            };
            save(KEYS.DOCTORS, globalDoctors);
        }
        
        return true; 
    },
    addAppointment: async (appt: any) => { 
        await delay(1000);
        doctorAppointments.unshift(appt);
        save(KEYS.DOC_APPOINTMENTS, doctorAppointments);
        
        // Determine type correctly for user view
        const userType = appt.type === 'Online Consultation' ? 'video' : (appt.type === 'Home Visit' ? 'Home Visit' : 'in-person');

        userAppointments.unshift({
            id: appt.id,
            doctor: 'Dr. Ayman Sadek', 
            role: 'Cardiologist',
            date: appt.date,
            time: appt.time,
            type: userType,
            status: appt.status,
            seed: 'ayman',
            pSeed: 'patient',
            dSeed: 'ayman'
        });
        save(KEYS.USER_APPOINTMENTS, userAppointments);
        
        // If home visit, add to doctor home visits list
        if (appt.type === 'Home Visit') {
             doctorHomeVisits.unshift({
              id: appt.id,
              name: appt.name,
              address: '123 New Patient St',
              date: appt.date,
              time: appt.time,
              status: 'scheduled',
              distance: '4.0',
              seed: 'patient',
              mapPosition: { 
                  top: `${Math.floor(Math.random() * 60) + 20}%`, 
                  left: `${Math.floor(Math.random() * 60) + 20}%` 
              }
          });
          save(KEYS.DOC_HOME_VISITS, doctorHomeVisits);
        }

        logActivity('booking', 'Doctor', `Created appointment for ${appt.name}`);
        return true; 
    },
    cancelAppointment: async (id: number) => { 
        await delay(800); 
        doctorAppointments = doctorAppointments.map((a: any) => a.id === id ? { ...a, status: 'cancelled' } : a);
        save(KEYS.DOC_APPOINTMENTS, doctorAppointments);
        userAppointments = userAppointments.map((a: any) => a.id === id ? { ...a, status: 'cancelled' } : a);
        save(KEYS.USER_APPOINTMENTS, userAppointments);
        
        // Cancel home visit if exists
        doctorHomeVisits = doctorHomeVisits.map((v: any) => v.id === id ? { ...v, status: 'cancelled' } : v);
        save(KEYS.DOC_HOME_VISITS, doctorHomeVisits);
        
        return true; 
    },
    updateAppointment: async (id: number, data: any) => { 
        await delay(800); 
        doctorAppointments = doctorAppointments.map((a: any) => a.id === id ? { ...a, ...data } : a);
        save(KEYS.DOC_APPOINTMENTS, doctorAppointments);
        userAppointments = userAppointments.map((a: any) => a.id === id ? { ...a, ...data } : a);
        save(KEYS.USER_APPOINTMENTS, userAppointments);
        
        doctorHomeVisits = doctorHomeVisits.map((v: any) => v.id === id ? { ...v, ...data } : v);
        save(KEYS.DOC_HOME_VISITS, doctorHomeVisits);
        
        return true; 
    },
    getRequests: async () => {
        await delay(800);
        return doctorRequests.filter((r: any) => r.status === 'pending');
    },
    updateRequest: async (id: number | string, data: any) => { 
        await delay(500); 
        const index = doctorRequests.findIndex((r: any) => r.id == id);
        if (index !== -1) {
            doctorRequests[index] = { ...doctorRequests[index], ...data };
            save(KEYS.DOC_REQUESTS, doctorRequests);
            
            if (data.status === 'confirmed') {
                const req = doctorRequests[index];
                
                // Smart Date Parsing
                let apptDate = new Date().toISOString().split('T')[0]; // Default Today
                if (req.time && req.time.includes('Tomorrow')) {
                    const d = new Date();
                    d.setDate(d.getDate() + 1);
                    apptDate = d.toISOString().split('T')[0];
                }
                
                const timeStr = req.time.includes(',') ? req.time.split(',')[1].trim() : req.time;

                const newAppt = {
                    id: Date.now(),
                    name: req.name,
                    time: timeStr,
                    type: req.type,
                    date: apptDate, 
                    status: 'confirmed',
                    seed: req.name.toLowerCase().replace(/\s/g, '').substring(0, 5)
                };
                doctorAppointments.unshift(newAppt);
                save(KEYS.DOC_APPOINTMENTS, doctorAppointments);
                
                // Also add to user appointments to reflect for user
                const userType = req.type === 'Online Consultation' ? 'video' : 'in-person';
                userAppointments.unshift({
                    id: newAppt.id,
                    doctor: 'Dr. Ayman Sadek',
                    role: 'Cardiologist',
                    date: newAppt.date,
                    time: newAppt.time,
                    type: userType,
                    status: 'confirmed',
                    seed: 'ayman',
                    pSeed: 'patient',
                    dSeed: 'ayman'
                });
                save(KEYS.USER_APPOINTMENTS, userAppointments);

                logActivity('booking', 'Doctor', `Accepted request from ${req.name}`);
            }
        }
        return true; 
    },
    getConsultationHistory: async () => {
        await delay(800);
        return [...doctorConsultationHistory];
    },
    saveConsultation: async (data: any) => { 
        await delay(1000); 
        doctorConsultationHistory.unshift(data);
        save(KEYS.DOC_CONS_HISTORY, doctorConsultationHistory);
        return true; 
    },
    getHomeVisits: async () => {
        await delay(800);
        return [...doctorHomeVisits];
    },
    updateHomeVisit: async (id: number, data: any) => { 
        await delay(800); 
        doctorHomeVisits = doctorHomeVisits.map((v: any) => v.id == id ? { ...v, ...data } : v);
        save(KEYS.DOC_HOME_VISITS, doctorHomeVisits);
        
        // Sync with main appointments lists
        doctorAppointments = doctorAppointments.map((a: any) => a.id === id ? { ...a, ...data } : a);
        save(KEYS.DOC_APPOINTMENTS, doctorAppointments);
        userAppointments = userAppointments.map((a: any) => a.id === id ? { ...a, ...data } : a);
        save(KEYS.USER_APPOINTMENTS, userAppointments);
        
        return true; 
    },
    getPatients: async () => {
        await delay(800);
        // Dynamic Patient Generation based on Appointments
        const uniquePatientsMap = new Map();

        doctorAppointments.forEach((appt: any) => {
            if (!uniquePatientsMap.has(appt.name)) {
                uniquePatientsMap.set(appt.name, {
                    id: appt.pSeed ? (typeof appt.pSeed === 'number' ? appt.pSeed : Math.floor(Math.random() * 10000)) : Math.floor(Math.random() * 10000), 
                    name: appt.name,
                    seed: appt.pSeed || appt.name.toLowerCase().replace(/\s/g, ''),
                    visits: []
                });
            }
            uniquePatientsMap.get(appt.name).visits.push(appt);
        });

        const patients = Array.from(uniquePatientsMap.values()).map((p: any, index) => {
            // Mock varied data
            const conditions = index % 3 === 0 ? ['Hypertension'] : index % 2 === 0 ? ['Diabetes'] : [];
            const blood = index % 2 === 0 ? 'A+' : 'O-';
            const meds = conditions.length > 0 ? (index % 3 === 0 ? ['Concor 5mg'] : ['Metformin']) : [];

            return {
                id: index + 1,
                name: p.name,
                age: 30 + (index * 4),
                gender: index % 2 === 0 ? 'Male' : 'Female',
                bloodType: blood,
                lastVisit: p.visits[0]?.date || 'N/A', 
                conditions: conditions,
                medications: meds,
                allergies: index % 4 === 0 ? 'Penicillin' : 'None',
                seed: p.seed,
                visitHistory: p.visits.map((v:any) => ({ date: v.date, reason: v.type || 'Consultation' }))
            };
        });

        if (patients.length === 0) {
             return [
                { id: 1, name: 'Ali Hassan', age: 45, gender: 'Male', bloodType: 'A+', lastVisit: 'Oct 10, 2024', conditions: ['Hypertension'], medications: ['Concor 5mg'], allergies: 'Penicillin', seed: 'ali', visitHistory: [{date: 'Oct 10', reason: 'Checkup'}] },
                { id: 2, name: 'Rania Youssef', age: 32, gender: 'Female', bloodType: 'O-', lastVisit: 'Nov 05, 2024', conditions: [], medications: [], allergies: 'None', seed: 'rania', visitHistory: [{date: 'Nov 05', reason: 'Flu'}] }
            ];
        }

        return patients;
    },
    getFollowUps: async () => {
        await delay(800);
        return [...doctorFollowUps];
    },
    addFollowUp: async (item: any) => { 
        await delay(800); 
        doctorFollowUps.unshift(item);
        save(KEYS.DOC_FOLLOWUPS, doctorFollowUps);
        return true; 
    },
    updateFollowUp: async (item: any) => { 
        await delay(800); 
        doctorFollowUps = doctorFollowUps.map((f: any) => f.id === item.id ? item : f);
        save(KEYS.DOC_FOLLOWUPS, doctorFollowUps);
        return true; 
    },
    deleteFollowUp: async (id: number) => { 
        await delay(500); 
        doctorFollowUps = doctorFollowUps.filter((f: any) => f.id !== id);
        save(KEYS.DOC_FOLLOWUPS, doctorFollowUps);
        return true; 
    },
    getSubscription: async () => {
        await delay(500);
        return { ...doctorSubscription };
    },
    getPaymentMethods: async () => {
        await delay(500);
        return [...doctorPaymentMethods];
    },
    getBillingHistory: async () => {
        await delay(500);
        return [
            { id: 'INV-001', date: 'Jan 1, 2024', amount: '$99.00', plan: 'Premium' }
        ];
    },
    updateSubscription: async (plan: string) => { 
        await delay(1500); 
        doctorSubscription = { 
            plan, 
            price: plan === 'Basic' ? '$49' : plan === 'Premium' ? '$99' : '$199', 
            startDate: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }), 
            renewalDate: 'Next Month', 
            status: 'active' 
        };
        save(KEYS.DOC_SUB, doctorSubscription);
        return doctorSubscription; 
    },
    addPaymentMethod: async (method: any) => { 
        await delay(1000); 
        doctorPaymentMethods.push(method);
        save(KEYS.DOC_PAYMENT_METHODS, doctorPaymentMethods);
        return true; 
    },
    removePaymentMethod: async (id: number) => { 
        await delay(1000); 
        doctorPaymentMethods = doctorPaymentMethods.filter((m: any) => m.id !== id);
        save(KEYS.DOC_PAYMENT_METHODS, doctorPaymentMethods);
        return true; 
    },
    getChatHistory: async (id: number | string) => {
        await delay(200);
        return chatStorage[id] || [];
    },
    saveChatMessage: async (id: number | string, message: any) => {
        await delay(100);
        const chats = chatStorage[id] || [];
        chats.push(message);
        chatStorage[id] = chats;
        save(KEYS.CHATS, chatStorage);
        return true;
    },
    sendMessage: async (recipient: string, message: string) => {
        await delay(500);
        messagesStorage.push({ to: recipient, message, date: new Date().toLocaleString() });
        save(KEYS.MESSAGES, messagesStorage);
        return true;
    }
  },
  admin: {
    getAlerts: async () => { await delay(500); return [...globalNotifications]; },
    markAllAlertsRead: async () => { await delay(300); return []; },
    markAlertRead: async (id: number) => { await delay(300); return []; },
    getDashboardMetrics: async () => {
        await delay(800);
        
        // Dynamic Revenue Calculation: Sum of all completed user payments
        const revenue = userPayments.history
            .filter((p: any) => p.status === 'Paid' || p.status === 'Completed')
            .reduce((acc: number, curr: any) => acc + (parseFloat(curr.amount) || 0), 0);

        return {
            users: globalUsers.length, 
            doctors: globalDoctors.length,
            appointments: userAppointments.length + doctorAppointments.length, 
            revenue: revenue,
            activeUsers: { count: globalUsers.filter((u: any) => u.status === 'active').length, trend: 5 },
            bookingsToday: { 
                count: userAppointments.filter((a: any) => a.date === new Date().toISOString().split('T')[0]).length, 
                trend: 12 
            },
            pendingReviews: { count: systemReviews.filter((r: any) => r.status === 'active').length, trend: -2 },
            doctorSignups: { count: globalDoctors.filter((d: any) => new Date(d.joinDate) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)).length, trend: 1 }
        };
    },
    getServicesPerformance: async () => { 
        await delay(600);
        const allAppts = [...userAppointments]; // using userAppointments as source of truth for bookings
        
        const stats = {
            Online: { count: 0, revenue: 0 },
            Clinic: { count: 0, revenue: 0 },
            Home: { count: 0, revenue: 0 }
        };

        allAppts.forEach((a: any) => {
            let type = 'Clinic';
            let price = 150;
            if (a.type === 'video' || a.type === 'Online Consultation') { type = 'Online'; price = 100; }
            else if (a.type === 'Home Visit') { type = 'Home'; price = 200; }
            else { type = 'Clinic'; price = 150; } // default
            
            // Normalize key access
            if (type === 'Online' || type === 'video') type = 'Online';
            else if (type === 'Home Visit') type = 'Home';
            else type = 'Clinic';

            if (stats[type as keyof typeof stats]) {
                stats[type as keyof typeof stats].count++;
                stats[type as keyof typeof stats].revenue += price;
            }
        });

        const total = allAppts.length || 1;

        return [
            { id: 1, type: 'Online', percentage: `${Math.round((stats.Online.count / total) * 100)}%`, bookings: stats.Online.count.toString(), revenue: `$${stats.Online.revenue}`, color: 'bg-blue-500' },
            { id: 2, type: 'Clinic', percentage: `${Math.round((stats.Clinic.count / total) * 100)}%`, bookings: stats.Clinic.count.toString(), revenue: `$${stats.Clinic.revenue}`, color: 'bg-green-500' },
            { id: 3, type: 'Home', percentage: `${Math.round((stats.Home.count / total) * 100)}%`, bookings: stats.Home.count.toString(), revenue: `$${stats.Home.revenue}`, color: 'bg-purple-500' }
        ];
    },
    getRecentActivity: async () => { 
        await delay(600); 
        return [...globalActivityLog.slice(0, 10)];
    },
    getAllDoctors: async () => {
        await delay(800);
        return [...globalDoctors];
    },
    addDoctor: async (doc: any) => { 
        await delay(1000); 
        globalDoctors.unshift(doc);
        save(KEYS.DOCTORS, globalDoctors);
        logActivity('doctorSignup', doc.name, 'Admin added new doctor');
        return true; 
    },
    updateDoctor: async (doc: any) => { 
        await delay(1000); 
        globalDoctors = globalDoctors.map((d: any) => d.id === doc.id ? doc : d);
        save(KEYS.DOCTORS, globalDoctors);
        return true; 
    },
    deleteDoctor: async (id: number | string) => { 
        await delay(800); 
        globalDoctors = globalDoctors.filter((d: any) => d.id !== id);
        save(KEYS.DOCTORS, globalDoctors);
        return true; 
    },
    getAllUsers: async () => {
        await delay(800);
        return [...globalUsers];
    },
    addUser: async (user: any) => { 
        await delay(1000); 
        globalUsers.unshift(user);
        save(KEYS.USERS, globalUsers);
        logActivity('userSignup', user.name, 'Admin added new user');
        return true; 
    },
    updateUser: async (user: any) => { 
        await delay(1000); 
        globalUsers = globalUsers.map((u: any) => u.id === user.id ? user : u);
        save(KEYS.USERS, globalUsers);
        return true; 
    },
    deleteUser: async (id: number | string) => { 
        await delay(800); 
        globalUsers = globalUsers.filter((u: any) => u.id !== id);
        save(KEYS.USERS, globalUsers);
        return true; 
    },
    getAllAppointments: async () => {
        await delay(1000);
        const all = [...userAppointments];
        return all.map((a: any) => ({
            id: a.id,
            patient: a.patientName || 'John Doe', 
            doctor: a.doctor,
            type: a.type === 'video' ? 'Online Consultation' : 'Clinic Visit',
            date: a.date,
            time: a.time,
            status: a.status,
            pSeed: a.pSeed || 'john',
            dSeed: a.dSeed || 'doc'
        }));
    },
    updateAppointmentStatus: async (id: number | string, status: string) => { 
        await delay(500); 
        userAppointments = userAppointments.map((a: any) => a.id === id ? { ...a, status } : a);
        save(KEYS.USER_APPOINTMENTS, userAppointments);
        doctorAppointments = doctorAppointments.map((a: any) => a.id === id ? { ...a, status } : a);
        save(KEYS.DOC_APPOINTMENTS, doctorAppointments);
        return true; 
    },
    getSubscriptions: async () => {
        await delay(800);
        return [...adminSubscriptionsList];
    },
    cancelSubscription: async (id: number) => { 
        await delay(1000); 
        adminSubscriptionsList = adminSubscriptionsList.map((s: any) => s.id === id ? { ...s, status: 'expired' } : s);
        save(KEYS.ADMIN_SUBS_LIST, adminSubscriptionsList);
        return true; 
    },
    extendSubscription: async (id: number) => {
        await delay(800);
        adminSubscriptionsList = adminSubscriptionsList.map((s: any) => {
            if (s.id === id) {
                return { ...s, daysLeft: s.daysLeft + 30, status: 'active' };
            }
            return s;
        });
        save(KEYS.ADMIN_SUBS_LIST, adminSubscriptionsList);
        return true;
    },
    getPrices: async () => {
        await delay(500);
        return adminPrices;
    },
    updatePrices: async (prices: any) => { 
        await delay(1000); 
        adminPrices = prices;
        save(KEYS.ADMIN_PRICES, adminPrices);
        return true; 
    },
    getPriceHistory: async () => {
        await delay(500);
        return [...adminPriceHistory];
    },
    logPriceChange: async (change: any) => {
        await delay(300);
        adminPriceHistory.unshift(change);
        save(KEYS.ADMIN_PRICE_HISTORY, adminPriceHistory);
        return true;
    },
    getReviews: async () => {
        await delay(800);
        return [...systemReviews];
    },
    deleteReview: async (id: number) => { 
        await delay(500); 
        systemReviews = systemReviews.filter((r: any) => r.id !== id);
        save(KEYS.SYSTEM_REVIEWS, systemReviews);
        return true; 
    },
    updateReview: async (id: number, data: any) => { 
        await delay(500); 
        systemReviews = systemReviews.map((r: any) => r.id === id ? { ...r, ...data } : r);
        save(KEYS.SYSTEM_REVIEWS, systemReviews);
        return true; 
    },
    getNotifications: async () => {
        await delay(500);
        return [...adminNotifications];
    },
    getNotificationStats: async () => {
        await delay(500);
        return {
            totalSent: adminNotifications.length + 120,
            thisMonth: adminNotifications.length + 5,
            avgReadRate: '82%',
            scheduled: 5
        };
    },
    sendNotification: async (notif: any) => { 
        await delay(1000); 
        adminNotifications.unshift(notif);
        save(KEYS.ADMIN_NOTIFS, adminNotifications);
        
        globalNotifications.unshift({
            id: Date.now(),
            text: notif.title,
            time: 'Just now',
            type: notif.type === 'Alert' ? 'security' : 'system',
            unread: true
        });
        save(KEYS.GLOBAL_NOTIFS, globalNotifications);
        return true; 
    },
    getSecurityBackups: async () => {
        await delay(500);
        return [...adminBackups];
    },
    getSecurityStats: async () => {
        await delay(500);
        return {
            score: 98,
            backupsStored: 1243 + adminBackups.length,
            incidents: 0,
            lastScanDate: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
        };
    },
    createBackup: async (backup: any) => { 
        await delay(2000); 
        adminBackups.unshift(backup);
        save(KEYS.ADMIN_BACKUPS, adminBackups);
        return true; 
    },
    getComplianceStatus: async () => {
        await delay(600);
        return [
            { id: 1, title: 'GDPR Compliance', desc: 'General Data Protection Regulation', status: 'Compliant' },
            { id: 2, title: 'HIPAA Compliance', desc: 'Health Insurance Portability and Accountability Act', status: 'Compliant' },
            { id: 3, title: 'Data Privacy Policy', desc: 'Updated regularly', status: 'Compliant' },
            { id: 4, title: 'Security Audit', desc: 'Last audit: Nov 2024', status: 'Compliant' }
        ];
    },
    getProfile: async () => {
        await delay(500);
        return { name: 'System Administrator', email: 'admin@medsync.com', image: 'https://api.dicebear.com/7.x/avataaars/svg?seed=admin', role: 'Administrator' };
    },
    getSecuritySettings: async () => {
        await delay(300);
        return adminSecuritySettings;
    },
    updateSecuritySettings: async (settings: any) => {
        await delay(800);
        adminSecuritySettings = settings;
        save(KEYS.ADMIN_SEC_SETTINGS, adminSecuritySettings);
        return true;
    }
  }
};
