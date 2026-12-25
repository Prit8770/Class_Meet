import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import { SettingsProvider } from './context/SettingsContext';
import { MeetingStoreProvider } from './context/MeetingStoreContext';
import { RegistrationStoreProvider } from './context/RegistrationStoreContext';

// Navigation Layout Components
import { Navbar } from './components/common/Navbar';
import { Footer } from './components/common/Footer';
import { RoleGuard } from './components/common/RoleGuard';

// Application Pages
import { Landing } from './pages/Landing';
import { Login } from './pages/Login';
import { Signup } from './pages/Signup';
import { Dashboard } from './pages/Dashboard';
import { JoinMeeting } from './pages/JoinMeeting';
import { CreateMeeting } from './pages/CreateMeeting';
import { Room } from './pages/Room';
import { Profile } from './pages/Profile';
import { Settings } from './pages/Settings';
import { MeetingHistory } from './pages/MeetingHistory';
import { AdminPanel } from './pages/AdminPanel';
import { AdminLogin } from './pages/AdminLogin';
import { NotFound } from './pages/NotFound';

export const App: React.FC = () => {
  return (
    <ThemeProvider>
      <AuthProvider>
        <RegistrationStoreProvider>
          <MeetingStoreProvider>
          <SocketProvider>
            <SettingsProvider>
              <Router>
                <div className="flex flex-col min-h-screen bg-light-bg dark:bg-dark-bg text-slate-900 dark:text-slate-100 font-sans transition-colors selection:bg-primary-500 selection:text-white">
                  <Navbar />
                  <main className="flex-grow flex flex-col">
                    <Routes>
                      <Route path="/" element={<Landing />} />
                      <Route path="/login" element={<Login />} />
                      <Route path="/signup" element={<Signup />} />
                      <Route path="/admin-login" element={<AdminLogin />} />
                      <Route path="/dashboard" element={<Dashboard />} />
                      <Route path="/join" element={<JoinMeeting />} />

                      {/* Faculty & Admin only: Create Meeting */}
                      <Route
                        path="/create"
                        element={
                          <RoleGuard allowedRoles={['faculty', 'admin']}>
                            <CreateMeeting />
                          </RoleGuard>
                        }
                      />

                      {/* Admin only: Admin Panel */}
                      <Route
                        path="/admin"
                        element={
                          <RoleGuard allowedRoles={['admin']}>
                            <AdminPanel />
                          </RoleGuard>
                        }
                      />

                      <Route path="/room/:meetingId" element={<Room />} />
                      <Route path="/profile" element={<Profile />} />
                      <Route path="/settings" element={<Settings />} />
                      <Route path="/history" element={<MeetingHistory />} />
                      <Route path="*" element={<NotFound />} />
                    </Routes>
                  </main>
                  <Footer />
                </div>
              </Router>
            </SettingsProvider>
          </SocketProvider>
        </MeetingStoreProvider>
      </RegistrationStoreProvider>
    </AuthProvider>
    </ThemeProvider>
  );
};

export default App;
