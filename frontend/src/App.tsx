import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Register from './pages/Register';
import Home from './pages/Home';
import JobDetail from './pages/JobDetail';
import Dashboard from './pages/Dashboard';
import Profile from './pages/Profile';
import Navbar from './components/Navbar';
import { AnimatePresence } from 'framer-motion';

const ProtectedRoute = ({ children, role }: { children: React.JSX.Element, role?: 'admin' | 'member' }) => {

  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated) return <Navigate to="/login" />;
  if (role && user?.role !== role) return <Navigate to="/" />;

  return children;
};

import { ToastProvider, ScrollToTop, PageProgressBar, PageTransition } from './components/UXComponents';

const App = () => {
  return (
    <Router>
      <AuthProvider>
        <ToastProvider>
          <div className="liquid-bg"></div>
          <div className="relative z-10 min-h-screen flex flex-col">
            <PageProgressBar />
            <Navbar />
            <ScrollToTop />
            <main className="flex-grow pt-32 pb-16">
              <AnimatePresence mode="wait">
                <Routes>
                  <Route path="/" element={<PageTransition><Home /></PageTransition>} />
                  <Route path="/login" element={<PageTransition><Login /></PageTransition>} />
                  <Route path="/register" element={<PageTransition><Register /></PageTransition>} />
                  <Route path="/jobs/:id" element={
                    <ProtectedRoute>
                      <PageTransition><JobDetail /></PageTransition>
                    </ProtectedRoute>
                  } />
                  <Route path="/dashboard" element={
                    <ProtectedRoute>
                      <PageTransition><Dashboard /></PageTransition>
                    </ProtectedRoute>
                  } />
                  <Route path="/profile" element={
                    <ProtectedRoute>
                      <PageTransition><Profile /></PageTransition>
                    </ProtectedRoute>
                  } />
                </Routes>
              </AnimatePresence>
            </main>
          </div>
        </ToastProvider>
      </AuthProvider>
    </Router>
  );
};


export default App;
