import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import MainLayout from '@/layouts/MainLayout';
import AdminLayout from '@/layouts/AdminLayout';
import { Toaster } from '@/components/ui/toaster';
import { AuthProvider } from '@/contexts/SupabaseAuthContext';
import ProtectedRoute from '@/components/ProtectedRoute';
import { supabase } from '@/lib/customSupabaseClient';
import FullScreenLoader from '@/components/FullScreenLoader';
import MaintenancePage from '@/components/MaintenancePage';

import Dashboard from '@/pages/Dashboard';
import Tournaments from '@/pages/Tournaments';
import TournamentDetails from '@/pages/TournamentDetails';
import UserProfile from '@/pages/UserProfile';
import TeamProfile from '@/pages/TeamProfile';
import Teams from '@/pages/Teams';
import CreateTeam from '@/pages/CreateTeam';
import AboutUs from '@/pages/AboutUs';
import TermsAndConditions from '@/pages/TermsAndConditions';
import Register from '@/pages/Register';
import News from '@/pages/News';
import NewsArticle from '@/pages/NewsArticle';
import UpcomingMatches from '@/pages/UpcomingMatches';
import MatchDetails from '@/pages/MatchDetails';
import Contact from '@/pages/Contact';
import Store from '@/pages/Store';
import Settings from '@/pages/Settings';
import Friends from '@/pages/Friends';
import PaymentStatus from '@/pages/PaymentStatus';
import Challenges from '@/pages/Challenges';

import AdminDashboard from '@/pages/admin/AdminDashboard';
import AdminCompetition from '@/pages/admin/AdminCompetition';
import AdminCommunity from '@/pages/admin/AdminCommunity';
import AdminNews from '@/pages/admin/AdminNews';
import AdminGames from '@/pages/admin/AdminGames';
import AdminStore from '@/pages/admin/AdminStore';
import AdminSystem from '@/pages/admin/AdminSystem';
import CreateTournament from '@/pages/admin/CreateTournament';
import CreateNews from '@/pages/admin/CreateNews';
import AdminTickets from '@/pages/admin/AdminTickets';

function App() {
  const [systemStatus, setSystemStatus] = useState({});
  const [loadingStatus, setLoadingStatus] = useState(true);

  useEffect(() => {
    const fetchSystemStatus = async () => {
      const { data, error } = await supabase.from('system_status').select('*');
      if (!error && data) {
        const statusMap = data.reduce((acc, module) => {
          acc[module.module_name] = {
            isEnabled: module.is_enabled,
            message: module.maintenance_message,
          };
          return acc;
        }, {});
        setSystemStatus(statusMap);
      }
      setLoadingStatus(false);
    };
    fetchSystemStatus();
  }, []);

  useEffect(() => {
    document.documentElement.classList.add('dark');
  }, []);

  if (loadingStatus) {
    return <FullScreenLoader />;
  }

  return (
    <HelmetProvider>
      <Router>
        <AuthProvider>
          <Routes>
            <Route element={<MainLayout />}>
              <Route path="/" element={<Dashboard />} />
              <Route path="/tournaments" element={systemStatus.tournaments?.isEnabled ? <Tournaments /> : <MaintenancePage message={systemStatus.tournaments?.message} />} />
              <Route path="/tournaments/:id" element={systemStatus.tournaments?.isEnabled ? <TournamentDetails /> : <MaintenancePage message={systemStatus.tournaments?.message} />} />
              <Route path="/profile/:id" element={<UserProfile />} />
              <Route path="/profile" element={<ProtectedRoute><UserProfile /></ProtectedRoute>} />
              <Route path="/teams" element={<ProtectedRoute><Teams /></ProtectedRoute>} />
              <Route path="/teams/create" element={<ProtectedRoute><CreateTeam /></ProtectedRoute>} />
              <Route path="/team/:id" element={<TeamProfile />} />
              <Route path="/about" element={<AboutUs />} />
              <Route path="/terms" element={<TermsAndConditions />} />
              <Route path="/register" element={<Register />} />
              <Route path="/login" element={<Register />} />
              <Route path="/news" element={<News />} />
              <Route path="/news/:slug" element={<NewsArticle />} />
              <Route path="/matches" element={<UpcomingMatches />} />
              <Route path="/match/:id" element={<MatchDetails />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/store" element={systemStatus.store?.isEnabled ? <ProtectedRoute><Store /></ProtectedRoute> : <MaintenancePage message={systemStatus.store?.message} />} />
              <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
              <Route path="/friends" element={systemStatus.friends?.isEnabled ? <ProtectedRoute><Friends /></ProtectedRoute> : <MaintenancePage message={systemStatus.friends?.message} />} />
              <Route path="/payment-status" element={<ProtectedRoute><PaymentStatus /></ProtectedRoute>} />
              <Route path="/challenges" element={systemStatus.challenges?.isEnabled ? <ProtectedRoute><Challenges /></ProtectedRoute> : <MaintenancePage message={systemStatus.challenges?.message} />} />
            </Route>
            
            <Route path="/admin" element={<ProtectedRoute role="admin"><AdminLayout /></ProtectedRoute>}>
              <Route index element={<AdminDashboard />} />
              <Route path="competition" element={<AdminCompetition />} />
              <Route path="tournaments/create" element={<CreateTournament />} />
              <Route path="tournaments/edit/:id" element={<CreateTournament />} />
              <Route path="community" element={<AdminCommunity />} />
              <Route path="tickets" element={<AdminTickets />} />
              <Route path="news" element={<AdminNews />} />
              <Route path="news/create" element={<CreateNews />} />
              <Route path="news/edit/:id" element={<CreateNews />} />
              <Route path="games" element={<AdminGames />} />
              <Route path="store" element={<AdminStore />} />
              <Route path="system" element={<AdminSystem />} />
            </Route>
          </Routes>
        </AuthProvider>
        <Toaster />
      </Router>
    </HelmetProvider>
  );
}

export default App;