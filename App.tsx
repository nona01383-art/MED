
import React, { useState } from 'react';
import { View } from './types';
import RoleSelection from './components/RoleSelection';
import AuthForms from './components/AuthForms';
import ForgotPassword from './components/ForgotPassword';
import NotFound from './components/NotFound';
import UserDashboard from './components/UserDashboard';
import UserFindDoctors from './components/UserFindDoctors';
import UserAppointments from './components/UserAppointments';
import UserConsultations from './components/UserConsultations';
import UserHealthRecords from './components/UserHealthRecords';
import UserPrescriptions from './components/UserPrescriptions';
import UserPayments from './components/UserPayments';
import UserPharmacies from './components/UserPharmacies';
import UserLabs from './components/UserLabs';
import UserReviews from './components/UserReviews';
import UserEmergency from './components/UserEmergency';
import UserWearables from './components/UserWearables';
import UserHomeVisit from './components/UserHomeVisit';
import UserTrackDoctor from './components/UserTrackDoctor';
import UserProfile from './components/UserProfile';

import DoctorDashboard from './components/DoctorDashboard';
import DoctorProfile from './components/DoctorProfile';
import DoctorAppointments from './components/DoctorAppointments';
import DoctorBookingRequests from './components/DoctorBookingRequests';
import DoctorConsultation from './components/DoctorConsultation';
import DoctorHomeVisits from './components/DoctorHomeVisits';
import DoctorConfirmVisits from './components/DoctorConfirmVisits';
import DoctorPatientHistory from './components/DoctorPatientHistory';
import DoctorFollowUps from './components/DoctorFollowUps';
import DoctorSubscription from './components/DoctorSubscription';

import AdminDashboard from './components/AdminDashboard';
import AdminDoctors from './components/AdminDoctors';
import AdminUsers from './components/AdminUsers';
import AdminAppointments from './components/AdminAppointments';
import AdminSubscriptions from './components/AdminSubscriptions';
import AdminPrices from './components/AdminPrices';
import AdminReviews from './components/AdminReviews';
import AdminNotifications from './components/AdminNotifications';
import AdminSecurity from './components/AdminSecurity';
import AIAssistant from './components/AIAssistant';

const App: React.FC = () => {
  // Initialize state from localStorage if available
  const [currentView, setCurrentView] = useState<View>(() => {
    const savedView = localStorage.getItem('medsync_current_view');
    return (savedView as View) || View.ROLE_SELECTION;
  });

  const [roleContext, setRoleContext] = useState<'user' | 'doctor' | 'admin'>(() => {
    const savedRole = localStorage.getItem('medsync_role_context');
    return (savedRole as 'user' | 'doctor' | 'admin') || 'user';
  });

  const navigate = (view: View, data?: any) => {
    if (data && (data === 'user' || data === 'doctor' || data === 'admin')) {
      setRoleContext(data);
      localStorage.setItem('medsync_role_context', data);
    }
    
    // If navigating to Role Selection (Logout), clear persistence
    if (view === View.ROLE_SELECTION) {
      localStorage.removeItem('medsync_current_view');
      localStorage.removeItem('medsync_role_context');
    } else {
      setCurrentView(view);
      localStorage.setItem('medsync_current_view', view);
    }
    
    if (view === View.ROLE_SELECTION) {
        setCurrentView(view);
    }
    
    window.scrollTo(0, 0);
  };

  const renderView = () => {
    switch (currentView) {
      case View.ROLE_SELECTION:
        return <RoleSelection onNavigate={navigate} />;
      
      // Auth & Utility Views
      case View.FORGOT_PASSWORD:
        return <ForgotPassword onNavigate={navigate} userType={roleContext} />;
      case View.ERROR_404:
        return <NotFound onNavigate={navigate} />;
        
      case View.USER_LOGIN:
      case View.USER_REGISTER:
        return <AuthForms view={currentView} onNavigate={navigate} userType="user" />;
      case View.DOCTOR_LOGIN:
      case View.DOCTOR_REGISTER:
        return <AuthForms view={currentView} onNavigate={navigate} userType="doctor" />;
      case View.ADMIN_LOGIN:
      case View.ADMIN_REGISTER:
        return <AuthForms view={currentView} onNavigate={navigate} userType="admin" />;

      // User Views
      case View.USER_DASHBOARD:
        return <UserDashboard onNavigate={navigate} />;
      case View.USER_FIND_DOCTORS:
        return <UserFindDoctors onNavigate={navigate} />;
      case View.USER_APPOINTMENTS:
        return <UserAppointments onNavigate={navigate} />;
      case View.USER_CONSULTATIONS:
        return <UserConsultations onNavigate={navigate} />;
      case View.USER_HEALTH_RECORDS:
        return <UserHealthRecords onNavigate={navigate} />;
      case View.USER_PRESCRIPTIONS:
        return <UserPrescriptions onNavigate={navigate} />;
      case View.USER_PAYMENTS:
        return <UserPayments onNavigate={navigate} />;
      case View.USER_PHARMACIES:
        return <UserPharmacies onNavigate={navigate} />;
      case View.USER_LABS:
        return <UserLabs onNavigate={navigate} />;
      case View.USER_REVIEWS:
        return <UserReviews onNavigate={navigate} />;
      case View.USER_EMERGENCY:
        return <UserEmergency onNavigate={navigate} />;
      case View.USER_WEARABLES:
        return <UserWearables onNavigate={navigate} />;
      case View.USER_HOME_VISIT:
        return <UserHomeVisit onNavigate={navigate} />;
      case View.USER_TRACK_DOCTOR:
        return <UserTrackDoctor onNavigate={navigate} />;
      case View.USER_PROFILE:
        return <UserProfile onNavigate={navigate} />;

      // Doctor Views
      case View.DOCTOR_DASHBOARD:
        return <DoctorDashboard onNavigate={navigate} />;
      case View.DOCTOR_PROFILE:
        return <DoctorProfile onNavigate={navigate} />;
      case View.DOCTOR_APPOINTMENTS:
        return <DoctorAppointments onNavigate={navigate} />;
      case View.DOCTOR_BOOKING_REQUESTS:
        return <DoctorBookingRequests onNavigate={navigate} />;
      case View.DOCTOR_CONSULTATION:
        return <DoctorConsultation onNavigate={navigate} />;
      case View.DOCTOR_HOME_VISITS:
        return <DoctorHomeVisits onNavigate={navigate} />;
      case View.DOCTOR_CONFIRM_VISITS:
        return <DoctorConfirmVisits onNavigate={navigate} />;
      case View.DOCTOR_PATIENT_HISTORY:
        return <DoctorPatientHistory onNavigate={navigate} />;
      case View.DOCTOR_FOLLOW_UPS:
        return <DoctorFollowUps onNavigate={navigate} />;
      case View.DOCTOR_SUBSCRIPTION:
        return <DoctorSubscription onNavigate={navigate} />;

      // Admin Views
      case View.ADMIN_DASHBOARD:
        return <AdminDashboard onNavigate={navigate} />;
      case View.ADMIN_DOCTORS:
        return <AdminDoctors onNavigate={navigate} />;
      case View.ADMIN_USERS:
        return <AdminUsers onNavigate={navigate} />;
      case View.ADMIN_APPOINTMENTS:
        return <AdminAppointments onNavigate={navigate} />;
      case View.ADMIN_SUBSCRIPTIONS:
        return <AdminSubscriptions onNavigate={navigate} />;
      case View.ADMIN_PRICES:
        return <AdminPrices onNavigate={navigate} />;
      case View.ADMIN_REVIEWS:
        return <AdminReviews onNavigate={navigate} />;
      case View.ADMIN_NOTIFICATIONS:
        return <AdminNotifications onNavigate={navigate} />;
      case View.ADMIN_SECURITY:
        return <AdminSecurity onNavigate={navigate} />;
        
      default:
        return <RoleSelection onNavigate={navigate} />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 text-slate-900">
      {renderView()}
      {currentView !== View.ROLE_SELECTION && <AIAssistant />}
    </div>
  );
};

export default App;
