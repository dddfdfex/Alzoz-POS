import React from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { DataProvider } from './context/DataContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import POS from './pages/POS';
import Products from './pages/Products';
import Invoices from './pages/Invoices';
import Refunds from './pages/Refunds';
import Settings from './pages/Settings';
import Customers from './pages/Customers';
import Employees from './pages/Employees';

const ProtectedRoute: React.FC<{ children: React.ReactNode; adminOnly?: boolean }> = ({ children, adminOnly }) => {
  const { currentUser, isAdmin } = useAuth();
  
  if (!currentUser) return <Navigate to="/login" replace />;
  if (adminOnly && !isAdmin) return <Navigate to="/pos" replace />;
  
  return <>{children}</>;
};

const App: React.FC = () => {
  return (
    <DataProvider>
      <AuthProvider>
        <Router>
          <Routes>
            <Route path="/login" element={<Login />} />
            
            <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
              <Route index element={<Navigate to="/pos" replace />} />
              <Route path="pos" element={<POS />} />
              
              <Route path="dashboard" element={<ProtectedRoute adminOnly><Dashboard /></ProtectedRoute>} />
              <Route path="products" element={<ProtectedRoute adminOnly><Products /></ProtectedRoute>} />
              <Route path="invoices" element={<ProtectedRoute adminOnly><Invoices /></ProtectedRoute>} />
              <Route path="refunds" element={<ProtectedRoute adminOnly><Refunds /></ProtectedRoute>} />
              <Route path="customers" element={<ProtectedRoute adminOnly><Customers /></ProtectedRoute>} />
              <Route path="employees" element={<ProtectedRoute adminOnly><Employees /></ProtectedRoute>} />
              <Route path="settings" element={<ProtectedRoute adminOnly><Settings /></ProtectedRoute>} />
            </Route>
          </Routes>
        </Router>
      </AuthProvider>
    </DataProvider>
  );
};

export default App;