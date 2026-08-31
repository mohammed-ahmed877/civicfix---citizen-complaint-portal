import React from 'react';
import { JSX } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { ProtectedRoute } from './components/ProtectedRoute';

// Pages
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { SignupPage } from './pages/SignupPage';
import { CitizenDashboard } from './pages/CitizenDashboard';
import { NewComplaintPage } from './pages/NewComplaintPage';
import { MyComplaintsPage } from './pages/MyComplaintsPage';
import { PublicFeedPage } from './pages/PublicFeedPage';
import { ComplaintDetailPage } from './pages/ComplaintDetailPage';
import { OfficerDashboard } from './pages/OfficerDashboard';
import { OfficerComplaintDetailPage } from './pages/OfficerComplaintDetailPage';

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 font-sans selection:bg-blue-100 selection:text-blue-900">
          <Navbar />
          <main className="flex-1">
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/signup" element={<SignupPage />} />
              <Route path="/complaints" element={<PublicFeedPage />} />
              <Route path="/complaints/:id" element={<ComplaintDetailPage />} />

              {/* Protected Citizen Routes */}
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <CitizenDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/complaints/new"
                element={
                  <ProtectedRoute>
                    <NewComplaintPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/complaints/mine"
                element={
                  <ProtectedRoute>
                    <MyComplaintsPage />
                  </ProtectedRoute>
                }
              />

              {/* Protected Municipal Officer Routes */}
              <Route
                path="/officer/dashboard"
                element={
                  <ProtectedRoute requireOfficer={true}>
                    <OfficerDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/officer/complaints/:id"
                element={
                  <ProtectedRoute requireOfficer={true}>
                    <OfficerComplaintDetailPage />
                  </ProtectedRoute>
                }
              />

              {/* Catch-all redirect */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
