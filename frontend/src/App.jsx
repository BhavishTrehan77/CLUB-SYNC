import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import { AppProvider, useApp } from "./context/AppContext";
import { useLenisScroll } from "./hooks/useLenisScroll";
import Navbar from "./components/sections/Navbar";
import Sidebar from "./components/sections/Sidebar";
import DemoRoleSwitcher from "./components/sections/DemoRoleSwitcher";
import AiAssistantWidget from "./components/sections/AiAssistantWidget";
import JoinClubModal from "./components/sections/JoinClubModal";
import CustomCursor from "./components/ui/CustomCursor";
import { ToastStack, ConfettiBurst } from "./components/ui/ToastStack";
import PageTransition from "./components/ui/PageTransition";

import LandingPage from "./pages/LandingPage";
import AuthPage from "./pages/AuthPage";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import ResetPasswordPage from "./pages/ResetPasswordPage";
import StudentHomePage from "./pages/StudentHomePage";
import DiscoverPage from "./pages/DiscoverPage";
import ClubsListPage from "./pages/ClubsListPage";
import ClubDetailPage from "./pages/ClubDetailPage";
import EventsListPage from "./pages/EventsListPage";
import EventDetailPage from "./pages/EventDetailPage";
import MySpacePage from "./pages/MySpacePage";
import NotificationsPage from "./pages/NotificationsPage";
import AiScoutPage from "./pages/AiScoutPage";
import ClubAdminPage from "./pages/ClubAdminPage";
import SuperAdminPage from "./pages/SuperAdminPage";

const ENABLE_DEMO_SWITCHER = import.meta.env.VITE_ENABLE_DEMO_SWITCHER === "true";

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function ProtectedRoute({ allowedRoles = null, children }) {
  const { isAuthenticated, user, initializing } = useApp();
  const location = useLocation();

  if (initializing && isAuthenticated) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center text-sm text-[var(--ink-muted)]">
        Verifying session...
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/auth" state={{ from: location.pathname }} replace />;
  }

  if (Array.isArray(allowedRoles) && !allowedRoles.includes(user.role)) {
    return <Navigate to="/home" replace />;
  }

  return children;
}

function AppShell() {
  useLenisScroll();
  const location = useLocation();
  const { isAuthenticated, apiError, refreshData } = useApp();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const isPublicPage =
    location.pathname === "/" ||
    location.pathname === "/auth" ||
    location.pathname.startsWith("/forgot-password") ||
    location.pathname.startsWith("/reset-password");

  useEffect(() => {
    setMobileNavOpen(false);
  }, [location.pathname]);

  return (
    <div className="min-h-screen flex flex-col relative">
      <div aria-hidden="true" className="grain-overlay" />
      <CustomCursor />
      <ToastStack />
      <ConfettiBurst />
      <ScrollToTop />

      {!isPublicPage && (
        <Sidebar
          mobileOpen={mobileNavOpen}
          onCloseMobile={() => setMobileNavOpen(false)}
        />
      )}

      <div className={`flex-1 flex flex-col ${!isPublicPage ? "lg:pl-[232px]" : ""}`}>
        <Navbar onOpenMobileNav={() => setMobileNavOpen(true)} />

        <main className="flex-1">
          {apiError && (
            <div
              role="alert"
              className="mx-4 sm:mx-6 lg:mx-8 mt-3 rounded-2xl border border-[var(--rose)]/35 bg-[var(--rose-soft)] text-[var(--rose-ink)] px-4 py-3 text-xs sm:text-sm flex flex-wrap items-center justify-between gap-3"
            >
              <span>{apiError}</span>
              <button
                type="button"
                onClick={() => refreshData()}
                className="editorial-btn bg-[var(--surface)] text-[var(--ink)] px-3 py-1 text-xs font-semibold cursor-pointer"
              >
                Retry
              </button>
            </div>
          )}
          <AnimatePresence mode="wait">
            <PageTransition key={location.pathname}>
              <Routes location={location}>
                <Route path="/" element={<LandingPage />} />
                <Route path="/auth" element={<AuthPage />} />
                <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                <Route path="/reset-password/:token" element={<ResetPasswordPage />} />
                <Route path="/home" element={<StudentHomePage />} />
                <Route path="/discover" element={<DiscoverPage />} />
                <Route path="/clubs" element={<ClubsListPage />} />
                <Route path="/clubs/:slug" element={<ClubDetailPage />} />
                <Route path="/events" element={<EventsListPage />} />
                <Route path="/events/:slug" element={<EventDetailPage />} />
                <Route path="/ai" element={<AiScoutPage />} />
                <Route
                  path="/my-space"
                  element={
                    <ProtectedRoute>
                      <MySpacePage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/profile"
                  element={
                    <ProtectedRoute>
                      <MySpacePage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/notifications"
                  element={
                    <ProtectedRoute>
                      <NotificationsPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/club-admin"
                  element={
                    <ProtectedRoute allowedRoles={["club_admin", "super_admin"]}>
                      <ClubAdminPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/super-admin"
                  element={
                    <ProtectedRoute allowedRoles={["super_admin"]}>
                      <SuperAdminPage />
                    </ProtectedRoute>
                  }
                />
                <Route path="*" element={<StudentHomePage />} />
              </Routes>
            </PageTransition>
          </AnimatePresence>
        </main>
      </div>

      {ENABLE_DEMO_SWITCHER && !isAuthenticated && <DemoRoleSwitcher />}
      <AiAssistantWidget />
      <JoinClubModal />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <AppShell />
      </BrowserRouter>
    </AppProvider>
  );
}
