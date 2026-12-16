import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CustomerAuthProvider } from './context/CustomerAuthContext';
import { SettingsProvider } from './context/SettingsContext';
import { CustomerAuthModal } from './components/CustomerAuthModal';

// Core layout and initial landing page stay eager for fast first paint
import { MainLayout } from './layouts/MainLayout';
import { HomePage } from './pages/HomePage';

// Lazy-load secondary & admin routes to shrink the customer initial bundle
const MenuPage = lazy(() => import('./pages/MenuPage').then((m) => ({ default: m.MenuPage })));
const TodaysSpecialPage = lazy(() =>
  import('./pages/TodaysSpecialPage').then((m) => ({ default: m.TodaysSpecialPage }))
);
const SpecialitiesPage = lazy(() =>
  import('./pages/SpecialitiesPage').then((m) => ({ default: m.SpecialitiesPage }))
);
const CustomOrderPage = lazy(() =>
  import('./pages/CustomOrderPage').then((m) => ({ default: m.CustomOrderPage }))
);
const AboutPage = lazy(() => import('./pages/AboutPage').then((m) => ({ default: m.AboutPage })));
const ContactPage = lazy(() => import('./pages/ContactPage').then((m) => ({ default: m.ContactPage })));
const PrivacyPolicyPage = lazy(() =>
  import('./pages/PrivacyPolicyPage').then((m) => ({ default: m.PrivacyPolicyPage }))
);

const AdminLayout = lazy(() => import('./layouts/AdminLayout').then((m) => ({ default: m.AdminLayout })));
const AdminLoginPage = lazy(() =>
  import('./pages/admin/AdminLoginPage').then((m) => ({ default: m.AdminLoginPage }))
);
const AdminDashboardPage = lazy(() =>
  import('./pages/admin/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage }))
);
const AdminFoodManagement = lazy(() =>
  import('./pages/admin/AdminFoodManagement').then((m) => ({ default: m.AdminFoodManagement }))
);
const AdminDailyMenuManagement = lazy(() =>
  import('./pages/admin/AdminDailyMenuManagement').then((m) => ({ default: m.AdminDailyMenuManagement }))
);
const AdminOrdersManagement = lazy(() =>
  import('./pages/admin/AdminOrdersManagement').then((m) => ({ default: m.AdminOrdersManagement }))
);
const AdminContactManagement = lazy(() =>
  import('./pages/admin/AdminContactManagement').then((m) => ({ default: m.AdminContactManagement }))
);
const AdminSettingsManagement = lazy(() =>
  import('./pages/admin/AdminSettingsManagement').then((m) => ({ default: m.AdminSettingsManagement }))
);

const RouteFallback: React.FC = () => (
  <div className="min-h-[60vh] flex items-center justify-center bg-cream-100">
    <div className="w-8 h-8 border-4 border-saffron-600 border-t-transparent rounded-full animate-spin" />
  </div>
);

export const App: React.FC = () => {
  return (
    <AuthProvider>
      <CustomerAuthProvider>
        <SettingsProvider>
          <BrowserRouter>
            <CustomerAuthModal />
            <Suspense fallback={<RouteFallback />}>
              <Routes>
                {/* Customer Facing Website */}
                <Route path="/" element={<MainLayout />}>
                  <Route index element={<HomePage />} />
                  <Route path="menu" element={<MenuPage />} />
                  <Route path="todays-special" element={<TodaysSpecialPage />} />
                  <Route path="specialities" element={<SpecialitiesPage />} />
                  <Route path="custom-order" element={<CustomOrderPage />} />
                  <Route path="about" element={<AboutPage />} />
                  <Route path="contact" element={<ContactPage />} />
                  <Route path="privacy-policy" element={<PrivacyPolicyPage />} />
                </Route>

                {/* Admin Login */}
                <Route path="/admin/login" element={<AdminLoginPage />} />

                {/* Protected Admin Portal */}
                <Route path="/admin/dashboard" element={<AdminLayout />}>
                  <Route index element={<AdminDashboardPage />} />
                  <Route path="food" element={<AdminFoodManagement />} />
                  <Route path="daily-menu" element={<AdminDailyMenuManagement />} />
                  <Route path="orders" element={<AdminOrdersManagement />} />
                  <Route path="contacts" element={<AdminContactManagement />} />
                  <Route path="settings" element={<AdminSettingsManagement />} />
                </Route>

                {/* Fallback */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Suspense>
          </BrowserRouter>
        </SettingsProvider>
      </CustomerAuthProvider>
    </AuthProvider>
  );
};

export default App;
