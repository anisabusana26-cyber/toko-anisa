import React from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuthStore, useSettingsStore } from '@/src/store';
import { 
  LayoutDashboard, 
  ShoppingCart, 
  Package, 
  MessageSquare, 
  Clock, 
  Settings,
  LogOut 
} from 'lucide-react';
import { cn } from '@/src/lib/utils';

export default function Layout() {
  const { user, logout } = useAuthStore();
  const { storeName } = useSettingsStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!user) {
    return <Outlet />;
  }

  const navItems = [];
  
  if (user.role !== 'staff') {
    navItems.push({ to: '/pos', icon: ShoppingCart, label: 'POS' });
  }
  
  navItems.push(
    { to: '/chat', icon: MessageSquare, label: 'Chat' },
    { to: '/attendance', icon: Clock, label: 'Absensi' }
  );

  if (user.role === 'admin') {
    navItems.splice(0, 0, { to: '/admin/dashboard', icon: LayoutDashboard, label: 'Dashboard' });
    navItems.splice(2, 0, { to: '/admin/products', icon: Package, label: 'Produk' });
    navItems.push({ to: '/admin/settings', icon: Settings, label: 'Setelan' });
  }

  return (
    <div className="flex h-screen bg-[#eff6ff] overflow-hidden font-sans print:block print:h-auto print:overflow-visible print:bg-white">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-[#bfdbfe] flex flex-col z-20 shadow-[4px_0_24px_rgba(0,0,0,0.02)] print:hidden">
        <div className="h-20 flex items-center px-8 border-b border-[#bfdbfe]">
          <h1 className="text-xl font-bold text-[#1e3a8a] tracking-tight truncate">{storeName}</h1>
        </div>
        
        <div className="p-6">
          <div className="bg-[#dbeafe] rounded-2xl p-4 mb-4 border border-[#bfdbfe]">
            <p className="text-sm font-semibold text-[#1e3a8a] truncate">{user.name}</p>
            <p className="text-xs text-[#3b82f6] capitalize mt-0.5 font-medium">{user.role}</p>
          </div>
        </div>

        <nav className="flex-1 px-4 space-y-1.5 overflow-y-auto custom-scrollbar">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200",
                  isActive 
                    ? "bg-[#1e3a8a] text-white shadow-md shadow-black/10" 
                    : "text-[#3b82f6] hover:bg-[#dbeafe] hover:text-[#1e3a8a]"
                )
              }
            >
              <item.icon className="w-5 h-5" />
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="p-6 border-t border-[#bfdbfe]">
          <button
            onClick={handleLogout}
            className="flex items-center justify-center gap-2 px-4 py-3 w-full rounded-xl text-sm font-semibold text-[#e11d48] hover:bg-[#ffe4e6] transition-colors border border-transparent hover:border-[#fecdd3]"
          >
            <LogOut className="w-4 h-4" />
            Keluar
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto custom-scrollbar print:overflow-visible print:block">
        <Outlet />
      </main>
    </div>
  );
}
