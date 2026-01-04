import React, { createContext, useContext, useState, ReactNode } from 'react';
import { User, UserRole } from '../types';
import { useData } from './DataContext';

interface AuthContextType {
  currentUser: User | null;
  loginAdmin: (password: string) => boolean;
  loginEmployee: (code: string) => boolean;
  logout: () => void;
  isAdmin: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const { users } = useData();

  const loginAdmin = (password: string) => {
    // Check against users with ADMIN role
    // In a real app, username should also be checked. Here we simplify per requirements "Username: admin, Password: 0000"
    const admin = users.find(u => u.role === UserRole.ADMIN && u.password === password);
    if (admin) {
      setCurrentUser(admin);
      return true;
    }
    return false;
  };

  const loginEmployee = (code: string) => {
    const employee = users.find(u => u.role === UserRole.EMPLOYEE && u.code === code);
    if (employee) {
      setCurrentUser(employee);
      return true;
    }
    return false;
  };

  const logout = () => {
    setCurrentUser(null);
  };

  return (
    <AuthContext.Provider value={{
      currentUser,
      loginAdmin,
      loginEmployee,
      logout,
      isAdmin: currentUser?.role === UserRole.ADMIN
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};