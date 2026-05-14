import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

import Navbar from './components/Navbar';
import Accueil from './components/Accueil';
import Register from './components/Register';
import Login from './components/Login';
import Chatbot from './components/Chatbot';
import AssistantPage from './pages/AssistantPage';

import Sidebar from './components/Sidebar';
import Prevention from './components/Prevention';
import Contact from './components/Contact';

import Dashboard from './components/Dashboard';
import AdminDashboard from './components/AdminDashboard';
import EmployeDashboard from './components/EmployeDashboard';
import ExpertDashboard from './components/ExpertDashboard';

/* Composants CLIENT */
import DeclareSinistre from './components/DeclareSinistre';
import MesSinistres from './components/MesSinistres';
import DetailsSinistre from './components/DetailsSinistre';
import ModifierSinistre from './components/ModifierSinistre';
import MonEspaceClient from './components/MonEspaceClient';

/* Composants ADMIN */
import AdminUserList from './components/AdminUserList';
import AdminSinistreList from './components/AdminSinistreList';
import AdminSinistreDetails from './components/AdminSinistreDetails';
import AdminSettings from './components/AdminSettings';

/* Composants EMPLOYÉ */
import SinistresATraiter from './components/SinistresATraiter';
import GestionClients from './components/GestionClients';
import HistoriqueClient from './components/HistoriqueClient';

/* Composants EXPERT */
import MissionsEnCours from './components/MissionsEnCours';
import ExpertReportForm from './components/ExpertReportForm';
import ExpertArchives from './components/ExpertArchives';
import SinistreDetails from './components/SinistreDetails';

/*
|--------------------------------------------------------------------------
| PRIVATE ROUTE FIXED
|--------------------------------------------------------------------------
*/
const PrivateRoute = ({ children, allowedRole }) => {
  const token = localStorage.getItem('token');
  const role = localStorage.getItem('role');

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (!role) {
    localStorage.clear();
    return <Navigate to="/login" replace />;
  }

  if (allowedRole && role !== allowedRole) {
    return <Navigate to={`/${role}/dashboard`} replace />;
  }

  return children;
};

/*
|--------------------------------------------------------------------------
| LAYOUT
|--------------------------------------------------------------------------
*/
const DashboardLayout = ({ children, role }) => (
  <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#F8FAFC' }}>
    <Sidebar role={role} />
    <div style={{ flex: 1, marginLeft: '280px', padding: '20px' }}>
      {children}
    </div>
  </div>
);

function App() {
  return (
    <Router>
      <Chatbot />

      <Routes>

        {/* PUBLIC */}
        <Route path="/" element={<><Navbar /><Accueil /></>} />
        <Route path="/login" element={<><Navbar /><Login /></>} />
        <Route path="/register" element={<><Navbar /><Register /></>} />
<Route path="/prevention" element={<><Navbar /><Prevention /></>} />
        <Route path="/contact" element={<><Navbar /><Contact /></>} />

        {/* ========================== CLIENT ========================== */}
        <Route path="/client/dashboard" element={
          <PrivateRoute allowedRole="client">
            <DashboardLayout role="client">
              <Dashboard />
            </DashboardLayout>
          </PrivateRoute>
        } />

        <Route path="/client/declarer-sinistre" element={
          <PrivateRoute allowedRole="client">
            <DashboardLayout role="client">
              <DeclareSinistre />
            </DashboardLayout>
          </PrivateRoute>
        } />

        <Route path="/client/mes-sinistres" element={
          <PrivateRoute allowedRole="client">
            {/* MesSinistres contient déjà sa propre Sidebar */}
            <MesSinistres />
          </PrivateRoute>
        } />

        <Route path="/client/details-sinistre/:id" element={
          <PrivateRoute allowedRole="client">
            {/* DetailsSinistre contient déjà sa propre Sidebar */}
            <DetailsSinistre />
          </PrivateRoute>
        } />

        <Route path="/client/modifier-sinistre/:id" element={
          <PrivateRoute allowedRole="client">
            <DashboardLayout role="client">
              <ModifierSinistre />
            </DashboardLayout>
          </PrivateRoute>
        } />

        <Route path="/client/mon-espace" element={
          <PrivateRoute allowedRole="client">
            <DashboardLayout role="client">
              <MonEspaceClient />
            </DashboardLayout>
          </PrivateRoute>
        } />

        <Route path="/client/assistant" element={
          <PrivateRoute allowedRole="client">
            <AssistantPage />
          </PrivateRoute>
        } />


        {/* ========================== ADMIN ========================== */}
        <Route path="/admin/dashboard" element={
          <PrivateRoute allowedRole="admin">
            <DashboardLayout role="admin">
              <AdminDashboard />
            </DashboardLayout>
          </PrivateRoute>
        } />

        <Route path="/admin/utilisateurs" element={
          <PrivateRoute allowedRole="admin">
            <DashboardLayout role="admin">
              <AdminUserList />
            </DashboardLayout>
          </PrivateRoute>
        } />

        <Route path="/admin/sinistres" element={
          <PrivateRoute allowedRole="admin">
            <DashboardLayout role="admin">
              <AdminSinistreList />
            </DashboardLayout>
          </PrivateRoute>
        } />

        <Route path="/admin/sinistres/:id" element={
          <PrivateRoute allowedRole="admin">
            <DashboardLayout role="admin">
              <AdminSinistreDetails />
            </DashboardLayout>
          </PrivateRoute>
        } />

        <Route path="/admin/parametres" element={
          <PrivateRoute allowedRole="admin">
            <DashboardLayout role="admin">
              <AdminSettings />
            </DashboardLayout>
          </PrivateRoute>
        } />

        {/* ========================== EMPLOYÉ ========================== */}
        <Route path="/employe/dashboard" element={
          <PrivateRoute allowedRole="employe">
            {/* EmployeDashboard contient déjà sa propre Sidebar */}
            <EmployeDashboard />
          </PrivateRoute>
        } />

        <Route path="/employe/sinistres-a-traiter" element={
          <PrivateRoute allowedRole="employe">
            {/* SinistresATraiter contient déjà sa propre Sidebar */}
            <SinistresATraiter />
          </PrivateRoute>
        } />

        <Route path="/employe/gestion-clients" element={
          <PrivateRoute allowedRole="employe">
            {/* GestionClients contient déjà sa propre Sidebar */}
            <GestionClients />
          </PrivateRoute>
        } />

        <Route path="/employe/sinistre/:id" element={
          <PrivateRoute allowedRole="employe">
            <DashboardLayout role="employe">
              <SinistreDetails />
            </DashboardLayout>
          </PrivateRoute>
        } />

        <Route path="/employe/client-historique/:id" element={
          <PrivateRoute allowedRole="employe">
            <DashboardLayout role="employe">
              <HistoriqueClient />
            </DashboardLayout>
          </PrivateRoute>
        } />

        {/* ========================== EXPERT ========================== */}
        <Route path="/expert/dashboard" element={
          <PrivateRoute allowedRole="expert">
            {/* ExpertDashboard contient déjà sa propre Sidebar */}
            <ExpertDashboard />
          </PrivateRoute>
        } />

        <Route path="/expert/missions-en-cours" element={
          <PrivateRoute allowedRole="expert">
            <DashboardLayout role="expert">
              <MissionsEnCours />
            </DashboardLayout>
          </PrivateRoute>
        } />

        <Route path="/expert/report/:id" element={
          <PrivateRoute allowedRole="expert">
            <DashboardLayout role="expert">
              <ExpertReportForm isEdit={false} />
            </DashboardLayout>
          </PrivateRoute>
        } />

        <Route path="/expert/modifier-rapport/:id" element={
          <PrivateRoute allowedRole="expert">
            <DashboardLayout role="expert">
              <ExpertReportForm isEdit={true} />
            </DashboardLayout>
          </PrivateRoute>
        } />

        <Route path="/expert/archives" element={
          <PrivateRoute allowedRole="expert">
            <DashboardLayout role="expert">
              <ExpertArchives />
            </DashboardLayout>
          </PrivateRoute>
        } />

        {/* FALLBACK */}
        <Route path="*" element={<Navigate to="/login" replace />} />

      </Routes>
    </Router>
  );
}

export default App;

