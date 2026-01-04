import React from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LayoutDashboard, ShoppingCart, Package, Users, FileText, Settings, LogOut, Briefcase, RotateCcw } from 'lucide-react';
import { useData } from '../context/DataContext';

const SidebarItem = ({ to, icon: Icon, label, onClick }: any) => {
    const baseClass = "flex items-center gap-3 px-4 py-3.5 rounded-xl transition-all font-bold text-base my-1";
    const activeClass = "bg-green-600 text-white shadow-lg shadow-green-900/50 transform scale-[1.02]";
    const inactiveClass = "text-gray-400 hover:bg-gray-700 hover:text-green-400 hover:pl-6";

    if (onClick) {
        return (
            <button onClick={onClick} className={`${baseClass} ${inactiveClass} w-full text-right`}>
                <Icon size={22} />
                <span>{label}</span>
            </button>
        )
    }

  return (
    <NavLink to={to} className={({ isActive }) => `${baseClass} ${isActive ? activeClass : inactiveClass}`}>
      <Icon size={22} />
      <span>{label}</span>
    </NavLink>
  );
};

const Layout: React.FC = () => {
  const { currentUser, logout, isAdmin } = useAuth();
  const { settings } = useData();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="flex min-h-screen bg-gray-900 font-sans text-gray-100">
      {/* Sidebar */}
      <aside className="w-72 bg-gray-800 border-l border-gray-700 hidden md:flex flex-col fixed h-full z-10 no-print shadow-2xl">
        <div className="p-8 border-b border-gray-700 flex flex-col items-center gap-3 bg-gradient-to-b from-gray-800 to-gray-900">
            {settings.logo ? (
                <img src={settings.logo} alt="Logo" className="h-16 w-auto object-contain drop-shadow-sm" />
            ) : (
                <div className="h-16 w-16 bg-green-600 rounded-2xl flex items-center justify-center text-white font-black text-3xl shadow-lg">A</div>
            )}
          <div className="text-center">
            <h1 className="text-2xl font-black text-white tracking-tight">{settings.name}</h1>
            <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mt-1">نظام نقاط البيع</p>
          </div>
        </div>
        
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto custom-scrollbar">
          {isAdmin && <SidebarItem to="/dashboard" icon={LayoutDashboard} label="لوحة التحكم" />}
          <SidebarItem to="/pos" icon={ShoppingCart} label="نقطة البيع" />
          
          {isAdmin && (
            <>
              <SidebarItem to="/products" icon={Package} label="المنتجات والمخزون" />
              <SidebarItem to="/invoices" icon={FileText} label="سجل المبيعات" />
              <SidebarItem to="/refunds" icon={RotateCcw} label="استرداد الفواتير" />
              <SidebarItem to="/customers" icon={Users} label="العملاء" />
              <SidebarItem to="/employees" icon={Briefcase} label="الموظفين" />
              <div className="my-4 border-t border-gray-700"></div>
              <SidebarItem to="/settings" icon={Settings} label="الإعدادات" />
            </>
          )}
        </nav>

        <div className="p-5 border-t border-gray-700 bg-gray-800">
          <div className="flex items-center gap-3 mb-4 px-2">
            <div className="w-10 h-10 rounded-full bg-gray-700 flex items-center justify-center text-green-500 font-black border-2 border-gray-600 shadow-sm">
              {currentUser?.name[0]}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-black text-white truncate">{currentUser?.name}</p>
              <p className="text-xs font-bold text-gray-500 truncate">{currentUser?.role === 'ADMIN' ? 'مدير النظام' : 'موظف مبيعات'}</p>
            </div>
          </div>
          <SidebarItem onClick={handleLogout} icon={LogOut} label="تسجيل الخروج" />
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 md:mr-72 transition-all duration-300">
        <div className="p-6 md:p-10 min-h-[calc(100vh-2rem)]">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default Layout;