import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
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

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function AppShell() {
  useLenisScroll();
  const location = useLocation();
  const { isAuthenticated } = useApp();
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
                <Route path="/my-space" element={<MySpacePage />} />
                <Route path="/profile" element={<MySpacePage />} />
                <Route path="/notifications" element={<NotificationsPage />} />
                <Route path="/ai" element={<AiScoutPage />} />
                <Route path="/club-admin" element={<ClubAdminPage />} />
                <Route path="/super-admin" element={<SuperAdminPage />} />
                <Route path="*" element={<StudentHomePage />} />
              </Routes>
            </PageTransition>
          </AnimatePresence>
        </main>
      </div>

      {!isAuthenticated && <DemoRoleSwitcher />}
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
